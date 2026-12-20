package com.plancycle.app;

import android.app.Activity;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceRequest;

public class MainActivity extends Activity {
    private WebView web;
    private static final String PAGE = "file:///android_asset/index.html";
    private static final String PREF = "plancycle_native";
    private static final String DATA = "weeks_json";

    public final class PlanStore {
        private final SharedPreferences preferences = getSharedPreferences(PREF, MODE_PRIVATE);
        @JavascriptInterface public String load() { return preferences.getString(DATA, ""); }
        @JavascriptInterface public boolean save(String json) {
            if (json == null || json.length() > 5_000_000) return false;
            try {
                org.json.JSONObject object = new org.json.JSONObject(json);
                if (object.optJSONArray("weeks") == null) return false;
                return preferences.edit().putString(DATA, json).commit();
            } catch (Exception ex) { return false; }
        }
    }

    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);
        getWindow().setStatusBarColor(Color.BLACK);
        getWindow().setNavigationBarColor(Color.BLACK);
        web = new WebView(this);
        web.setBackgroundColor(Color.BLACK);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true); // migrate older localStorage data if available
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setAllowFileAccessFromFileURLs(false);
        web.getSettings().setAllowUniversalAccessFromFileURLs(false);
        web.getSettings().setBlockNetworkLoads(true);
        web.addJavascriptInterface(new PlanStore(), "PlanCycleStore");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) { return true; }
        });
        setContentView(web);
        web.loadUrl(PAGE);
    }
    @Override public void onBackPressed() { if (web != null) web.evaluateJavascript("window.back()", null); }
    @Override protected void onDestroy() { if (web != null) { web.removeJavascriptInterface("PlanCycleStore"); web.destroy(); web = null; } super.onDestroy(); }
}
