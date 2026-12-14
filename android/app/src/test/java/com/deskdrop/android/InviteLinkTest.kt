package com.deskdrop.android

import org.junit.Assert.assertEquals
import org.junit.Test

class InviteLinkTest {
    @Test
    fun buildConnectInviteUrl() {
        val url = InviteLink.connectUrl("https://deskdrop.duckdns.org/", "abcd-efgh")
        assertEquals("https://deskdrop.duckdns.org/connect?code=ABCD-EFGH", url)
    }
}