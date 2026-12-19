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
import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.GridLayout
import android.widget.LinearLayout
import android.widget.TextView

class PhoneOverlayService : Service() {
    private lateinit var wm: WindowManager
    private var panel: View? = null
    private var web: WebView? = null

    override fun onCreate() {
        super.onCreate()
        val channel = "pocketphone_overlay"
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager::class.java).createNotificationChannel(
                NotificationChannel(channel, "PocketPhone overlay", NotificationManager.IMPORTANCE_LOW)
            )
        }
        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(this, channel) else Notification.Builder(this)
        val notification = builder.setContentTitle("PocketPhone is running")
            .setContentText("Floating phone controls are available")
            .setSmallIcon(android.R.drawable.ic_menu_view).build()
        startForeground(41, notification)
        wm = getSystemService(WINDOW_SERVICE) as WindowManager
        showPhone()
    }

    private fun showPhone() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(14, 12, 14, 14)
            setBackgroundColor(Color.rgb(17, 21, 32))
        }
        val bar = LinearLayout(this).apply { gravity = Gravity.CENTER_VERTICAL }
        val title = TextView(this).apply { text = "POCKETPHONE"; textSize = 15f; setTextColor(Color.WHITE) }
        bar.addView(title, LinearLayout.LayoutParams(0, -2, 1f))
        bar.addView(Button(this).apply { text = "×"; setOnClickListener { stopSelf() } })
        root.addView(bar)
        val grid = GridLayout(this).apply { columnCount = 3; setPadding(0, 10, 0, 10) }
        val apps = listOf(
            Triple("AI Chat", "com.openai.chatgpt", "https://chatgpt.com"),
            Triple("Instagram", "com.instagram.android", "https://www.instagram.com"),
            Triple("YouTube", "com.google.android.youtube", "https://m.youtube.com"),
            Triple("YT Music", "com.google.android.apps.youtube.music", "https://music.youtube.com"),
            Triple("Chrome", "com.android.chrome", "https://www.google.com/chrome"),
            Triple("Anime", "com.crunchyroll.crunchyroid", "https://www.crunchyroll.com")
        )
        apps.forEach { (label, pkg, url) ->
            grid.addView(Button(this).apply {
                text = label
                setOnClickListener { launchApp(pkg, url) }
            }, GridLayout.LayoutParams().apply {
                width = 0; height = 112
                columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                setMargins(3, 3, 3, 3)
            })
        }
        root.addView(grid)
        root.addView(Button(this).apply {
            text = "Open mini browser"
            setOnClickListener { showBrowser(root) }
        })
        root.addView(TextView(this).apply {
            text = "Drag the top bar to move • App buttons launch installed apps"
            textSize = 11f; setTextColor(0xFFB9C2D3.toInt())
        })
        val lp = WindowManager.LayoutParams(
            (resources.displayMetrics.widthPixels * 0.78f).toInt(),
            WindowManager.LayoutParams.WRAP_CONTENT,
            if (Build.VERSION.SDK_INT >= 26) WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY else WindowManager.LayoutParams.TYPE_PHONE,
            WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL or WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
            PixelFormat.TRANSLUCENT
        ).apply { gravity = Gravity.TOP or Gravity.START; x = 24; y = 120 }
        bar.setOnTouchListener(object : View.OnTouchListener {
            var sx = 0f; var sy = 0f; var ox = 0; var oy = 0
            override fun onTouch(v: View, e: MotionEvent): Boolean {
                when (e.action) {
                    MotionEvent.ACTION_DOWN -> { sx=e.rawX; sy=e.rawY; ox=lp.x; oy=lp.y; return true }
                    MotionEvent.ACTION_MOVE -> { lp.x=ox+(e.rawX-sx).toInt(); lp.y=oy+(e.rawY-sy).toInt(); wm.updateViewLayout(root, lp); return true }
                }
                return false
            }
        })
        panel = root
        wm.addView(root, lp)
    }

    private fun launchApp(packageName: String, fallback: String) {
        val launch = packageManager.getLaunchIntentForPackage(packageName)
        if (launch != null) {
            launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            startActivity(launch)
        } else {
            startActivity(Intent(Intent.ACTION_VIEW, android.net.Uri.parse(fallback)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        }
    }

    private fun showBrowser(root: LinearLayout) {
        web?.let { root.removeView(it); it.destroy() }
        val view = WebView(this).apply {
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            loadUrl("https://www.google.com")
        }
        web = view
        root.addView(view, LinearLayout.LayoutParams(-1, 520))
        view.requestFocus()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int) = START_STICKY
    override fun onDestroy() {
        web?.destroy()
        panel?.let { runCatching { wm.removeView(it) } }
        panel = null
        super.onDestroy()
    }
    override fun onBind(intent: Intent?): IBinder? = null
}
