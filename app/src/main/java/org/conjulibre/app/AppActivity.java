// SPDX-License-Identifier: GPL-3.0-only
package org.conjulibre.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ComponentName;
import android.content.Intent;
import android.database.Cursor;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.OpenableColumns;
import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import android.util.Base64;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.Locale;
import java.util.Set;

public final class AppActivity extends Activity {
    private static final String APP_URL = "file:///android_asset/index.html";
    private static final int PICK_CSV = 41;
    private static final int EXPORT_CSV = 42;
    private static final int MAX_CSV_BYTES = 4 * 1024 * 1024;
    private static final int MAX_ZIP_BASE64 = 12 * 1024 * 1024;
    private static final int MAX_CLIPBOARD_BYTES = 128 * 1024;
    private static final int MAX_MESSAGES_LENGTH = 16 * 1024;
    private byte[] pendingCsvExport;
    private boolean pickingCsv;
    private volatile JSONObject messages = new JSONObject();
    private WebView web;
    private volatile TextToSpeech tts;
    private volatile Voice spanishVoice;
    private volatile Voice italianVoice;
    private volatile Voice frenchVoice;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(21, 17, 31));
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
        web.setBackgroundColor(Color.rgb(21, 17, 31));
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
        web.addJavascriptInterface(new LocalFiles(), "ConjuLibreFiles");
        web.addJavascriptInterface(new LocalIcon(), "ConjuLibreIcon");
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

    /**
     * The home screen icon. The manifest has one launcher entry per icon, and only one is enabled.
     * The first keeps the name of the original activity, so icons already on a home screen still work.
     */
    private final class LocalIcon {
        private final String[] ids = {"flat", "aqua", "es-flat", "es-aqua", "it-flat", "it-aqua", "fr-flat", "fr-aqua"};
        private final String[] entries = {"MainActivity", "IconAqua", "IconEsFlat", "IconEsAqua", "IconItFlat", "IconItAqua", "IconFrFlat", "IconFrAqua"};

        @JavascriptInterface public void show(String id) {
            int chosen = Arrays.asList(ids).indexOf(id);
            if (chosen < 0) return;
            runOnUiThread(() -> {
                if (web == null || !APP_URL.equals(web.getUrl())) return;
                // The new one first, so there is never a moment without any.
                turn(chosen, true);
                for (int i = 0; i < entries.length; i++) if (i != chosen) turn(i, false);
            });
        }
        private void turn(int index, boolean on) {
            PackageManager packages = getPackageManager();
            ComponentName entry = new ComponentName(AppActivity.this, "org.conjulibre.app." + entries[index]);
            int now = packages.getComponentEnabledSetting(entry);
            boolean isOn = now == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT
                    ? index == 0 : now == PackageManager.COMPONENT_ENABLED_STATE_ENABLED;
            if (isOn != on) packages.setComponentEnabledSetting(entry,
                    on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP);
        }
    }

    /**
     * Only the system document picker can supply a file. No storage permission or
     * arbitrary path access is granted to the WebView; the chosen content URI is
     * read once, capped at 4 MiB and decoded as strict UTF-8. Export uses only a user-created document URI.
     */
    private final class LocalFiles {
        // Display text only, in the language chosen in the app.
        @JavascriptInterface public void setMessages(String json) {
            if (json == null || json.length() > MAX_MESSAGES_LENGTH) return;
            try {
                messages = new JSONObject(json);
            } catch (JSONException ignored) {
                // Keep the previous or built-in English text.
            }
        }
        @JavascriptInterface public void pickCsv() {
            runOnUiThread(() -> {
                if (pickingCsv || pendingCsvExport != null || web == null || !APP_URL.equals(web.getUrl())) return;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{
                        "text/csv", "text/plain", "text/tab-separated-values", "application/csv",
                        "application/vnd.ms-excel", "application/octet-stream"});
                try {
                    pickingCsv = true;
                    startActivityForResult(intent, PICK_CSV);
                } catch (ActivityNotFoundException ex) {
                    pickingCsv = false;
                    csvError(message("noPicker", "No file picker available. Paste CSV text instead."));
                }
            });
        }
        @JavascriptInterface public void exportCsv(String filename, String csv) {
            if (csv == null || csv.length() > MAX_CSV_BYTES) {
                runOnUiThread(() -> csvToast(message("exportSize", "The file is too large to export.")));
                return;
            }
            byte[] bytes = csv.getBytes(StandardCharsets.UTF_8);
            if (bytes.length > MAX_CSV_BYTES) {
                runOnUiThread(() -> csvToast(message("exportSize", "The file is too large to export.")));
                return;
            }
            saveDocument(filename, "flashcards.csv", "text/csv", bytes);
        }
        // Several decks as separate CSV files. Binary data crosses the bridge as Base64.
        @JavascriptInterface public void exportZip(String filename, String base64) {
            byte[] bytes = null;
            if (base64 != null && base64.length() <= MAX_ZIP_BASE64) {
                try {
                    bytes = Base64.decode(base64, Base64.DEFAULT);
                } catch (IllegalArgumentException ignored) {
                    // Reported below like an oversized file.
                }
            }
            if (bytes == null) {
                runOnUiThread(() -> csvToast(message("exportSize", "The file is too large to export.")));
                return;
            }
            saveDocument(filename, "flashcards.zip", "application/zip", bytes);
        }
        private void saveDocument(String filename, String fallback, String type, byte[] bytes) {
            runOnUiThread(() -> {
                if (pickingCsv || pendingCsvExport != null || web == null || !APP_URL.equals(web.getUrl())) return;
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(type);
                // EXTRA_TITLE is a display name only; no supplied path is opened by the app.
                String title = filename == null || filename.length() > 100 || filename.contains("/") || filename.contains("\\")
                        ? fallback : filename;
                intent.putExtra(Intent.EXTRA_TITLE, title);
                try {
                    pendingCsvExport = bytes;
                    startActivityForResult(intent, EXPORT_CSV);
                } catch (ActivityNotFoundException | SecurityException ex) {
                    pendingCsvExport = null;
                    csvToast(message("saveDialog", "Could not open the save dialog."));
                }
            });
        }

        // Clipboard write only, initiated by the deck's Copy CSV button.
        @JavascriptInterface public void copyCsv(String csv) {
            if (csv == null || csv.length() > MAX_CLIPBOARD_BYTES
                    || csv.getBytes(StandardCharsets.UTF_8).length > MAX_CLIPBOARD_BYTES) {
                runOnUiThread(() -> csvToast(message("copySize", "Deck is too large to copy. Save the CSV instead.")));
                return;
            }
            runOnUiThread(() -> {
                if (web == null || !APP_URL.equals(web.getUrl())) return;
                ClipboardManager clipboard = (ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
                if (clipboard == null) {
                    csvToast(message("clipboard", "Clipboard is unavailable. Save the CSV instead."));
                    return;
                }
                try {
                    clipboard.setPrimaryClip(ClipData.newPlainText("ConjuLibre flashcards", csv));
                    csvToast(message("copied", "CSV copied"));
                } catch (RuntimeException ex) {
                    csvToast(message("copyFailed", "Could not copy. Save the CSV instead."));
                }
            });
        }

    }

    private String message(String key, String english) {
        return messages.optString(key, english);
    }

    private void csvToast(String message) {
        if (web != null) Toast.makeText(this, message, Toast.LENGTH_SHORT).show();
    }

    private void finishCsvExport(int resultCode, Intent data) {
        byte[] bytes = pendingCsvExport;
        pendingCsvExport = null;
        if (resultCode != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        if (bytes == null || !"content".equals(uri.getScheme())) {
            csvToast(message("interrupted", "Export interrupted. Please try again."));
            return;
        }
        new Thread(() -> {
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new java.io.IOException("No output stream");
                out.write(bytes);
            } catch (Exception ex) {
                runOnUiThread(() -> csvToast(message("saveFailed", "Could not save the file.")));
                return;
            }
            runOnUiThread(() -> {
                if (web == null) return;
                csvToast(message("saved", "File saved"));
            });
        }, "conjulibre-csv-export").start();
    }

    private void csvError(String message) {
        if (web != null && APP_URL.equals(web.getUrl())) {
            web.evaluateJavascript("receiveCsvError(" + JSONObject.quote(message) + ")", null);
        }
    }

    private String importedCsvName(Uri uri) {
        try (Cursor cursor = getContentResolver().query(uri,
                new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
            if (cursor != null && cursor.moveToFirst()) {
                String name = cursor.getString(0);
                if (name != null && !name.trim().isEmpty()) return name;
            }
        } catch (RuntimeException ignored) {
            // Some document providers do not supply a display name.
        }
        return message("deckName", "Imported deck");
    }

    @SuppressWarnings("deprecation")
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == EXPORT_CSV) {
            finishCsvExport(resultCode, data);
            return;
        }
        if (requestCode != PICK_CSV) return;
        pickingCsv = false;
        if (resultCode != RESULT_OK || data == null || data.getData() == null) return;
        Uri uri = data.getData();
        if (!"content".equals(uri.getScheme())) {
            csvError(message("usePicker", "Choose a CSV through the system file picker."));
            return;
        }
        new Thread(() -> {
            try (InputStream stream = getContentResolver().openInputStream(uri);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                if (stream == null) throw new java.io.IOException("No input stream");
                byte[] buffer = new byte[8192];
                int n;
                while ((n = stream.read(buffer)) != -1) {
                    if (output.size() + n > MAX_CSV_BYTES) {
                        runOnUiThread(() -> csvError(message("importSize", "Import text must be no larger than 4 MB.")));
                        return;
                    }
                    output.write(buffer, 0, n);
                }
                String text = StandardCharsets.UTF_8.newDecoder()
                        .onMalformedInput(CodingErrorAction.REPORT)
                        .onUnmappableCharacter(CodingErrorAction.REPORT)
                        .decode(ByteBuffer.wrap(output.toByteArray())).toString();
                String filename = importedCsvName(uri);
                runOnUiThread(() -> {
                    if (web != null && APP_URL.equals(web.getUrl())) {
                        web.evaluateJavascript("receiveNativeCsv(" + JSONObject.quote(text)
                                + "," + JSONObject.quote(filename) + ")", null);
                    }
                });
            } catch (Exception ex) {
                runOnUiThread(() -> csvError(message("utf8", "Could not read the file as UTF-8 CSV.")));
            }
        }, "conjulibre-csv").start();
    }

    private boolean handleUrl(Uri uri) {
        if (APP_URL.equals(uri.toString())) return false;
        // Never load untrusted pages into a WebView with a native JavaScript bridge.
        if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW, uri));
            } catch (ActivityNotFoundException ex) {
                Toast.makeText(this, message("browser", "No browser available"), Toast.LENGTH_SHORT).show();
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
            spanishVoice = offlineVoice(voices, "es-ES");
            italianVoice = offlineVoice(voices, "it-IT");
            frenchVoice = offlineVoice(voices, "fr-FR");
            engine.setSpeechRate(0.9f);
        }));
    }

    private static Voice offlineVoice(Set<Voice> voices, String tag) {
        Locale locale = Locale.forLanguageTag(tag);
        for (Voice voice : voices) {
            if (locale.equals(voice.getLocale()) && !voice.isNetworkConnectionRequired()) return voice;
        }
        return null;
    }

    private final class LocalSpeech {
        @JavascriptInterface public boolean speakSpanish(String text) { return speak(text, spanishVoice); }
        @JavascriptInterface public boolean speakItalian(String text) { return speak(text, italianVoice); }
        @JavascriptInterface public boolean speakFrench(String text) { return speak(text, frenchVoice); }
        private boolean speak(String text, Voice voice) {
            TextToSpeech engine = tts;
            if (engine == null || voice == null || text == null || !text.matches("[\\p{L} \u2019-]{1,100}")) return false;
            if (engine.setVoice(voice) != TextToSpeech.SUCCESS) return false;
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
        pendingCsvExport = null;
        spanishVoice = null;
        italianVoice = null;
        frenchVoice = null;
        TextToSpeech engine = tts;
        tts = null;
        if (engine != null) { engine.stop(); engine.shutdown(); }
        if (web != null) { web.removeJavascriptInterface("ConjuLibreSpeech"); web.removeJavascriptInterface("ConjuLibreFiles"); web.removeJavascriptInterface("ConjuLibreIcon"); web.destroy(); web = null; }
        super.onDestroy();
    }
}
