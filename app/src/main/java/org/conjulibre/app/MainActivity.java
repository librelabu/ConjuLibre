// SPDX-License-Identifier: GPL-3.0-only
package org.conjulibre.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.util.Locale;
import java.util.Set;

public final class MainActivity extends Activity {
    private static final String APP_URL = "file:///android_asset/index.html";
    private WebView web;
    private volatile TextToSpeech tts;
    private volatile boolean ttsReady;
    private final Locale spanish = Locale.forLanguageTag("es-ES");

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(16, 19, 26));
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                // The native container owns these insets. Forward zeroes for the handled
                // types so WebView's CSS safe-area and keyboard handling cannot add them again.
                int handledTypes = WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime();
                Insets safe = insets.getInsets(handledTypes);
                view.setPadding(safe.left, safe.top, safe.right, safe.bottom);
                return new WindowInsets.Builder(insets)
                        .setInsets(handledTypes, Insets.NONE)
                        .build();
            });
        }
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16, 19, 26));
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false); // Android assets remain accessible.
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setBlockNetworkLoads(true);
        settings.setUserAgentString(settings.getUserAgentString() + " ConjuLibreAndroid/1.0");
        web.addJavascriptInterface(new LocalSpeech(), "ConjuLibreSpeech");
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return true;
                return handleUrl(request.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, String url) {
                return handleUrl(Uri.parse(url));
            }
        });
        web.loadUrl(APP_URL);
        initSpeech();
    }

    private boolean handleUrl(Uri uri) {
        if (APP_URL.equals(uri.toString())) return false;
        // Never load untrusted pages into a WebView with a native JavaScript bridge.
        if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (ActivityNotFoundException ex) {
                Toast.makeText(this, "No browser available", Toast.LENGTH_SHORT).show();
            }
        }
        return true;
    }

    private void initSpeech() {
        tts = new TextToSpeech(this, status -> runOnUiThread(() -> {
            TextToSpeech engine = tts;
            if (engine == null || status != TextToSpeech.SUCCESS) return;
            Set<Voice> voices = engine.getVoices();
            if (voices == null) return;
            for (Voice voice : voices) {
                if (spanish.equals(voice.getLocale()) && !voice.isNetworkConnectionRequired()) {
                    if (engine.setVoice(voice) == TextToSpeech.SUCCESS) {
                        engine.setSpeechRate(0.9f);
                        ttsReady = true;
                        break;
                    }
                }
            }
        }));
    }

    private final class LocalSpeech {
        @JavascriptInterface public boolean speakSpanish(String text) {
            TextToSpeech engine = tts;
            if (!ttsReady || engine == null || text == null || !text.matches("[\\p{L} ]{1,100}")) return false;
            Voice voice = engine.getVoice();
            if (voice == null || !spanish.equals(voice.getLocale()) || voice.isNetworkConnectionRequired()) return false;
            return engine.speak(text, TextToSpeech.QUEUE_FLUSH, null, "conjulibre-answer") == TextToSpeech.SUCCESS;
        }
        @JavascriptInterface public void stopSpeech() {
            TextToSpeech engine = tts;
            if (engine != null) engine.stop();
        }
    }

    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
    @Override protected void onPause() {
        TextToSpeech engine = tts;
        if (engine != null) engine.stop();
        super.onPause();
    }
    @Override protected void onDestroy() {
        ttsReady = false;
        TextToSpeech engine = tts;
        tts = null;
        if (engine != null) { engine.stop(); engine.shutdown(); }
        if (web != null) { web.removeJavascriptInterface("ConjuLibreSpeech"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
