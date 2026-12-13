package httpserver

import (
	"encoding/base64"
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
)

const (
	historyDefaultLimit = 20
	historyMaxLimit     = 100
)

type historyLinkRow struct {
	id        uuid.UUID
	url       string
	title     *string
	created   time.Time
	senderID  *uuid.UUID
	senderNm  *string
	senderTyp *string
}

type historyDeliveryRow struct {
	linkID   uuid.UUID
	deviceID uuid.UUID
	name     string
	typ      string
	acked    *time.Time
	removed  bool
}

func (s *Server) listHistory(w http.ResponseWriter, r *http.Request) {
	d, ok := deviceFrom(r.Context())
	if !ok {
		writeErr(w, http.StatusUnauthorized, "unauthorized")
		return
	}
	limit := historyDefaultLimit
	if raw := strings.TrimSpace(r.URL.Query().Get("limit")); raw != "" {
		n, err := strconv.Atoi(raw)
		if err != nil || n < 1 || n > historyMaxLimit {
			writeErr(w, http.StatusBadRequest, "invalid limit")
			return
		}
		limit = n
	}
	var createdByFilter *uuid.UUID
	if raw := strings.TrimSpace(r.URL.Query().Get("created_by")); raw != "" {
		id, err := uuid.Parse(raw)
		if err != nil {
			writeErr(w, http.StatusBadRequest, "invalid created_by")
			return
		}
		createdByFilter = &id
	}

	got, err := s.queryHistoryLinks(r, d.UserID, limit, createdByFilter)
	if err != nil {
		if errors.Is(err, errInvalidCursor) {
			writeErr(w, http.StatusBadRequest, "invalid cursor")
			return
		}
		s.log.Error("history", "err", err, "request_id", requestIDFrom(r.Context()))
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}

	hasMore := len(got) > limit
	if hasMore {
		got = got[:limit]
	}
	linkIDs := make([]uuid.UUID, len(got))
	for i, item := range got {
		linkIDs[i] = item.id
	}
	deliveriesByLink, err := s.historyDeliveries(r, linkIDs)
	if err != nil {
		s.log.Error("history deliveries", "err", err, "request_id", requestIDFrom(r.Context()))
		writeErr(w, http.StatusInternalServerError, "internal")
		return
	}

	out := make([]map[string]any, 0, len(got))
	for _, item := range got {
		m := map[string]any{
			"id":         item.id.String(),
			"url":        item.url,
			"created_at": item.created.UTC().Format(time.RFC3339),
			"deliveries": deliveryPayload(deliveriesByLink[item.id]),
		}
		if item.title != nil && *item.title != "" {
			m["title"] = *item.title
		}
		if item.senderID != nil {
			m["created_by"] = map[string]any{
				"id":   item.senderID.String(),
				"name": derefStr(item.senderNm),
				"type": derefStr(item.senderTyp),
			}
		}
		out = append(out, m)
	}
	resp := map[string]any{"links": out}
	if hasMore && len(got) > 0 {
		last := got[len(got)-1]
		resp["next_cursor"] = encodeHistoryCursor(last.created, last.id)
	}
	writeJSON(w, http.StatusOK, resp)
}

