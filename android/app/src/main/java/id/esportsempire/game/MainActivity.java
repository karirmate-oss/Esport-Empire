package id.esportsempire.game;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;

/** Menjalankan game dari assets. Internet hanya dipakai untuk server akun; alamat lain ditolak. */
public class MainActivity extends Activity {
    // Alamat lokal tetap: simpanan game terikat ke alamat ini, jadi jangan diganti.
    private static final String ASAL = "https://game.esportsempire.invalid/";
    private static final String SERVER = "https://esports-empire.ilhamramdhani763-dc9.workers.dev/";
    private static final int PILIH_GAMBAR = 7, SIMPAN_GAMBAR = 8;
    private WebView web;
    private ValueCallback<Uri[]> tunggu;
    private byte[] ekspor;
    private StoreBridge store;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }

        FrameLayout akar = new FrameLayout(this);
        akar.setBackgroundColor(getColor(R.color.latar));
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setLongClickable(false);
        web.setOnLongClickListener(v -> true);
        akar.addView(web, new FrameLayout.LayoutParams(-1, -1));
        // Geser isi game dari lubang kamera / poni layar.
        akar.setOnApplyWindowInsetsListener((v, in) -> {
            if (Build.VERSION.SDK_INT >= 28 && in.getDisplayCutout() != null) {
                v.setPadding(in.getDisplayCutout().getSafeInsetLeft(), 0, in.getDisplayCutout().getSafeInsetRight(), 0);
            } else {
                v.setPadding(0, 0, 0, 0);
            }
            return in;
        });
        setContentView(akar);

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setUseWideViewPort(true);
        try { s.setUserAgentString(s.getUserAgentString() + " EsportsEmpire/" + getPackageManager().getPackageInfo(getPackageName(), 0).versionName); }
        catch (android.content.pm.PackageManager.NameNotFoundException e) { /* versi tidak tampil */ }
        s.setTextZoom(100); // ukuran huruf besar di HP tidak merusak tata letak
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true); // gambar yang dipilih pemain dibaca lewat content://
        web.setWebViewClient(new Klien());
        web.setWebChromeClient(new Pemilih());
        store = new StoreBridge(this);
        web.addJavascriptInterface(new Jembatan(), "EE");
        // uji: dipakai tes emulator supaya tidak membuat akun sungguhan. Tidak memberi akses ke server.
        web.loadUrl(ASAL + "index.html" + (BuildConfig.COMMERCE_QA && getIntent().getBooleanExtra("uji", false) ? "?uji=1" : ""));

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0, this::kembali);
        }
        layarPenuh();
    }

    private class Klien extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            String u = r.getUrl().toString();
            String jalur = r.getUrl().getPath();
            if (u.startsWith(SERVER)) return null; // diteruskan ke jaringan
            if (u.startsWith(ASAL) && jalur != null) {
                try {
                    String f = jalur.substring(1);
                    return new WebResourceResponse(jenis(f), f.matches(".*\\.(html|js|css|svg)") ? "utf-8" : null, getAssets().open(f));
                } catch (IOException e) {
                    // jatuh ke 404 di bawah
                }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", null, new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            return !r.getUrl().toString().startsWith(ASAL);
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            // Mesin tampilan dimatikan sistem (memori penuh): muat ulang dari simpanan.
            ((FrameLayout) v.getParent()).removeView(v);
            v.destroy();
            web = null;
            recreate();
            return true;
        }
    }

    /** Pemilih gambar sistem untuk logo, jersey, dan foto pemain. Tidak butuh izin penyimpanan. */
    private class Pemilih extends WebChromeClient {
        @Override
        public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            if (tunggu != null) tunggu.onReceiveValue(null);
            tunggu = cb;
            try {
                boolean imagesOnly = true;
                String[] types = p.getAcceptTypes();
                if (types == null || types.length == 0) imagesOnly = false;
                else for (String type : types) if (type == null || !type.startsWith("image/")) imagesOnly = false;
                startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(imagesOnly ? "image/*" : "*/*"), PILIH_GAMBAR);
            } catch (ActivityNotFoundException e) {
                tunggu = null;
                cb.onReceiveValue(null);
            }
            return true;
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    protected void onActivityResult(int kode, int hasil, Intent data) {
        super.onActivityResult(kode, hasil, data);
        if (kode == SIMPAN_GAMBAR) {
            Uri t = hasil == RESULT_OK && data != null ? data.getData() : null;
            if (t != null && ekspor != null) {
                try (OutputStream o = getContentResolver().openOutputStream(t)) {
                    if (o != null) o.write(ekspor);
                } catch (IOException e) {
                    android.widget.Toast.makeText(this, "Gambar gagal disimpan", android.widget.Toast.LENGTH_SHORT).show();
                }
            }
            ekspor = null;
            return;
        }
        if (kode != PILIH_GAMBAR || tunggu == null) return;
        Uri u = hasil == RESULT_OK && data != null ? data.getData() : null;
        tunggu.onReceiveValue(u == null ? null : new Uri[]{u});
        tunggu = null;
    }

    /** Dipanggil game untuk menyimpan gambar buatan pemain. Lokasinya dipilih pemain sendiri. */
    private class Jembatan {
        @JavascriptInterface
        public boolean isTestBuild() { return BuildConfig.COMMERCE_QA; }
        @JavascriptInterface public boolean isCommerceQa() { return BuildConfig.COMMERCE_QA && getIntent().getBooleanExtra("uji",false); }
        @JavascriptInterface public boolean commerceAvailable() { return store != null && store.available(); }
        @JavascriptInterface public void storeInit(String products) { if(products!=null && products.length()<10000)runOnUiThread(()->store.init(products)); }
        @JavascriptInterface public void storeBuy(String sku,String binding) {runOnUiThread(()->store.buy(sku,binding));}
        @JavascriptInterface public void storeRestore() {runOnUiThread(()->store.restore());}
        @JavascriptInterface public void storePrivacy() {runOnUiThread(()->store.privacy());}
        @JavascriptInterface public void storeAd(String nonce) {runOnUiThread(()->store.ad(nonce));}

        @JavascriptInterface
        public void info(String page) {
            if (!("privacy".equals(page) || "delete-account".equals(page) || "community".equals(page))) return;
            runOnUiThread(() -> {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(SERVER + page))); }
                catch (ActivityNotFoundException e) { android.widget.Toast.makeText(MainActivity.this, "Browser tidak tersedia", android.widget.Toast.LENGTH_SHORT).show(); }
            });
        }

        @JavascriptInterface
        public void simpan(String nama, String b64) {
            if (nama == null || b64 == null || b64.length() > 1600000) return;
            final boolean patch = nama.endsWith(".eepatch");
            if (!patch && !nama.endsWith(".png")) return;
            final byte[] isi;
            try { isi = Base64.decode(b64, Base64.DEFAULT); } catch (IllegalArgumentException e) { return; }
            runOnUiThread(() -> {
                ekspor = isi;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                            .setType(patch ? "application/octet-stream" : "image/png").putExtra(Intent.EXTRA_TITLE, nama), SIMPAN_GAMBAR);
                } catch (ActivityNotFoundException e) {
                    ekspor = null;
                }
            });
        }
    }

    void storeEvent(String json) {
        runOnUiThread(()->{if(web!=null)web.evaluateJavascript("window.EEStoreNative&&window.EEStoreNative("+json+")",null);});
    }
    private static String jenis(String f) {
        if (f.endsWith(".html")) return "text/html";
        if (f.endsWith(".js")) return "text/javascript";
        if (f.endsWith(".css")) return "text/css";
        if (f.endsWith(".svg")) return "image/svg+xml";
        if (f.endsWith(".webp")) return "image/webp";
        if (f.endsWith(".png")) return "image/png";
        if (f.endsWith(".woff2")) return "font/woff2";
        return "application/octet-stream";
    }

    private void kembali() {
        if (web == null) return;
        web.evaluateJavascript("window.kembali?kembali():false", h -> {
            if (!"true".equals(h)) moveTaskToBack(true);
        });
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() { // Android 12 ke bawah
        kembali();
    }

    @SuppressWarnings("deprecation")
    private void layarPenuh() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getDecorView().getWindowInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean fokus) {
        super.onWindowFocusChanged(fokus);
        if (fokus) layarPenuh();
    }

    @Override
    protected void onPause() { // telepon masuk, pindah aplikasi: draft dan match ikut berhenti
        if (web != null) { web.onPause(); web.pauseTimers(); }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) { web.resumeTimers(); web.onResume(); }
        if (store != null) store.resume();
    }

    @Override
    protected void onDestroy() {
        if (store != null) store.close();
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }
}

