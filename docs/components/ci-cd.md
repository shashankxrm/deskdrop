# CI/CD

Every push and pull request to `v2` runs a secrets audit, Go, dashboard Vitest/build, Android unit tests, agent compile, compose E2E, and Playwright. Merge to `v2` deploys: **k3s `kubectl apply`** if the VM is running k3s, otherwise Compose. Forks cannot deploy (no secrets). No Windows `.exe`. k3d-in-CI is Post-v2 (A0 is Ampere).

## Why this way

- Same commands as local. Docker on `ubuntu-latest` covers testcontainers and Compose.
- Playwright talks to `npm run dev` with `API_BASE=http://127.0.0.1:8080` after compose is up.
- `permissions: contents: read`. Deploy uses SSH from repo secrets, not from pull_request secrets.
- Deploy rsync **excludes** `deploy/prod/.env` so VM secrets are not wiped.

## Jobs

| Job | What |
|---|---|
| `secrets` | `./scripts/check-secrets.sh` (v1 defaults; no `compose-local-pepper` in prod) |
| `go-test` | `go vet ./...` and `go test -coverprofile=coverage.out ./...`; total line on `$GITHUB_STEP_SUMMARY` |
| `dashboard` | `npx vitest run --coverage` (text-summary) and `npm run build`; statements % on `$GITHUB_STEP_SUMMARY` |
| `android` | `./gradlew :app:testDebugUnitTest` |
| `agent` | `go build ./cmd/agent` |
| `e2e` | `docker compose up --build -d`, `tests/e2e/compose_api.sh` (includes agent), Playwright (`pair-devices`, `history` incl. sign out) |
| `images` | distroless/non-root API + dashboard on **`ubuntu-24.04-arm`**; `scripts/check-images.sh`; push **linux/arm64** `ghcr.io/<owner>/deskdrop/{api,dashboard}:v2` (Ampere). No QEMU. |
| `deploy` | push to `v2` only; rsync; if k3s: `kubectl apply -k deploy/k8s` + Ingress + rollout; else Compose `up --build -d`; `curl /healthz` |

## Secrets (deploy)

Set on the GitHub repo (Settings → Secrets). Empty `DEPLOY_SSH_KEY` skips the rsync steps (job-level `if` cannot read `secrets`).

- `DEPLOY_HOST` — VM public IP or DuckDNS hostname
- `DEPLOY_USER` — `ubuntu`
- `DEPLOY_SSH_KEY` — private key that can SSH to that user (PEM)

## Alternatives

- Postgres service container instead of testcontainers: two ways to boot Postgres. testcontainers match local `go test`.
- k3s on Ampere pulls GHCR `:v2` built on `ubuntu-24.04-arm` (linux/arm64 only). QEMU multi-arch on `ubuntu-latest` timed out on `npm ci`. Local Compose still builds on the box.

## Failure modes

- Any of `go-test` / `dashboard` / `android` / `agent` / `e2e` red blocks merge (required checks) and deploy.
- Playwright 403 in a sandbox: CI is a real Ubuntu VM; install Chromium with `--with-deps`.
- Playwright misses **Devices** after compose E2E: pairing create burst is 5/IP; E2E already used 4. Restart `api` before Playwright so the in-memory limiter resets.
- Android `Failed to find package 'tools'`: ubuntu-latest already has the SDK; do not install the obsolete `tools` package.
- Deploy skipped: the step sees empty `DEPLOY_*` env (GitHub forbids `secrets` in any `if`) and exits 0, or the event is a pull_request.
- GHCR package is private until you set it public (Package settings → Change visibility).
- API healthcheck must use exec-form `wget` (distroless has no shell).
- Deploy would delete VM `.env` if rsync `--delete` did not exclude it — the workflow excludes `deploy/prod/.env`.

## Verify or demo

Workflow file: [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml)

Required check names: **secrets**, **go-test**, **dashboard**, **android**, **agent**, **e2e**, **images**.

```bash
go vet ./...
go test ./...
cd dashboard && npm test && npm run build
cd android && ./gradlew :app:testDebugUnitTest
go build -o /tmp/deskdrop-agent ./cmd/agent
docker compose up --build -d
tests/e2e/compose_api.sh
cd dashboard && npx playwright install chromium && npm run test:e2e
```

After this file is on `origin/v2`: [Actions](https://github.com/shashankxrm/deskdrop/actions). A PR that breaks a suite must show that job failed. After merge, `curl -sfS https://deskdrop.duckdns.org/healthz`.

## Images (D2)

Multi-stage **distroless** API (`static-debian12:nonroot`) and dashboard (`nodejs22-debian12:nonroot`). Busybox `wget` is copied into the API image only so Compose healthchecks work without a shell.

```bash
docker build -f deploy/compose/Dockerfile.api -t deskdrop-api:local .
docker build -f deploy/compose/Dockerfile.dashboard -t deskdrop-dashboard:local .
./scripts/check-images.sh deskdrop-api:local deskdrop-dashboard:local
docker inspect -f '{{.Config.User}}' deskdrop-api:local   # nonroot
docker pull ghcr.io/shashankxrm/deskdrop/api:v2
docker image inspect ghcr.io/shashankxrm/deskdrop/api:v2 --format '{{.Architecture}}'  # arm64
```

## Releases

Pushing a tag matching `v*` runs [`.github/workflows/release.yml`](../../.github/workflows/release.yml): debug APK (`deskdrop-android-<tag>.apk`), `deskdrop-agent-darwin-arm64` and `-amd64` (CGO on `macos-latest`), `SHA256SUMS`, then `softprops/action-gh-release`. Workflow `contents: read`; only the publish job has `contents: write`. No extra secrets (`GITHUB_TOKEN` is enough).

```bash
git tag v2.0.0
git push origin v2.0.0
# then https://github.com/shashankxrm/deskdrop/releases/latest
```

Local checksums without a tag: `./scripts/release-checksums.sh`.
