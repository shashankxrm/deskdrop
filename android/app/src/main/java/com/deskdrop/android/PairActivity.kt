package com.deskdrop.android

import android.content.ClipboardManager
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.View
import android.widget.Button
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import com.google.zxing.BarcodeFormat
import com.journeyapps.barcodescanner.BarcodeEncoder
import com.google.android.material.textfield.TextInputEditText
import com.google.android.material.textfield.TextInputLayout
import com.google.zxing.client.android.Intents
import com.journeyapps.barcodescanner.ScanContract
import com.journeyapps.barcodescanner.ScanOptions
import java.io.IOException
import java.util.concurrent.Executors

class PairActivity : AppCompatActivity() {
    private lateinit var apiUrl: TextInputEditText
    private lateinit var code: TextInputEditText
    private lateinit var status: TextView
    private lateinit var pair: Button
    private lateinit var unpair: Button
    private lateinit var addDevice: Button
    private lateinit var store: SessionStore
    private val io = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())

    private val qr = registerForActivityResult(ScanContract()) { result ->
        val text = result.contents ?: return@registerForActivityResult
        applyInvite(text)
        if (canPair()) startPair()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        if (intent?.action == Intent.ACTION_SEND) {
            startActivity(
                Intent(this, ShareActivity::class.java).apply {
                    action = Intent.ACTION_SEND
                    type = intent.type ?: "text/plain"
                    putExtras(intent)
                },
            )
            finish()
            return
        }
        setContentView(R.layout.activity_pair)
        store = SessionStore(this)
        apiUrl = findViewById(R.id.apiUrl)
        code = findViewById(R.id.code)
        status = findViewById(R.id.status)
        pair = findViewById(R.id.pair)
        unpair = findViewById(R.id.unpair)
        addDevice = findViewById(R.id.addDevice)
        when {
            store.baseUrl.isNotEmpty() -> apiUrl.setText(store.baseUrl)
            else -> apiUrl.setText(getString(R.string.api_url_default))
        }
        findViewById<Button>(R.id.paste).setOnClickListener { pasteCode() }
        findViewById<Button>(R.id.scan).setOnClickListener {
            qr.launch(
                ScanOptions()
                    .setDesiredBarcodeFormats(ScanOptions.QR_CODE)
                    .setPrompt(getString(R.string.code_label))
                    .addExtra(Intents.Scan.BARCODE_IMAGE_ENABLED, false),
            )
        }
        pair.setOnClickListener { startPair() }
        findViewById<TextView>(R.id.privacy).setOnClickListener {
            val base = apiUrl.text?.toString()?.trim()?.trimEnd('/')
                ?: getString(R.string.api_url_default)
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("$base/privacy")))
        }
        findViewById<Button>(R.id.sendLink).setOnClickListener { sendFromBox() }
        unpair.setOnClickListener { forgetDevice() }
        addDevice.setOnClickListener { showAddDevice() }
        renderPaired()
    }

    private fun pasteCode() {
        val clip = getSystemService(ClipboardManager::class.java) ?: return
        val t = clip.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString().orEmpty()
        if (t.isNotBlank()) {
            applyInvite(t)
        }
    }

    private fun applyInvite(raw: String) {
        val inv = PairingInviteParse.parse(raw)
        if (!inv.apiUrl.isNullOrBlank()) {
            apiUrl.setText(inv.apiUrl)
        }
        if (PairingCode.looksComplete(inv.code)) {
            code.setText(inv.code)
        }
        status.text =
            when {
                PairingCode.looksComplete(inv.code) && !inv.apiUrl.isNullOrBlank() ->
                    "QR: ${inv.apiUrl} · ${inv.code}"
                PairingCode.looksComplete(inv.code) -> "QR code ${inv.code} (check API URL)"
                else -> "QR did not contain a pairing code. Use the site code, not the URL letters."
            }
    }

    private fun canPair(): Boolean {
        val base = apiUrl.text?.toString().orEmpty().trim()
        return (base.startsWith("http://") || base.startsWith("https://")) &&
            PairingCode.looksComplete(code.text?.toString().orEmpty())
    }

    private fun startPair() {
        val base = apiUrl.text?.toString().orEmpty().trim()
        val raw = PairingCode.normalize(code.text?.toString().orEmpty())
        if (base.isEmpty() || !base.startsWith("http://") && !base.startsWith("https://")) {
            status.setText(R.string.need_url)
            return
        }
        if (!PairingCode.looksComplete(raw)) {
            status.setText(R.string.need_code)
            return
        }
        store.baseUrl = base
        pair.isEnabled = false
        status.text = "Claiming…"
        io.execute {
            try {
                val res = RetryingClaim(DeskdropApi(), Backoff()).claim(base, raw, android.os.Build.MODEL)
                main.post {
                    pair.isEnabled = true
                    if (res.status == 201 && !res.token.isNullOrEmpty() && !res.deviceId.isNullOrEmpty()) {
                        store.saveClaim(base, res.token, res.deviceId)
                        renderPaired()
                        Toast.makeText(this, R.string.paired, Toast.LENGTH_SHORT).show()
                    } else {
                        status.text = "Claim failed (${res.status}): ${res.error ?: "see pairing.md"}"
                    }
                }
            } catch (e: IOException) {
                main.post {
                    pair.isEnabled = true
                    status.text = "Network error: ${e.message}"
                }
            }
        }
    }

    private fun sendFromBox() {
        val raw = findViewById<TextInputEditText>(R.id.shareUrl).text?.toString().orEmpty()
        val payload = ShareUrl.fromSend(raw, null)
        if (payload == null) {
            status.setText(R.string.share_not_url)
            return
        }
        if (!store.isPaired) {
            status.setText(R.string.share_need_pair)
            return
        }
        status.setText(R.string.share_sending)
        val key = ShareSubmit.newKey()
        io.execute {
            try {
                val res = RetryingShare(DeskdropApi(), Backoff()).share(
                    store.baseUrl,
                    store.token,
                    payload.url,
                    payload.title,
                    key,
                )
                main.post {
                    if (res.ok) {
                        status.text = getString(R.string.share_ok)
                        Toast.makeText(this, R.string.share_ok, Toast.LENGTH_SHORT).show()
                    } else {
                        status.text = "Share failed (${res.status}): ${res.error ?: ""}"
                    }
                }
            } catch (e: IOException) {
                main.post { status.text = "Network error: ${e.message}" }
            }
        }
    }

    private fun forgetDevice() {
        if (!store.isPaired) {
            store.clear()
            renderPaired()
            return
        }
        val base = store.baseUrl
        val token = store.token
        val deviceId = store.deviceId
        unpair.isEnabled = false
        status.text = getString(R.string.unpairing)
        io.execute {
            var revoked = false
            try {
                val code = DeskdropApi().revokeDevice(base, token, deviceId)
                revoked = code == 204 || code == 404
                if (!revoked) {
                    main.post {
                        unpair.isEnabled = true
                        status.text = getString(R.string.unpair_failed, code)
                    }
                    return@execute
                }
            } catch (e: IOException) {
                main.post {
                    unpair.isEnabled = true
                    status.text = getString(R.string.unpair_network, e.message ?: "")
                }
                return@execute
            }
            main.post {
                store.clear()
                renderPaired()
                status.text = getString(R.string.unpaired)
                Toast.makeText(this, R.string.unpaired, Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun showAddDevice() {
        if (!store.isPaired) return
        addDevice.isEnabled = false
        status.text = getString(R.string.add_device_loading)
        io.execute {
            try {
                val res = DeskdropApi().createPairing(store.baseUrl, store.token)
                main.post {
                    addDevice.isEnabled = true
                    if (res.status != 201 || res.code.isNullOrBlank()) {
                        status.text =
                            getString(R.string.add_device_failed, res.status, res.error.orEmpty())
                        return@post
                    }
                    renderPaired()
                    openInviteDialog(res.code, res.expiresAt)
                }
            } catch (e: IOException) {
                main.post {
                    addDevice.isEnabled = true
                    status.text = "Network error: ${e.message}"
                }
            }
        }
    }

    private fun openInviteDialog(code: String, expiresAt: String?) {
        val view = layoutInflater.inflate(R.layout.dialog_invite, null)
        val qr = view.findViewById<ImageView>(R.id.inviteQr)
        val codeTv = view.findViewById<TextView>(R.id.inviteCode)
        val expTv = view.findViewById<TextView>(R.id.inviteExpiry)
        val payload = InviteLink.connectUrl(store.baseUrl, code)
        codeTv.text = code
        try {
            val bmp = BarcodeEncoder().encodeBitmap(payload, BarcodeFormat.QR_CODE, 512, 512)
            qr.setImageBitmap(bmp)
        } catch (_: Exception) {
            qr.visibility = View.GONE
        }
        val dialog =
            AlertDialog.Builder(this)
                .setTitle(R.string.add_device_title)
                .setView(view)
                .setPositiveButton(android.R.string.ok, null)
                .create()
        val tick =
            object : Runnable {
                override fun run() {
                    if (!dialog.isShowing) return
                    val left = inviteSecondsLeft(expiresAt)
                    expTv.text =
                        if (left <= 0) {
                            getString(R.string.add_device_expired)
                        } else {
                            getString(R.string.add_device_expires, formatMmSs(left))
                        }
                    if (left > 0) {
                        main.postDelayed(this, 1000)
                    }
                }
            }
        dialog.setOnDismissListener { main.removeCallbacks(tick) }
        dialog.show()
        tick.run()
    }

    private fun inviteSecondsLeft(expiresAt: String?): Int {
        if (expiresAt.isNullOrBlank()) return 0
        return try {
            val end = java.time.Instant.parse(expiresAt).toEpochMilli()
            maxOf(0, ((end - System.currentTimeMillis()) / 1000).toInt())
        } catch (_: Exception) {
            0
        }
    }

    private fun formatMmSs(sec: Int): String {
        val m = sec / 60
        val s = sec % 60
        return "$m:${s.toString().padStart(2, '0')}"
    }

    private fun renderPaired() {
        val paired = store.isPaired
        unpair.visibility = if (paired) View.VISIBLE else View.GONE
        addDevice.visibility = if (paired) View.VISIBLE else View.GONE
        findViewById<TextInputLayout>(R.id.shareBox).visibility = if (paired) View.VISIBLE else View.GONE
        findViewById<Button>(R.id.sendLink).visibility = if (paired) View.VISIBLE else View.GONE
        pair.isEnabled = true
        if (paired) {
            status.text = getString(R.string.paired) + "\n" + store.deviceId
        }
    }
}