func (s *Server) queryHistoryLinks(r *http.Request, userID uuid.UUID, limit int, createdBy *uuid.UUID) ([]historyLinkRow, error) {
	var (
		rows pgx.Rows
		err  error
	)
	if raw := strings.TrimSpace(r.URL.Query().Get("cursor")); raw != "" {
		t, id, cerr := decodeHistoryCursor(raw)
		if cerr != nil {
			return nil, errInvalidCursor
		}
		if createdBy != nil {
			rows, err = s.pool.Query(r.Context(),
				`SELECT l.id, l.url, l.title, l.created_at, sd.id, sd.name, sd.type
				 FROM links l
				 LEFT JOIN devices sd ON sd.id = l.created_by_device_id
				 WHERE l.user_id = $1 AND l.created_by_device_id = $2
				   AND (l.created_at, l.id) < ($3, $4)
				 ORDER BY l.created_at DESC, l.id DESC
				 LIMIT $5`,
				userID, *createdBy, t, id, limit+1,
			)
		} else {
			rows, err = s.pool.Query(r.Context(),
				`SELECT l.id, l.url, l.title, l.created_at, sd.id, sd.name, sd.type
				 FROM links l
				 LEFT JOIN devices sd ON sd.id = l.created_by_device_id
				 WHERE l.user_id = $1 AND (l.created_at, l.id) < ($2, $3)
				 ORDER BY l.created_at DESC, l.id DESC
				 LIMIT $4`,
				userID, t, id, limit+1,
			)
		}
	} else if createdBy != nil {
		rows, err = s.pool.Query(r.Context(),
			`SELECT l.id, l.url, l.title, l.created_at, sd.id, sd.name, sd.type
			 FROM links l
			 LEFT JOIN devices sd ON sd.id = l.created_by_device_id
			 WHERE l.user_id = $1 AND l.created_by_device_id = $2
			 ORDER BY l.created_at DESC, l.id DESC
			 LIMIT $3`,
			userID, *createdBy, limit+1,
		)
	} else {
		rows, err = s.pool.Query(r.Context(),
			`SELECT l.id, l.url, l.title, l.created_at, sd.id, sd.name, sd.type
			 FROM links l
			 LEFT JOIN devices sd ON sd.id = l.created_by_device_id
			 WHERE l.user_id = $1
			 ORDER BY l.created_at DESC, l.id DESC
			 LIMIT $2`,
			userID, limit+1,
		)
	}
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	got := make([]historyLinkRow, 0, limit+1)
	for rows.Next() {
		var item historyLinkRow
		if err := rows.Scan(&item.id, &item.url, &item.title, &item.created, &item.senderID, &item.senderNm, &item.senderTyp); err != nil {
			return nil, err
		}
		got = append(got, item)
	}
	return got, rows.Err()
}

func (s *Server) historyDeliveries(r *http.Request, linkIDs []uuid.UUID) (map[uuid.UUID][]historyDeliveryRow, error) {
	out := make(map[uuid.UUID][]historyDeliveryRow)
	if len(linkIDs) == 0 {
		return out, nil
	}
	rows, err := s.pool.Query(r.Context(),
		`SELECT ld.link_id, ld.device_id, d.name, d.type, ld.acked_at, (d.revoked_at IS NOT NULL)
		 FROM link_deliveries ld
		 JOIN devices d ON d.id = ld.device_id
		 WHERE ld.link_id = ANY($1)
		 ORDER BY ld.link_id, d.created_at`,
		linkIDs,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	for rows.Next() {
		var row historyDeliveryRow
		if err := rows.Scan(&row.linkID, &row.deviceID, &row.name, &row.typ, &row.acked, &row.removed); err != nil {
			return nil, err
		}
		out[row.linkID] = append(out[row.linkID], row)
	}
	return out, rows.Err()
}

func deliveryPayload(rows []historyDeliveryRow) []map[string]any {
	if len(rows) == 0 {
		return []map[string]any{}
	}
	out := make([]map[string]any, 0, len(rows))
	for _, row := range rows {
		m := map[string]any{
			"device_id": row.deviceID.String(),
			"name":      row.name,
			"type":      row.typ,
		}
		if row.acked != nil {
			m["acked_at"] = row.acked.UTC().Format(time.RFC3339)
		}
		if row.removed {
			m["removed"] = true
		}
		out = append(out, m)
	}
	return out
}

func derefStr(p *string) string {
	if p == nil {
		return ""
	}
	return *p
}

func encodeHistoryCursor(created time.Time, id uuid.UUID) string {
	plain := created.UTC().Format(time.RFC3339Nano) + " " + id.String()
	return base64.RawURLEncoding.EncodeToString([]byte(plain))
}

func decodeHistoryCursor(raw string) (time.Time, uuid.UUID, error) {
	b, err := base64.RawURLEncoding.DecodeString(raw)
	if err != nil {
		return time.Time{}, uuid.Nil, err
	}
	ts, idStr, ok := strings.Cut(string(b), " ")
	if !ok {
		return time.Time{}, uuid.Nil, errInvalidCursor
	}
	t, err := time.Parse(time.RFC3339Nano, ts)
	if err != nil {
		return time.Time{}, uuid.Nil, err
	}
	id, err := uuid.Parse(idStr)
	if err != nil {
		return time.Time{}, uuid.Nil, err
	}
	return t, id, nil
}

var errInvalidCursor = errors.New("invalid cursor")