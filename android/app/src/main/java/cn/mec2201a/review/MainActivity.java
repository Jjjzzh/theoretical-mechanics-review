package cn.mec2201a.review;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;
import java.util.regex.Pattern;

/** The only document the WebView can load comes from this APK. */
public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String LOCAL = "https://" + HOST + "/index.html";
    private static final String VIDEO = "https://www.bilibili.com/video/BV1U6T7zeEAA/?p=";
    private static final int SAVE_JSON = 20, GET_JSON = 21, SAVE_PDF = 22;
    private static final int MAX_BYTES = 8_000_000;
    private static final Pattern RESOURCE = Pattern.compile(
        "/(?:index\\.html|katex\\.js|review\\.js|math-[0-9]{2}\\.woff2|figure-h?[0-9]+-[0-9]+\\.(?:webp|png|jpg))");
    private static final ExecutorService FILES = Executors.newSingleThreadExecutor();
    private final AtomicReference<String> imported = new AtomicReference<>();
    private FrameLayout root;
    private WebView page;
    private boolean ready, picking, backPending;
    private File pendingExport;

    @Override protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.WHITE);
        if (Build.VERSION.SDK_INT >= 30) insetContent();
        if (Build.VERSION.SDK_INT >= 33) installBack();
        setContentView(root);
        pendingExport = new File(getCacheDir(), "pending-export.json");
        String start = LOCAL;
        if (saved != null) {
            picking = saved.getBoolean("picking");
            String prior = saved.getString("location", "");
            if (prior.startsWith(LOCAL + "#")) start = prior;
        }
        if (!picking && pendingExport.exists()) pendingExport.delete();
        try {
            page = new WebView(this);
        } catch (RuntimeException unavailable) {
            showProblem("无法启动网页组件。请启用或更新 Android 系统 WebView 后重新打开。");
            return;
        }
        root.addView(page, new FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        page.setBackgroundColor(Color.WHITE);
        page.setOverScrollMode(View.OVER_SCROLL_IF_CONTENT_SCROLLS);
        WebSettings options = page.getSettings();
        options.setJavaScriptEnabled(true);
        options.setDomStorageEnabled(true);
        options.setAllowContentAccess(false);
        options.setAllowFileAccess(false);
        options.setBlockNetworkLoads(true);
        options.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        options.setJavaScriptCanOpenWindowsAutomatically(false);
        options.setSupportMultipleWindows(false);
        options.setBuiltInZoomControls(true);
        options.setDisplayZoomControls(false);
        options.setUseWideViewPort(true);
        options.setCacheMode(WebSettings.LOAD_NO_CACHE);
        options.setGeolocationEnabled(false);
        WebView.setWebContentsDebuggingEnabled(false);
        page.setWebViewClient(new LocalClient());
        page.addJavascriptInterface(new Bridge(), "Mechanics");
        page.loadUrl(start);
    }

    private void insetContent() {
        getWindow().setDecorFitsSystemWindows(false);
        root.setOnApplyWindowInsetsListener((v, windows) -> {
            Insets in = windows.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
            v.setPadding(in.left, in.top, in.right, in.bottom);
            return WindowInsets.CONSUMED;
        });
    }

    private void installBack() {
        getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
            OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
    }

    @Override public void onBackPressed() { back(); }

    private void back() {
        if (page == null || !ready) { finish(); return; }
        if (backPending) return;
        backPending = true;
        page.evaluateJavascript(
            "(function(){var d=document.querySelector('dialog[open]');"
            + "if(d){d.close();return true}return false})()", closed -> {
                backPending = false;
                if (page == null || "true".equals(closed)) return;
                if (page.canGoBack()) page.goBack();
                else if (page.getUrl() != null && page.getUrl().startsWith(LOCAL + "#")
                         && !page.getUrl().equals(LOCAL + "#home")) {
                    page.evaluateJavascript("location.replace('#home')", null);
                } else finish();
            });
    }

    private void showProblem(String message) {
        TextView problem = new TextView(this);
        problem.setPadding(56, 104, 56, 56);
        problem.setTextSize(17);
        problem.setTextColor(Color.rgb(21, 33, 60));
        problem.setText(message);
        root.addView(problem);
    }

    private static boolean local(Uri url) {
        return "https".equals(url.getScheme()) && HOST.equals(url.getEncodedAuthority())
            && url.getQuery() == null;
    }

    private static String mime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js")) return "application/javascript";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".png")) return "image/png";
        return "image/jpeg";
    }

    private final class LocalClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest request) {
            Uri u = request.getUrl();
            String p = u.getEncodedPath();
            if (local(u) && p != null && RESOURCE.matcher(p).matches()
                    && "GET".equals(request.getMethod())
                    && (!request.isForMainFrame() || "/index.html".equals(p))) {
                try {
                    InputStream data = getAssets().open(p.substring(1), AssetManager.ACCESS_STREAMING);
                    String encoding = p.endsWith(".html") || p.endsWith(".js") ? "UTF-8" : null;
                    return new WebResourceResponse(mime(p), encoding, data);
                } catch (IOException missing) { /* respond locally with 404 */ }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                null, new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (r.isForMainFrame() && local(u) && "/index.html".equals(u.getEncodedPath())) return false;
            String url = u.toString();
            if (r.isForMainFrame() && r.hasGesture() && url.startsWith(VIDEO)
                    && url.substring(VIDEO.length()).matches("[0-9]{1,2}")) {
                openVideo(Integer.parseInt(url.substring(VIDEO.length())));
            }
            return true;
        }

        @Override public void onPageFinished(WebView v, String url) {
            if (page != v || !url.startsWith(LOCAL)) return;
            ready = true;
            v.evaluateJavascript(
                "(function(){var t=document.getElementById('loading');"
                + "if(t)t.textContent='请更新 Android 系统 WebView 后重新打开应用。';})()", null);
            offerImport();
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail detail) {
            if (page == v) {
                ready = false;
                root.removeView(v);
                page = null;
                v.destroy();
                showProblem("系统已关闭页面。请退出后重新打开，已保存的复习进度仍在本机。");
            }
            return true;
        }
    }

    private void openVideo(int n) {
        if (n < 1 || n > 34 || isFinishing() || isDestroyed()) return;
        Intent view = new Intent(Intent.ACTION_VIEW, Uri.parse(VIDEO + n));
        view.addCategory(Intent.CATEGORY_BROWSABLE);
        try {
            startActivity(view);
        } catch (ActivityNotFoundException | SecurityException ex) {
            toast("请先安装哔哩哔哩或浏览器，并联网观看课程。");
        }
    }

    private void toast(String text) {
        if (!isFinishing() && !isDestroyed()) Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    // No arbitrary URL, filename, file path or JavaScript is accepted from the page.
    private final class Bridge {
        @JavascriptInterface public void video(int part) {
            runOnUiThread(() -> openVideo(part));
        }
        @JavascriptInterface public void printSheet() {
            runOnUiThread(MainActivity.this::print);
        }
        @JavascriptInterface public void chooseProgress() {
            runOnUiThread(() -> choose(GET_JSON, null));
        }
        @JavascriptInterface public void saveSheet() {
            runOnUiThread(() -> choose(SAVE_PDF, null));
        }
        @JavascriptInterface public void saveProgress(String text) {
            if (text == null) return;
            runOnUiThread(() -> choose(SAVE_JSON, text));
        }
        @JavascriptInterface public String takeProgress() {
            return imported.getAndSet(null);
        }
    }


    private void choose(int code, String backup) {
        if (picking || isFinishing() || isDestroyed()) return;
        picking = true;
        if (code != SAVE_JSON) { launchPicker(code); return; }
        FILES.execute(() -> {
            try (OutputStream target = new FileOutputStream(pendingExport)) {
                byte[] data = backup.getBytes(StandardCharsets.UTF_8);
                if (data.length > MAX_BYTES) throw new IOException();
                target.write(data);
            } catch (IOException ex) {
                pendingExport.delete();
                runOnUiThread(() -> {
                    picking = false;
                    toast("无法生成备份，请检查手机剩余空间。");
                });
                return;
            }
            runOnUiThread(() -> launchPicker(code));
        });
    }

    private void launchPicker(int code) {
        if (isFinishing() || isDestroyed()) return;
        Intent intent = new Intent(code == GET_JSON ? Intent.ACTION_OPEN_DOCUMENT : Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        if (code == GET_JSON) {
            // Some providers expose .json as text/plain or application/octet-stream.
            intent.setType("*/*");
        } else if (code == SAVE_JSON) {
            String today = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT).format(new Date());
            intent.setType("application/json");
            intent.putExtra(Intent.EXTRA_TITLE, "理论力学进度-" + today + ".json");
        } else {
            intent.setType("application/pdf");
            intent.putExtra(Intent.EXTRA_TITLE, SheetPrinter.FILENAME);
        }
        try {
            startActivityForResult(intent, code);
        } catch (ActivityNotFoundException | SecurityException e) {
            picking = false;
            if (code == SAVE_JSON) pendingExport.delete();
            toast("未找到系统文件选择器，请启用手机的文件管理功能。");
        }
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != SAVE_PDF && code != SAVE_JSON && code != GET_JSON) return;
        Uri uri = data == null ? null : data.getData();
        if (result != RESULT_OK || uri == null || !"content".equals(uri.getScheme())) {
            picking = false;
            if (code == SAVE_JSON) pendingExport.delete();
            return;
        }
        FILES.execute(() -> {
            boolean ok;
            try {
                if (code == GET_JSON) {
                    try (InputStream in = getContentResolver().openInputStream(uri);
                            ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
                        if (in == null) throw new IOException();
                        copy(in, buffer);
                        String text = new String(buffer.toByteArray(), StandardCharsets.UTF_8);
                        if (text.trim().isEmpty()) throw new IOException();
                        imported.set(text);
                    }
                } else {
                    try (InputStream in = code == SAVE_PDF ? getAssets().open("formula.pdf")
                            : new FileInputStream(pendingExport);
                         OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                        if (out == null) throw new IOException();
                        copy(in, out);
                    }
                }
                ok = true;
            } catch (IOException | RuntimeException failure) {
                ok = false;
            } finally {
                if (code == SAVE_JSON) pendingExport.delete();
            }
            final boolean saved = ok;
            runOnUiThread(() -> {
                picking = false;
                if (!saved) toast(code == GET_JSON ? "无法读取，请选择小于 8 MB 的进度备份。" : "无法保存，请检查所选位置和剩余空间。");
                else if (code == GET_JSON) offerImport();
                else toast(code == SAVE_PDF ? "已保存 A4 速记表" : "已保存进度备份");
            });
        });
    }

    private static void copy(InputStream src, OutputStream dst) throws IOException {
        byte[] block = new byte[16384];
        int amount, total = 0;
        while ((amount = src.read(block)) != -1) {
            total += amount;
            if (total > MAX_BYTES) throw new IOException();
            dst.write(block, 0, amount);
        }
    }

    private void offerImport() {
        if (ready && imported.get() != null && page != null && !isDestroyed()) {
            // The JSON is returned as a string, never concatenated into source code.
            page.evaluateJavascript("dataDialog();getBackup(Mechanics.takeProgress());", null);
        }
    }

    private void print() {
        if (isDestroyed() || isFinishing()) return;
        PrintManager service = (PrintManager)getSystemService(PRINT_SERVICE);
        try {
            if (service == null || service.print("理论力学 A4 速记表", new SheetPrinter(getAssets(), FILES),
                    new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS).build()) == null) {
                toast("没有可用的打印服务，请先保存 PDF。");
            }
        } catch (RuntimeException unavailable) {
            toast("未能启动打印服务，请先保存 PDF。");
        }
    }

    @Override protected void onSaveInstanceState(Bundle state) {
        if (page != null) state.putString("location", page.getUrl());
        state.putBoolean("picking", picking);
        super.onSaveInstanceState(state);
    }

    @Override protected void onPause() {
        if (page != null) page.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if (page != null) page.onResume();
    }

    @Override protected void onDestroy() {
        ready = false;
        if (page != null) {
            root.removeView(page);
            page.removeJavascriptInterface("Mechanics");
            page.stopLoading();
            page.destroy();
            page = null;
        }
        super.onDestroy();
    }
}

