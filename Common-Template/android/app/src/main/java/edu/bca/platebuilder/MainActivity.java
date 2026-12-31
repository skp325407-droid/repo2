package edu.bca.platebuilder;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.MimeTypeMap;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/**
 * Native Android shell for the PlateBuilder web app.
 *
 * The built Vite bundle is packaged in app/src/main/assets/www and served from a
 * virtual HTTPS origin (https://appassets.androidplatform.net) by intercepting
 * WebView requests. This gives the SPA a real origin so ES modules, localStorage,
 * and relative asset paths work reliably while staying fully offline.
 */
public class MainActivity extends Activity {
    private static final String ASSET_HOST = "appassets.androidplatform.net";
    private static final String BASE_URL = "https://" + ASSET_HOST + "/";
    private static final String ASSET_ROOT = "www/";

    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setStatusBarColor(Color.parseColor("#2d5f43"));
        getWindow().setNavigationBarColor(Color.parseColor("#faf7f0"));

        webView = new WebView(this);
        webView.setBackgroundColor(Color.parseColor("#faf7f0"));
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setSupportZoom(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (!"https".equalsIgnoreCase(url.getScheme()) || !ASSET_HOST.equalsIgnoreCase(url.getHost())) {
                    return super.shouldInterceptRequest(view, request);
                }
                String path = url.getPath();
                if (path == null || path.equals("/") || path.endsWith("/")) {
                    path = "index.html";
                } else {
                    path = path.startsWith("/") ? path.substring(1) : path;
                }
                InputStream stream = openAsset(path);
                if (stream == null) {
                    // SPA fallback
                    stream = openAsset("index.html");
                    path = "index.html";
                }
                if (stream == null) return null;
                String mime = mimeTypeFor(path);
                Map<String, String> headers = new HashMap<>();
                headers.put("Cache-Control", "no-cache");
                return new WebResourceResponse(mime, "UTF-8", 200, "OK", headers, stream);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri url = request.getUrl();
                if (ASSET_HOST.equalsIgnoreCase(url.getHost())) {
                    return false;
                }
                if ("http".equalsIgnoreCase(url.getScheme()) || "https".equalsIgnoreCase(url.getScheme())) {
                    startActivity(new Intent(Intent.ACTION_VIEW, url));
                    return true;
                }
                return super.shouldOverrideUrlLoading(view, request);
            }
        });

        webView.setWebChromeClient(new WebChromeClient());

        if (savedInstanceState == null) {
            webView.loadUrl(BASE_URL);
        } else {
            webView.restoreState(savedInstanceState);
        }
    }

    private InputStream openAsset(String relativePath) {
        try {
            return getAssets().open(ASSET_ROOT + relativePath);
        } catch (IOException e) {
            return null;
        }
    }

    private static String mimeTypeFor(String path) {
        String ext = MimeTypeMap.getFileExtensionFromUrl(path);
        if (ext == null || ext.isEmpty()) return "application/octet-stream";
        String mime = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext.toLowerCase());
        if (mime == null) return "application/octet-stream";
        if ("text/html".equals(mime) || "application/javascript".equals(mime) || "text/css".equals(mime)
                || "image/svg+xml".equals(mime) || "application/json".equals(mime)) {
            return mime + "; charset=utf-8";
        }
        return mime;
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            super.onBackPressed();
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (webView != null) webView.saveState(outState);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
