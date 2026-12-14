package com.deskdrop.android

import java.net.URLEncoder
import java.nio.charset.StandardCharsets

object InviteLink {
    /** Same shape as the dashboard QR: `{base}/connect?code=ABCD-EFGH`. */
    fun connectUrl(baseUrl: String, code: String): String {
        val base = baseUrl.trim().trimEnd('/')
        val c = PairingCode.normalize(code)
        val enc = URLEncoder.encode(c, StandardCharsets.UTF_8)
        return "$base/connect?code=$enc"
    }
}