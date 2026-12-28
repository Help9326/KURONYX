package ir.setnama.training;
import android.app.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONObject;
public class Main extends Activity {
 static ExerciseFiles files;
 WebView w;
 String pending;
 void toast(String msg){runOnUiThread(()->Toast.makeText(this,msg,Toast.LENGTH_SHORT).show());}
 void js(String s){w.evaluateJavascript(s,null);}
 protected void onCreate(Bundle b){
  super.onCreate(b);
  if(files==null)try{
   files=new ExerciseFiles(new File(getFilesDir(),"exercise-media"),getAssets().open("files.txt"));
  }catch(IOException ex){throw new IllegalStateException(ex);}
  w=new WebView(this);
  w.setBackgroundColor(0xffffffff);
  android.widget.FrameLayout frame=new android.widget.FrameLayout(this);frame.addView(w);frame.setOnApplyWindowInsetsListener((v,i)->{
   v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
   return i.consumeSystemWindowInsets();
  });
  getWindow().getDecorView().setSystemUiVisibility(0x2010);
  getWindow().setStatusBarColor(0xffffffff);
  getWindow().setNavigationBarColor(0xffffffff);
  WebSettings s=w.getSettings();
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setJavaScriptEnabled(true);
  s.setMediaPlaybackRequiresUserGesture(false);s.setBlockNetworkLoads(false);
  w.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
    android.net.Uri uri=request.getUrl();
    if("file".equals(uri.getScheme()))return null;
    if("https".equals(uri.getScheme())&&"offline.invalid".equals(uri.getHost())){
     ExerciseFiles.Entry e=files.index.get(uri.getLastPathSegment());
     if(e!=null&&files.ready.contains(e.id)){
      try{
       String mime="image/"+e.path.substring(e.path.lastIndexOf('.')+1);
       return new WebResourceResponse(mime,null,200,"OK",java.util.Collections.singletonMap("Cache-Control","no-store"),new FileInputStream(e.file));
      }catch(IOException ex){files.ready.remove(e.id);}
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",null,new ByteArrayInputStream(new byte[0]));
   }
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
  });
  w.addJavascriptInterface(new Bridge(),"Device");
  setContentView(frame);
  if(Build.VERSION.SDK_INT>=33)getOnBackInvokedDispatcher().registerOnBackInvokedCallback(0,()->js("back()"));
  w.loadUrl("file:///android_asset/index.html");
 }
 public void onBackPressed(){js("back()");}
 SharedPreferences updatePrefs(){
  try{return getSharedPreferences("updates-"+getPackageManager().getPackageInfo(getPackageName(),0).versionName,0);}
  catch(android.content.pm.PackageManager.NameNotFoundException e){throw new IllegalStateException(e);}
 }
 final Updates updates=new Updates();
 protected void onResume(){super.onResume();updates.check(this,false);if(w!=null){w.onResume();js("window.tick && tick()");}}
 protected void onPause(){w.onPause();super.onPause();}
 public class Bridge{
  @JavascriptInterface public String newVersion(){SharedPreferences prefs=updatePrefs();
   String v=prefs.getString("available","");
   return prefs.getLong("later"+v,0)>System.currentTimeMillis()?"":v;
  }
  @JavascriptInterface public void deferVersion(){updatePrefs().edit().putLong("later"+newVersion(),System.currentTimeMillis()+86400000L).apply();}
  @JavascriptInterface public void checkVersion(){runOnUiThread(()->updates.check(Main.this,true));}
  @JavascriptInterface public void openSite(){runOnUiThread(()->{
   try{startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse(Updates.SITE)));}
   catch(ActivityNotFoundException e){toast("مرورگر پیدا نشد");}
  });}
  @JavascriptInterface public String mediaBase(){return BuildConfig.MEDIA_URL;}
  @JavascriptInterface public String localMedia(){
   synchronized(files.ready){return String.join(",",files.ready);}
  }
  @JavascriptInterface public String transferMedia(String ids,boolean delete){return files.launch(ids,delete);}
  @JavascriptInterface public void stopMedia(){files.stop=true;}
  @JavascriptInterface public String mediaProgress(){
   return (files.busy?"1":"0")+","+files.completed.get()+","+files.total+","+files.problem;
  }
  @JavascriptInterface public void watch(String id){if(id.matches("[A-Za-z0-9_-]{11}"))runOnUiThread(()->{try{startActivity(new Intent(Intent.ACTION_VIEW,android.net.Uri.parse("https://www.youtube.com/watch?v="+id)));}catch(Exception e){toast("مرورگر یا یوتیوب نصب نیست");}});}
  @JavascriptInterface public void feedback(boolean sound,boolean vibration){runOnUiThread(()->{
   if(sound){android.media.ToneGenerator t=new android.media.ToneGenerator(3,60);t.startTone(24,160);w.postDelayed(t::release,300);}
   if(vibration)getSystemService(Vibrator.class).vibrate(VibrationEffect.createOneShot(120,-1));
  });}
  @JavascriptInterface public void refresh(){Alerts.schedule(Main.this);}
  @JavascriptInterface public void permission(){runOnUiThread(()->{if(Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},7);});}
  @JavascriptInterface public void notification(long end){if(end>System.currentTimeMillis())Alerts.send(Main.this,true,end);else getSystemService(NotificationManager.class).cancel(99);}
  @JavascriptInterface public String load(){return getSharedPreferences("private",0).getString("data","");}
  @JavascriptInterface public boolean save(String data){return getSharedPreferences("private",0).edit().putString("data",data).commit();}
  @JavascriptInterface public void awake(boolean yes){runOnUiThread(()->w.setKeepScreenOn(yes));}
  @JavascriptInterface public void exit(){runOnUiThread(()->moveTaskToBack(true));}
  @JavascriptInterface public void copy(String data){runOnUiThread(()->{((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("KURONYX",data));toast("کپی شد");});}
  @JavascriptInterface public void beep(){runOnUiThread(()->{w.performHapticFeedback(0);w.playSoundEffect(0);});}
  @JavascriptInterface public void pick(){runOnUiThread(()->startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1));}
  @JavascriptInterface public void write(String data,String name){runOnUiThread(()->{pending=data;startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,name+".json"),2);});}
 }
 protected void onActivityResult(int code,int result,Intent data){
  super.onActivityResult(code,result,data);
  if(result!=RESULT_OK||data==null||data.getData()==null)return;
  new Thread(()->{
   try{
    if(code==1){
     try(InputStream in=getContentResolver().openInputStream(data.getData());ByteArrayOutputStream buf=new ByteArrayOutputStream()){
      byte[] bytes=new byte[8192];int n;
      while((n=in.read(bytes))!=-1){if(buf.size()+n>10000000){toast("فایل بزرگ‌تر از ۱۰ مگابایت است");return;}buf.write(bytes,0,n);}
      String text=buf.toString("UTF-8");
      runOnUiThread(()->js("receive("+JSONObject.quote(text)+")"));
     }
    }else if(code==2&&pending!=null){
     try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){out.write(pending.getBytes(StandardCharsets.UTF_8));}
     pending=null;toast("فایل ذخیره شد");
    }
   }catch(Exception e){toast("خواندن یا ذخیرهٔ فایل ممکن نشد");}
  }).start();
 }
}
