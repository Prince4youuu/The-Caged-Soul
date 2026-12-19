package com.prince.pocketphone

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.graphics.Color
import android.graphics.PixelFormat
import android.os.Build
import android.os.IBinder
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.WindowManager
import android.view.inputmethod.InputMethodManager
import android.content.Context
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.webkit.WebSettings
import android.widget.Button
import android.widget.EditText
import android.widget.GridLayout
import android.widget.LinearLayout
import android.widget.TextView

class PhoneOverlayService : Service() {
    private lateinit var wm: WindowManager
    private var panel: LinearLayout? = null
    private var web: WebView? = null
    private var address: EditText? = null
    private var home: LinearLayout? = null
    private lateinit var params: WindowManager.LayoutParams

    private data class App(val name: String, val url: String, val pkg: String? = null)
    private val apps = listOf(
        App("AI Chat", "https://chatgpt.com", "com.openai.chatgpt"),
        App("Instagram", "https://www.instagram.com", "com.instagram.android"),
        App("YouTube", "https://m.youtube.com", "com.google.android.youtube"),
        App("YT Music", "https://music.youtube.com", "com.google.android.apps.youtube.music"),
        App("Chrome", "https://www.google.com", "com.android.chrome"),
        App("Anime", "https://www.crunchyroll.com", "com.crunchyroll.crunchyroid"),
        App("Google", "https://www.google.com"),
        App("Wikipedia", "https://www.wikipedia.org"),
        App("Reddit", "https://www.reddit.com")
    )

