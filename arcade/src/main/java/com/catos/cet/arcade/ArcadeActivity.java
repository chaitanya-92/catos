package com.catos.cet.arcade;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONTokener;

public final class ArcadeActivity extends Activity {
    private static final String SITE = "appassets.androidplatform.net";
    private static final String HOME = "https://" + SITE + "/air/index.html";
    private static final int SAVE = 1, OPEN = 2, MAX = 4000000, PART = 49152;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private WebView web;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        getWindow().setStatusBarColor(Color.WHITE);
        getWindow().setNavigationBarColor(Color.WHITE);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(250,249,246));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setTextZoom(100);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                String path = uri.getPath();
                if ("https".equals(uri.getScheme()) && uri.getPort() == -1 && path != null) {
                    if (SITE.equals(uri.getHost()) && path.matches("/air/(fonts/)?[a-zA-Z0-9_-]+[.](html|svg|js|css|ttf)")) {
                        try {
                            String mime = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" :
                                path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".ttf") ? "font/ttf" : "text/html";
                            return new WebResourceResponse(mime,path.endsWith(".ttf") ? null : "UTF-8",
                                getAssets().open(path.substring(1)));
                        } catch (IOException ignored) {}
                    }
                    if (!req.isForMainFrame() && "GET".equals(req.getMethod())
                            && "api.dictionaryapi.dev".equals(uri.getHost())
                            && path.matches("/api/v2/entries/en/[a-z'-]{1,64}")) return null;
                    if (!req.isForMainFrame() && "qslbxevjyenlvoxsykma.supabase.co".equals(uri.getHost())
                            && (path.startsWith("/auth/v1/") || path.startsWith("/rest/v1/"))) return null;
                }
                return new WebResourceResponse("text/plain","UTF-8",403,"Blocked",null,
                        new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (!r.isForMainFrame() || !HOME.equals(view.getUrl())) return true;
                if (r.hasGesture() && "catos://progress/export".equals(u.toString())) choose(SAVE);
                else if (r.hasGesture() && "catos://progress/import".equals(u.toString())) choose(OPEN);
                else if ("https".equals(u.getScheme()) && ("cetking.com".equals(u.getHost()) ||
                        "cetcell.mahacet.org".equals(u.getHost()))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW,u)); }
                    catch (android.content.ActivityNotFoundException e) { message("No browser available."); }
                }
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    private void choose(int action) {
        Intent i = new Intent(action==SAVE ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/json");
        if (action==SAVE) i.putExtra(Intent.EXTRA_TITLE,"Catos-Arcade.json");
        try { startActivityForResult(i,action); }
        catch (android.content.ActivityNotFoundException e) { message("File picker unavailable."); }
    }

    private void message(String text) {
        runOnUiThread(()->{if(web!=null) Toast.makeText(this,text,Toast.LENGTH_SHORT).show();});
    }

    @Override protected void onActivityResult(int action,int result,Intent data) {
        super.onActivityResult(action,result,data);
        Uri uri = data==null ? null : data.getData();
        if (result!=RESULT_OK || uri==null || !"content".equals(uri.getScheme()) || web==null) return;
        if (action==SAVE) {
            web.evaluateJavascript("window._catExport=backupText();window._catExport.length", n->{
                try {
                    int length = Integer.parseInt(n);
                    if (length<=0 || length>MAX) throw new IOException();
                    exportPart(uri,length,0,new StringBuilder());
                } catch (Exception e) { message("Could not prepare progress."); }
            });
        } else if (action==OPEN) {
            io.execute(()->{
                try(InputStream in=getContentResolver().openInputStream(uri);
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream()) {
                    byte[] chunk=new byte[16384];
                    int count;
                    while((count=in.read(chunk))!=-1) {
                        if(bytes.size()+count>MAX) throw new IOException();
                        bytes.write(chunk,0,count);
                    }
                    String b64=Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP);
                    runOnUiThread(()->importPart(b64,0));
                } catch (Exception e) { message("Choose a Catos JSON backup under 4 MB."); }
            });
        }
    }

    // Keep each renderer message small. The web game validates the file and asks before replacing data.
    private void importPart(String b64,int start) {
        if(web==null || !HOME.equals(web.getUrl())) return;
        int end=Math.min(start+PART,b64.length());
        String js="window._catIn"+(start==0?"=":"+=")+"'"+b64.substring(start,end)+"';void 0";
        web.evaluateJavascript(js,v->{
            if(web==null)return;
            if(end<b64.length()) importPart(b64,end);
            else web.evaluateJavascript("importProgress(new Blob([Uint8Array.from(atob(window._catIn),c=>c.charCodeAt(0))]));delete window._catIn",null);
        });
    }

    private void exportPart(Uri uri,int length,int offset,StringBuilder text) {
        if(web==null || !HOME.equals(web.getUrl()))return;
        int end=Math.min(length,offset+PART);
        web.evaluateJavascript("window._catExport.slice("+offset+","+end+")", value->{
            try {
                Object part=new JSONTokener(value).nextValue();
                if(!(part instanceof String)) throw new IOException();
                text.append((String)part);
                if(end<length){exportPart(uri,length,end,text);return;}
                if(web==null)return;
                web.evaluateJavascript("delete window._catExport",null);
                byte[] bytes=text.toString().getBytes(StandardCharsets.UTF_8);
                if(bytes.length>MAX || text.length()!=length) throw new IOException();
                io.execute(()->{
                    try (OutputStream out=getContentResolver().openOutputStream(uri,"wt")) {
                        out.write(bytes);
                    } catch(Exception e){message("Could not write the backup.");return;}
                    message("Progress exported.");
                });
            } catch(Exception e) { message("Could not export progress."); }
        });
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("window.airBack ? window.airBack() : false", value->{
            if (!"true".equals(value)) finish();
        });
    }
    @Override protected void onPause() { if(web!=null)web.onPause();super.onPause(); }
    @Override protected void onResume() { super.onResume();if(web!=null)web.onResume(); }
    @Override protected void onDestroy() {
        io.shutdown();
        if(web!=null) { web.destroy(); web=null; }
        super.onDestroy();
    }
}
