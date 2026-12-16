package com.catos.cet;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;

public final class AirActivity extends Activity {
 private static final String LOCAL="appassets.androidplatform.net";
 private WebView web;
 @Override public void onCreate(Bundle bundle){
  super.onCreate(bundle);
  getWindow().setStatusBarColor(Color.WHITE);
  getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
  web=new WebView(this);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    Uri u=request.getUrl();
    if("https".equals(u.getScheme()) && u.getPort()==-1){
     if(!request.isForMainFrame() && "GET".equals(request.getMethod()) &&
        "api.dictionaryapi.dev".equals(u.getHost()) && u.getPath()!=null &&
        u.getPath().matches("/api/v2/entries/en/[a-z'-]{1,64}")) return null;
     if("qslbxevjyenlvoxsykma.supabase.co".equals(u.getHost()) && !request.isForMainFrame() &&
        (u.getPath().startsWith("/auth/v1/") || u.getPath().startsWith("/rest/v1/"))) return null;
     if(LOCAL.equals(u.getHost())){
      String p=u.getPath();
      if(p!=null && p.matches("/air/(fonts/)?[a-zA-Z0-9_-]+[.](html|svg|js|css|ttf)")){
       String type=p.endsWith(".html")?"text/html":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".css")?"text/css":p.endsWith(".ttf")?"font/ttf":"text/javascript";
       try {return new WebResourceResponse(type,p.endsWith(".ttf")?null:"UTF-8",getAssets().open(p.substring(1)));}
       catch(IOException ignored){}
      }
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",null,new ByteArrayInputStream(new byte[0]));
   }
   private boolean openExternal(Uri uri){
    if("https".equals(uri.getScheme()) && ("cetking.com".equals(uri.getHost()) || "cetcell.mahacet.org".equals(uri.getHost()))){
     try {startActivity(new Intent(Intent.ACTION_VIEW,uri));} catch(android.content.ActivityNotFoundException ignored){}
    }
    return true;
   }
   @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){return openExternal(request.getUrl());}
   @Override public boolean shouldOverrideUrlLoading(WebView view,String url){return openExternal(Uri.parse(url));}
  });
  setContentView(web);
  web.loadUrl("https://"+LOCAL+"/air/index.html");
 }
 @Override public void onBackPressed(){
  web.evaluateJavascript("window.airBack ? window.airBack() : false",value->{if(!"true".equals(value))finish();});
 }
 @Override protected void onDestroy(){if(web!=null){web.destroy();web=null;}super.onDestroy();}
}
