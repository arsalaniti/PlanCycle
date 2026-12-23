package com.plancycle.app;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import org.json.*;
import java.util.*;

public class ReminderReceiver extends BroadcastReceiver {
    static final String PREF="plancycle_native", DATA="weeks_json", ACTION="com.plancycle.app.TASK_REMINDER";
    static final int REQUEST=901;
    static JSONObject data(Context c){try{return new JSONObject(c.getSharedPreferences(PREF,0).getString(DATA,"{}"));}catch(Exception e){return new JSONObject();}}
    static JSONObject prefs(Context c){JSONObject n=data(c).optJSONObject("notify");return n==null?new JSONObject():n;}
    static class Event {long at;String title,week,key;Event(long a,String t,String w,String k){at=a;title=t;week=w;key=k;}}
    static java.util.List<Event> events(Context c){
        java.util.List<Event> result=new ArrayList<>();
        JSONObject db=data(c);JSONArray ws=db.optJSONArray("weeks");if(ws==null)return result;
        for(int j=0;j<ws.length();j++)try{
            JSONObject w=ws.getJSONObject(j);String iso=w.optString("startDate");
            if(!iso.matches("[0-9]{4}-[0-9]{2}-[0-9]{2}"))continue;
            String[] p=iso.split("-");Calendar start=Calendar.getInstance();start.clear();start.setLenient(false);
            start.set(Integer.parseInt(p[0]),Integer.parseInt(p[1])-1,Integer.parseInt(p[2]),12,0);start.getTimeInMillis();
            JSONArray days=w.getJSONArray("days");int length=Math.max(1,Math.min(7,w.optInt("dayCount",7)));
            for(int i=0;i<length;i++){
                Calendar date=(Calendar)start.clone();date.add(Calendar.DAY_OF_MONTH,i);int idx=date.get(Calendar.DAY_OF_WEEK)%7;
                JSONArray tasks=days.getJSONObject(idx).optJSONArray("tasks");if(tasks==null)continue;
                for(int t=0;t<tasks.length();t++){
                    JSONObject task=tasks.getJSONObject(t);if("instruction".equals(task.optString("kind"))||task.optBoolean("done"))continue;
                    String time=task.optString("time");StringBuilder normal=new StringBuilder();
                    for(char ch:time.toCharArray()){int n=Character.digit(ch,10);normal.append(n>=0?(char)('0'+n):ch);}
                    java.util.regex.Matcher m=java.util.regex.Pattern.compile("^\\s*(\\d{1,2}):(\\d{2})").matcher(normal);
                    if(!m.find())continue;int h=Integer.parseInt(m.group(1)),min=Integer.parseInt(m.group(2));if(h>23||min>59)continue;
                    Calendar when=(Calendar)date.clone();when.setLenient(true);when.set(Calendar.HOUR_OF_DAY,h);when.set(Calendar.MINUTE,min);when.set(Calendar.SECOND,0);when.set(Calendar.MILLISECOND,0);
                    long at=when.getTimeInMillis();String title=task.optString("title");if(title.isEmpty())continue;
                    result.add(new Event(at,title,w.optString("name"),w.optString("id")+"|"+idx+"|"+t+"|"+at));
                }
            }
        }catch(Exception e){android.util.Log.w("Nitico","Invalid reminder plan",e);}
        Collections.sort(result,(a,b)->Long.compare(a.at,b.at));return result;
    }
    static PendingIntent pending(Context c,long at){Intent i=new Intent(c,ReminderReceiver.class).setAction(ACTION).putExtra("at",at);return PendingIntent.getBroadcast(c,REQUEST,i,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
    static boolean exact(Context c){AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);return Build.VERSION.SDK_INT<31||a.canScheduleExactAlarms();}
    static boolean allowed(Context c){NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);return (Build.VERSION.SDK_INT<24||n.areNotificationsEnabled())&&(Build.VERSION.SDK_INT<33||c.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)==PackageManager.PERMISSION_GRANTED);}
    static String channel(Context c){
        JSONObject n=prefs(c);String mode=n.optString("sound","sound");NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
        boolean bypass=n.optBoolean("dnd")&&nm.isNotificationPolicyAccessGranted();
        String id="nitydo_"+mode+(bypass?"_priority":"_normal");
        if(Build.VERSION.SDK_INT>=26&&nm.getNotificationChannel(id)==null){
            NotificationChannel ch=new NotificationChannel(id,"Nitico · Task reminders",mode.equals("silent")?NotificationManager.IMPORTANCE_LOW:NotificationManager.IMPORTANCE_HIGH);
            if(mode.equals("sound"))ch.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION).build());else ch.setSound(null,null);
            ch.enableVibration(!mode.equals("silent"));if(bypass)ch.setBypassDnd(true);nm.createNotificationChannel(ch);
        }
        return id;
    }
    private static final java.util.concurrent.ExecutorService scheduler=java.util.concurrent.Executors.newSingleThreadExecutor();
    static void reschedule(Context c){Context app=c.getApplicationContext();scheduler.execute(()->{try{schedule(app);}catch(Exception e){android.util.Log.w("Nitico","Reminder schedule failed",e);}});}
    static synchronized void schedule(Context c){
        AlarmManager alarm=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent old=pending(c,0);alarm.cancel(old);
        if(!prefs(c).optBoolean("enabled")||!allowed(c))return;
        long now=System.currentTimeMillis();Event next=null;for(Event e:events(c))if(e.at>now){next=e;break;}
        if(next==null)return;PendingIntent pi=pending(c,next.at);
        try{if(exact(c))alarm.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next.at,pi);else alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next.at,pi);}
        catch(SecurityException e){alarm.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next.at,pi);}
    }
    @Override public void onReceive(Context c,Intent i){
        if(ACTION.equals(i.getAction())){
            long due=i.getLongExtra("at",0),now=System.currentTimeMillis();
            if(due>0&&now>=due&&now-due<2*60*60*1000L&&prefs(c).optBoolean("enabled")&&allowed(c)){
                NotificationManager nm=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);String channel=channel(c);
                JSONObject pref=prefs(c);boolean en="en".equals(data(c).optString("lang"));
                for(Event e:events(c))if(e.at>=due&&e.at<=now){
                    Intent open=new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
                    PendingIntent click=PendingIntent.getActivity(c,0,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
                    Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,channel):new Notification.Builder(c);
                    b.setSmallIcon(android.R.drawable.ic_dialog_info).setContentTitle(e.title).setContentText(e.week+" · "+(en?"Time to start":"وقت شروع تسک")).setAutoCancel(true).setContentIntent(click);
                    if(Build.VERSION.SDK_INT<26){String sound=pref.optString("sound","sound");if(sound.equals("sound"))b.setDefaults(Notification.DEFAULT_SOUND|Notification.DEFAULT_VIBRATE);else if(sound.equals("vibrate"))b.setDefaults(Notification.DEFAULT_VIBRATE);}
                    nm.notify(e.key.hashCode(),b.build());
                }
            }
        }
        schedule(c);
    }
}
