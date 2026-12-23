package com.adikr.ludowars;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.graphics.Color;
import android.view.View;
import android.view.KeyEvent;

public class MainActivity extends Activity {
    private WebView webView;
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(23,63,128));
        getWindow().setNavigationBarColor(Color.rgb(23,63,128));
        webView = new WebView(this);
        webView.setBackgroundColor(Color.WHITE);
        webView.setOverScrollMode(View.OVER_SCROLL_NEVER);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(true);
        webView.setWebViewClient(new WebViewClient());
        webView.setWebChromeClient(new WebChromeClient());
        setContentView(webView);
        webView.getSettings().setAllowFileAccess(true);
        webView.loadUrl("file:///android_asset/www/index.html");
    }
    @Override public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && webView != null) {
            webView.evaluateJavascript(
              "if(document.getElementById('sm')&&document.getElementById('sm').classList.contains('on'))document.getElementById('sx').click();else if(document.getElementById('help')&&document.getElementById('help').classList.contains('on'))document.getElementById('helpclose').click();else if(document.getElementById('modal')&&document.getElementById('modal').classList.contains('on'))document.getElementById('hm').click();else if(document.getElementById('pm')&&document.getElementById('pm').classList.contains('on'))document.getElementById('phome').click();else if(!document.getElementById('app').classList.contains('hide'))document.getElementById('pb').click();else if(document.getElementById('home').classList.contains('hide'))document.getElementById('nb').click()",
              null);
            return true;
        }
        return super.onKeyDown(keyCode,event);
    }
    @Override protected void onDestroy() {
        if (webView != null) { webView.destroy(); webView = null; }
        super.onDestroy();
    }
}
