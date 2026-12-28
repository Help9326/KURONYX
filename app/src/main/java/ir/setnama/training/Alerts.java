package ir.setnama.training;
import android.app.*;
import android.content.*;
import android.os.*;
import java.util.*;
import org.json.*;
public class Alerts extends BroadcastReceiver {
 static PendingIntent alarm(Context c,int i){return PendingIntent.getBroadcast(c,i,new Intent(c,Alerts.class).putExtra("day",i),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);}
 static void schedule(Context c){
  AlarmManager am=c.getSystemService(AlarmManager.class);
  for(int i=0;i<7;i++)am.cancel(alarm(c,i));
  try{
   JSONObject data=new JSONObject(c.getSharedPreferences("private",0).getString("data",""));
   if(!data.getJSONObject("prefs").optBoolean("notify"))return;
   JSONObject plan=data.getJSONArray("plans").getJSONObject(data.getInt("active"));
   for(int i=0;i<7;i++){
    String time=plan.getJSONArray("times").getString(i);
    if(time.isEmpty()||plan.getJSONArray("week").getJSONArray(i).length()==0)continue;
    Calendar cal=Calendar.getInstance();
    cal.add(Calendar.DATE,(i-cal.get(Calendar.DAY_OF_WEEK)+7)%7);
    cal.set(Calendar.HOUR_OF_DAY,Integer.parseInt(time.substring(0,2)));cal.set(Calendar.MINUTE,Integer.parseInt(time.substring(3)));cal.set(Calendar.SECOND,0);cal.set(Calendar.MILLISECOND,0);
    if(cal.getTimeInMillis()<=System.currentTimeMillis())cal.add(Calendar.DATE,7);
    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,cal.getTimeInMillis(),alarm(c,i));
   }
  }catch(Exception ignored){}
 }
 static void send(Context c,boolean timer,long end){
  NotificationManager n=c.getSystemService(NotificationManager.class);
  String id=timer?"clock":"training";
  n.createNotificationChannel(new NotificationChannel(id,timer?"تایمر":"یادآوری تمرین",timer?2:3));
  Notification.Builder b=new Notification.Builder(c,id).setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle(timer?"تایمر KURONYX":"وقت تمرین است").setContentText(timer?"بازگشت به تمرین":"برنامهٔ امروز را ببین").setContentIntent(PendingIntent.getActivity(c,0,new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE)).setAutoCancel(true);
  if(timer)b.setUsesChronometer(true).setChronometerCountDown(true).setWhen(end).setTimeoutAfter(Math.max(100,end-System.currentTimeMillis()));
  try{n.notify(timer?99:98,b.build());}catch(SecurityException ignored){}
 }
 public void onReceive(Context c,Intent i){if(i.hasExtra("day"))send(c,false,0);schedule(c);}
}
