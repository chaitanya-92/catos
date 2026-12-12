package com.catos.cet;
import android.app.Activity;
import android.os.Bundle;
import android.content.SharedPreferences;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.JavascriptInterface;
import android.view.View;
import android.graphics.Color;

public class MainActivity extends Activity {
 private WebView web;
 private static final String HOME="file:///android_asset/index.html";
 public final class Progress {
  private final SharedPreferences prefs=getSharedPreferences("catos_progress",MODE_PRIVATE);
  @JavascriptInterface public String read(){return prefs.getString("state","{}");}
  @JavascriptInterface public boolean save(String json){return json!=null && json.length()<8_000_000 && prefs.edit().putString("state",json).commit();}
 }
 @Override public void onCreate(Bundle state){
  super.onCreate(state);
  getWindow().setStatusBarColor(Color.rgb(247,247,240));
  getWindow().setNavigationBarColor(Color.rgb(247,247,240));
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
  web=new WebView(this);
  web.getSettings().setJavaScriptEnabled(true);
  web.getSettings().setDomStorageEnabled(true);
  web.getSettings().setAllowFileAccess(false);
  web.getSettings().setAllowContentAccess(false);
  web.getSettings().setAllowFileAccessFromFileURLs(false);
  web.getSettings().setAllowUniversalAccessFromFileURLs(false);
  web.getSettings().setBlockNetworkLoads(true);
  web.addJavascriptInterface(new Progress(),"CatosProgress");
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){return true;}
   @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
  });
  setContentView(web);web.loadUrl(HOME);
 }
 @Override public void onBackPressed(){if(web!=null)web.evaluateJavascript("window.catosBack && window.catosBack()",null);}
 @Override protected void onDestroy(){if(web!=null){web.removeJavascriptInterface("CatosProgress");web.destroy();web=null;}super.onDestroy();}
}
