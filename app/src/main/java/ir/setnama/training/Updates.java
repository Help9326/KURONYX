package ir.setnama.training;

import android.content.SharedPreferences;
import java.io.*;
import java.net.*;
import java.util.regex.*;

final class Updates {
    static final String SITE = "https://help9326.github.io/KURONYX/";
    static final Pattern RELEASE = Pattern.compile(
        "href=\"https://github[.]com/Help9326/KURONYX/releases/download/v([0-9]{1,6}(?:[.][0-9]{1,6}){1,2})/KURONYX-\\1-release[.]apk\"",
        Pattern.CASE_INSENSITIVE);

    static String latest(String html, String current) throws IOException {
        Matcher m = RELEASE.matcher(html);
        if (!m.find()) throw new IOException("Missing release");
        String[] a = m.group(1).split("[.]"), b = current.split("[.]");
        for (int i=0; i<3; i++) {
            int diff = (i<a.length ? Integer.parseInt(a[i]) : 0)
                     - (i<b.length ? Integer.parseInt(b[i]) : 0);
            if (diff != 0) return diff>0 ? m.group(1) : "";
        }
        return "";
    }

    private static String fetch(String current) throws IOException {
        HttpURLConnection c = (HttpURLConnection)new URL(SITE).openConnection();
        c.setConnectTimeout(5000);
        c.setReadTimeout(6000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        try {
            if (c.getResponseCode()!=200) throw new IOException();
            try (Reader in = new InputStreamReader(c.getInputStream(),"UTF-8")) {
                StringBuilder body = new StringBuilder();
                char[] buf = new char[2048];
                int n;
                while (body.length()<65536 && (n=in.read(buf))!=-1) body.append(buf,0,n);
                return latest(body.toString(), current);
            }
        } finally { c.disconnect(); }
    }

    private boolean busy;
    private long retry;
    void check(Main activity, boolean manual) {
        SharedPreferences prefs = activity.updatePrefs();
        long now = System.currentTimeMillis();
        long age = now - prefs.getLong("checked",0);
        if (busy) {
            if (manual) activity.toast("در حال بررسی نسخه…");
            return;
        }
        if (!manual && (now<retry || (age>=0 && age<86400000L))) return;
        busy = true;
        retry = now+900000L;
        new Thread(() -> {
            String result;
            try {
                String current = activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).versionName;
                result = fetch(current);
                prefs.edit().putLong("checked",now).putString("available",result).apply();
            } catch (Exception e) { result = "error"; }
            String version = result;
            activity.runOnUiThread(() -> {
                busy=false;
                if (!activity.isDestroyed() && !activity.isFinishing())
                    activity.js("window.updateResult && updateResult('"+version+"',"+manual+")");
            });
        }).start();
    }
}
