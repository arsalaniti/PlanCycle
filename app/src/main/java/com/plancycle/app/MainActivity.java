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
        @JavascriptInterface public void copy(String text){runOnUiThread(()->{((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("NityDo",text));android.widget.Toast.makeText(MainActivity.this,"کپی شد",0).show();});}
        @JavascriptInterface public void exportFile(String name,String text){runOnUiThread(()->{exportText=text;android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_CREATE_DOCUMENT);i.setType(name.endsWith(".json")?"application/json":"text/plain");i.addCategory(android.content.Intent.CATEGORY_OPENABLE);i.putExtra(android.content.Intent.EXTRA_TITLE,name);startActivityForResult(i,71);});}
        @JavascriptInterface public void importFile(){runOnUiThread(()->{android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(android.content.Intent.CATEGORY_OPENABLE);startActivityForResult(i,72);});}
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

    private String exportText="";
    @JavascriptInterface public void unused() {}
    @Override protected void onActivityResult(int request,int result,android.content.Intent data){
        super.onActivityResult(request,result,data);
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        try {
            if(request==71){try(java.io.OutputStream out=getContentResolver().openOutputStream(data.getData())){out.write(exportText.getBytes(java.nio.charset.StandardCharsets.UTF_8));} android.widget.Toast.makeText(this,"ذخیره شد",0).show();}
            if(request==72){try(java.io.InputStream in=getContentResolver().openInputStream(data.getData());java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){byte[] buf=new byte[8192];int n;while((n=in.read(buf))!=-1){out.write(buf,0,n);if(out.size()>5000000)throw new Exception();}web.evaluateJavascript("receiveBackup("+org.json.JSONObject.quote(out.toString("UTF-8"))+")",null);}}
        }catch(Exception e){android.widget.Toast.makeText(this,"خطا در فایل",1).show();}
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