    override fun onCreate() {
        super.onCreate()
        val channel = "pocketphone_overlay"
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel(channel, "PocketPhone", NotificationManager.IMPORTANCE_LOW)
            )
        }
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channel) else Notification.Builder(this)
        startForeground(41, builder.setContentTitle("PocketPhone is active")
            .setContentText("Floating phone is ready over your game")
            .setSmallIcon(android.R.drawable.ic_menu_view).build())
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        buildPhone()
    }

    private fun buildPhone() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(12, 10, 12, 12)
            setBackgroundColor(Color.rgb(14, 18, 29))
        }
        val top = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
        val brand = TextView(this).apply {
            text = "◉  POCKETPHONE"
            textSize = 14f
            setTextColor(Color.WHITE)
        }
        top.addView(brand, LinearLayout.LayoutParams(0, dp(42), 1f))
        top.addView(Button(this).apply { text = "⌂"; setOnClickListener { showHome() } })
        top.addView(Button(this).apply { text = "—"; setOnClickListener { collapse() } })
        top.addView(Button(this).apply { text = "×"; setOnClickListener { stopSelf() } })
        root.addView(top)

        val browserBar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
        address = EditText(this).apply {
            setSingleLine(true)
            textSize = 13f
            hint = "Search or enter website"
            setTextColor(Color.WHITE)
            setHintTextColor(0xFF9AA4B8.toInt())
            setPadding(dp(10), 0, dp(10), 0)
            setBackgroundColor(0xFF252C3C.toInt())
            setOnEditorActionListener { _, _, _ -> navigateFromAddress(); true }
        }
        browserBar.addView(address, LinearLayout.LayoutParams(0, dp(44), 1f))
        browserBar.addView(Button(this).apply { text = "Go"; setOnClickListener { navigateFromAddress() } })
        root.addView(browserBar)

        home = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val hello = TextView(this).apply {
            text = "Your phone, while you play."
            textSize = 18f
            setTextColor(Color.WHITE)
            setPadding(dp(4), dp(16), dp(4), dp(8))
        }
        home!!.addView(hello)
        val grid = GridLayout(this).apply { columnCount = 3 }
        apps.forEach { app ->
            val tile = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = Gravity.CENTER
                setPadding(4, dp(12), 4, dp(12))
                setBackgroundColor(0xFF20283A.toInt())
                isClickable = true
                isFocusable = true
                setOnClickListener { loadInside(app.url) }
            }
            val glyph = TextView(this).apply {
                text = when(app.name) {
                    "AI Chat" -> "✦"; "Instagram" -> "◎"; "YouTube" -> "▶"
                    "YT Music" -> "♫"; "Chrome" -> "🌐"; "Anime" -> "アニメ"
                    "Google" -> "G"; "Wikipedia" -> "W"; else -> "◉"
                }
                textSize = 25f; setTextColor(Color.WHITE); gravity = Gravity.CENTER
            }
            val label = TextView(this).apply { text = app.name; textSize = 11f; setTextColor(Color.WHITE); gravity = Gravity.CENTER }
            tile.addView(glyph); tile.addView(label)
            grid.addView(tile, GridLayout.LayoutParams().apply {
                width = 0; height = dp(92)
                columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                setMargins(dp(3), dp(3), dp(3), dp(3))
            })
        }
        home!!.addView(grid)
        home!!.addView(Button(this).apply {
            text = "Launch installed Android app (leaves game)"
            setOnClickListener {
                val choices = apps.filter { it.pkg != null }
                val first = choices.firstOrNull()
                first?.let { launchInstalled(it.pkg!!, it.url) }
            }
        })
        root.addView(home)

        val browser = WebView(this).apply {
            setBackgroundColor(Color.rgb(14,18,29))
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.loadsImagesAutomatically = true
            settings.javaScriptCanOpenWindowsAutomatically = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            settings.userAgentString = settings.userAgentString.replace("; wv", "")
            webViewClient = object : WebViewClient() {
                override fun onPageFinished(view: WebView, url: String) {
                    address?.setText(url)
                }
            }
            webChromeClient = WebChromeClient()
        }
        web = browser
        root.addView(browser, LinearLayout.LayoutParams(-1, dp(430)))
        browser.visibility = View.GONE

        val bottom = TextView(this).apply {
            text = "Drag the title bar to move • Home / browser • Resize from system display settings"
            textSize = 10f; setTextColor(0xFF9AA4B8.toInt()); setPadding(4, dp(8), 4, 0)
        }
        root.addView(bottom)

        params = WindowManager.LayoutParams(
            (resources.displayMetrics.widthPixels * 0.86f).toInt(),
            WindowManager.LayoutParams.WRAP_CONTENT,
            if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.TOP or Gravity.START; x = dp(12); y = dp(90) }
        top.setOnTouchListener(object : View.OnTouchListener {
            var sx=0f; var sy=0f; var ox=0; var oy=0
            override fun onTouch(v: View, e: MotionEvent): Boolean {
                when(e.action) {
                    MotionEvent.ACTION_DOWN -> { sx=e.rawX; sy=e.rawY; ox=params.x; oy=params.y; return true }
                    MotionEvent.ACTION_MOVE -> {
                        params.x = (ox + e.rawX - sx).toInt().coerceAtLeast(0)
                        params.y = (oy + e.rawY - sy).toInt().coerceAtLeast(0)
                        runCatching { wm.updateViewLayout(root, params) }; return true
                    }
                }
                return false
            }
        })
        panel = root
        wm.addView(root, params)
    }

    private fun showHome() {
        home?.visibility = View.VISIBLE
        web?.visibility = View.GONE
    }

    private fun loadInside(url: String) {
        home?.visibility = View.GONE
        web?.visibility = View.VISIBLE
        web?.loadUrl(url)
    }

    private fun navigateFromAddress() {
        val raw = address?.text?.toString()?.trim().orEmpty()
        if (raw.isBlank()) return
        val target = if (raw.contains(" ") || (!raw.contains(".") && !raw.startsWith("http"))) {
            "https://www.google.com/search?q=" + android.net.Uri.encode(raw)
        } else if (raw.startsWith("http://") || raw.startsWith("https://")) raw else "https://$raw"
        loadInside(target)
        (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).hideSoftInputFromWindow(address?.windowToken, 0)
        address?.clearFocus()
    }

    private fun launchInstalled(pkg: String, fallback: String) {
        val intent = packageManager.getLaunchIntentForPackage(pkg)
        if (intent != null) {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            startActivity(intent)
        } else {
            loadInside(fallback)
        }
    }

    private fun collapse() {
        panel?.visibility = View.GONE
    }

    private fun dp(v: Int) = (v * resources.displayMetrics.density).toInt()

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int) = START_STICKY
    override fun onDestroy() {
        web?.destroy()
        panel?.let { runCatching { wm.removeView(it) } }
        panel = null
        super.onDestroy()
    }
    override fun onBind(intent: Intent?): IBinder? = null
}
