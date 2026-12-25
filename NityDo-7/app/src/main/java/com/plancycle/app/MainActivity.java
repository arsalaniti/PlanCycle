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
    private android.widget.FrameLayout safeContent;
    private boolean firstLaunchPermissionChecked=false;
    private android.net.Uri pendingUri; private boolean ready=false; private String authPurpose="";
    private static final String FIRST_PERMISSION="first_notification_permission_v41";
    private static final String PAGE = "file:///android_asset/index.html";
    private static final String PREF = "plancycle_native";
    private static final String DATA = "weeks_json";

    public final class PlanStore {
        private final SharedPreferences preferences = getSharedPreferences(PREF, MODE_PRIVATE);
        @JavascriptInterface public String reminderStatus(){
            try{android.app.NotificationManager n=(android.app.NotificationManager)getSystemService(NOTIFICATION_SERVICE);
            android.media.AudioManager a=(android.media.AudioManager)getSystemService(AUDIO_SERVICE);
            return new org.json.JSONObject().put("permission",ReminderReceiver.allowed(MainActivity.this)).put("exact",ReminderReceiver.exact(MainActivity.this)).put("dnd",n.isNotificationPolicyAccessGranted()).put("volume",a.getStreamVolume(android.media.AudioManager.STREAM_NOTIFICATION)).put("max",a.getStreamMaxVolume(android.media.AudioManager.STREAM_NOTIFICATION)).toString();}catch(Exception e){return "{}";}
        }
        @JavascriptInterface public void requestNotify(){runOnUiThread(()->{
            if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},93);
            else if(android.os.Build.VERSION.SDK_INT>=26)openSystem(new android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));
            else openSystem(new android.content.Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,android.net.Uri.parse("package:"+getPackageName())));
        });}
        @JavascriptInterface public void testNotification(){runOnUiThread(()->{
            if(!ReminderReceiver.allowed(MainActivity.this))return;
            android.app.NotificationManager manager=(android.app.NotificationManager)getSystemService(NOTIFICATION_SERVICE);
            String channel=ReminderReceiver.channel(MainActivity.this);
            android.app.Notification.Builder builder=android.os.Build.VERSION.SDK_INT>=26?new android.app.Notification.Builder(MainActivity.this,channel):new android.app.Notification.Builder(MainActivity.this);
            boolean en="en".equals(ReminderReceiver.data(MainActivity.this).optString("lang"));
            builder.setColor(ReminderReceiver.accent(MainActivity.this)).setSmallIcon(R.drawable.ic_notification).setContentTitle("NityDo").setContentText(en?"Your task reminders are ready.":"یادآوری تسک‌ها آماده است.").setAutoCancel(true);
            if(android.os.Build.VERSION.SDK_INT<26){String mode=ReminderReceiver.prefs(MainActivity.this).optString("sound","sound");if(mode.equals("sound"))builder.setDefaults(android.app.Notification.DEFAULT_SOUND|android.app.Notification.DEFAULT_VIBRATE);else if(mode.equals("vibrate"))builder.setDefaults(android.app.Notification.DEFAULT_VIBRATE);}
            try{manager.notify(41701,builder.build());}catch(SecurityException ignored){}
        });}
        @JavascriptInterface public void requestExact(){runOnUiThread(()->{if(android.os.Build.VERSION.SDK_INT>=31&&!ReminderReceiver.exact(MainActivity.this))openSystem(new android.content.Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,android.net.Uri.parse("package:"+getPackageName())));});}
        @JavascriptInterface public void requestDnd(){runOnUiThread(()->openSystem(new android.content.Intent(android.provider.Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS)));}
        @JavascriptInterface public void channelSettings(){runOnUiThread(()->{
            if(android.os.Build.VERSION.SDK_INT>=26)openSystem(new android.content.Intent(android.provider.Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()).putExtra(android.provider.Settings.EXTRA_CHANNEL_ID,ReminderReceiver.channel(MainActivity.this)));
            else openSystem(new android.content.Intent(android.provider.Settings.ACTION_SOUND_SETTINGS));
        });}
        @JavascriptInterface public void setVolume(int value){runOnUiThread(()->{try{android.media.AudioManager a=(android.media.AudioManager)getSystemService(AUDIO_SERVICE);a.setStreamVolume(android.media.AudioManager.STREAM_NOTIFICATION,Math.max(0,Math.min(value,a.getStreamMaxVolume(android.media.AudioManager.STREAM_NOTIFICATION))),0);}catch(Exception e){android.widget.Toast.makeText(MainActivity.this,"Volume is managed by Android",0).show();}});}
        @JavascriptInterface public void haptic(int level){if(level<=0)return;runOnUiThread(()->{try{android.os.Vibrator v=(android.os.Vibrator)getSystemService(VIBRATOR_SERVICE);if(v==null||!v.hasVibrator())return;int duration=level==1?25:level==2?45:70;if(android.os.Build.VERSION.SDK_INT>=26)v.vibrate(android.os.VibrationEffect.createOneShot(duration,v.hasAmplitudeControl()?(level==1?55:level==2?135:240):android.os.VibrationEffect.DEFAULT_AMPLITUDE));else v.vibrate(duration);}catch(Exception ignored){}});}
        @JavascriptInterface public void chrome(boolean light){
            runOnUiThread(()->{
                getWindow().setStatusBarColor(light?Color.WHITE:Color.BLACK);
                getWindow().setNavigationBarColor(light?Color.WHITE:Color.BLACK);
                int flags=light?android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR:0;
                if(light&&android.os.Build.VERSION.SDK_INT>=26)flags|=android.view.View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                getWindow().getDecorView().setSystemUiVisibility(flags);
                if(web!=null)web.setBackgroundColor(light?Color.WHITE:Color.BLACK);
                if(safeContent!=null)safeContent.setBackgroundColor(light?Color.WHITE:Color.BLACK);
            });
        }
        @JavascriptInterface public void openSocial(int platform){
            final String[] urls={"https://t.me/Arsalanity","https://www.instagram.com/Arsalanity/","https://www.youtube.com/@Arsalanity"};
            if(platform<0||platform>=urls.length)return;
            runOnUiThread(()->{
                try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(urls[platform])));}
                catch(android.content.ActivityNotFoundException e){android.widget.Toast.makeText(MainActivity.this,"امکان باز کردن لینک وجود ندارد",0).show();}
            });
        }
        @JavascriptInterface public void copy(String text){runOnUiThread(()->{((android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("NityDo",text));android.widget.Toast.makeText(MainActivity.this,"کپی شد",0).show();});}
        @JavascriptInterface public void shareText(String text){
            runOnUiThread(()->{try{
                android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_SEND);
                i.setType("text/plain");i.putExtra(android.content.Intent.EXTRA_TEXT,text);
                startActivity(android.content.Intent.createChooser(i,"NityDo"));
            }catch(Exception e){android.widget.Toast.makeText(MainActivity.this,"Share unavailable",0).show();}});
        }
        @JavascriptInterface public void authenticate(String purpose){runOnUiThread(()->{
            if(!purpose.equals("enable")&&!purpose.equals("disable")&&!purpose.equals("unlock"))return;
            android.app.KeyguardManager km=(android.app.KeyguardManager)getSystemService(KEYGUARD_SERVICE);
            if(!km.isDeviceSecure()){web.evaluateJavascript("authResult("+org.json.JSONObject.quote(purpose)+",false)",null);android.widget.Toast.makeText(MainActivity.this,"Set a device PIN or password first",1).show();return;}
            authPurpose=purpose;
            if(purpose.equals("unlock"))web.setVisibility(android.view.View.INVISIBLE);
            android.content.Intent i=km.createConfirmDeviceCredentialIntent("NityDo","Confirm device security");
            if(i!=null)startActivityForResult(i,75);
        });}
        @JavascriptInterface public void shareNity(String name,String raw){runOnUiThread(()->{
            try {String safe=name.replaceAll("[^\\p{L}\\p{N}._ -]","_");if(!safe.endsWith(".nity"))safe+=".nity";
                java.io.File dir=new java.io.File(getCacheDir(),"shared");dir.mkdirs();
                java.io.File f=new java.io.File(dir,safe);
                try(java.io.OutputStream o=new java.io.FileOutputStream(f)){o.write(raw.getBytes(java.nio.charset.StandardCharsets.UTF_8));}
                android.net.Uri u=new android.net.Uri.Builder().scheme("content").authority(getPackageName()+".share").appendPath(safe).build();
                android.content.Intent send=new android.content.Intent(android.content.Intent.ACTION_SEND).setType("application/vnd.nitydo.nity").putExtra(android.content.Intent.EXTRA_STREAM,u).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                send.setClipData(android.content.ClipData.newRawUri("NityDo",u));startActivity(android.content.Intent.createChooser(send,"NityDo"));
            }catch(Exception e){android.widget.Toast.makeText(MainActivity.this,"Share failed",0).show();}
        });}
        @JavascriptInterface public void exportFile(String name,String text){
            runOnUiThread(()->beginExport(name,text));
        }
        @JavascriptInterface public void importFile(){runOnUiThread(()->{android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(android.content.Intent.CATEGORY_OPENABLE);startActivityForResult(i,72);});}
        @JavascriptInterface public void migrationBackup(){String old=preferences.getString(DATA,"");if(!old.isEmpty())preferences.edit().putString("nitydo_recovery_snapshot",old).commit();}
        @JavascriptInterface public String recoverySnapshot(){return preferences.getString("nitydo_recovery_snapshot","");}
        @JavascriptInterface public String load() { return preferences.getString(DATA, ""); }
        @JavascriptInterface public boolean save(String json) {
            if (json == null || json.length() > 5_000_000) return false;
            try {
                org.json.JSONObject object = new org.json.JSONObject(json);
                if (object.optJSONArray("plans") == null) return false;
                boolean ok=preferences.edit().putString(DATA,json).commit();if(ok)try{NityWidget.refresh(MainActivity.this);ReminderReceiver.reschedule(MainActivity.this);}catch(Exception e){android.util.Log.w("NityDo","Reminder scheduling",e);}return ok;
            } catch (Exception ex) { return false; }
        }
    }

    private void openSystem(android.content.Intent i){try{startActivity(i);}catch(Exception e){android.widget.Toast.makeText(this,"Setting unavailable",0).show();}}
    @Override protected void onResume(){super.onResume();try{ReminderReceiver.reschedule(this);}catch(Exception ignored){}if(web!=null)web.evaluateJavascript("if(typeof nativeRefresh==='function')nativeRefresh();if(typeof refreshNotificationSettings==='function')refreshNotificationSettings()",null);}
    @Override public void onRequestPermissionsResult(int req,String[] permissions,int[] grants){super.onRequestPermissionsResult(req,permissions,grants);if(req==93||req==94){if(grants.length>0&&grants[0]==android.content.pm.PackageManager.PERMISSION_GRANTED&&web!=null)web.evaluateJavascript("if(typeof notificationPermissionGranted==='function')notificationPermissionGranted()",null);try{ReminderReceiver.reschedule(this);}catch(Exception ignored){}if(web!=null)web.evaluateJavascript("if(typeof refreshNotificationSettings==='function')refreshNotificationSettings()",null);}}
    private String exportName="";
    private boolean exportBusy=false;
    private java.io.File exportCache(){return new java.io.File(getCacheDir(),"pending-report.txt");}
    private void resultMessage(boolean ok,String name){
        android.widget.Toast.makeText(this,ok?"ذخیره شد":"خطا در ذخیره فایل",0).show();
        if(web!=null)web.evaluateJavascript("exportResult("+ok+","+org.json.JSONObject.quote(name)+")",null);
    }
    private void beginExport(String name,String text){
        if(name==null||text==null)return;
        if(exportBusy){android.widget.Toast.makeText(this,"یک خروجی در حال ذخیره است",0).show();return;}
        exportBusy=true;
        try{
            exportName=name;
            try(java.io.OutputStream out=new java.io.FileOutputStream(exportCache())){out.write(text.getBytes(java.nio.charset.StandardCharsets.UTF_8));}
            android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_CREATE_DOCUMENT);
            i.setType(name.endsWith(".png")?"image/png":name.endsWith(".pdf")?"application/pdf":name.endsWith(".docx")?"application/vnd.openxmlformats-officedocument.wordprocessingml.document":name.endsWith(".csv")?"text/csv":name.endsWith(".xlsx")?"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":name.endsWith(".nity")?"application/vnd.nitydo.nity":name.endsWith(".ics")?"text/calendar":name.endsWith(".json")?"application/json":"text/plain");
            i.addCategory(android.content.Intent.CATEGORY_OPENABLE);
            i.putExtra(android.content.Intent.EXTRA_TITLE,name);
            startActivityForResult(i,71);
        }catch(Exception e){exportBusy=false;resultMessage(false,name);}
    }
    @Override protected void onSaveInstanceState(Bundle out){super.onSaveInstanceState(out);out.putString("exportName",exportName);out.putBoolean("exportBusy",exportBusy);}
    private static String readText(java.io.InputStream in,int max) throws Exception{
        try(java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){out.write(buf,0,n);if(out.size()>max)throw new java.io.IOException("File too large");}
            return out.toString("UTF-8");
        }
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent data){
        super.onActivityResult(request,result,data);
        if(request==75){boolean ok=result==RESULT_OK;
            if(authPurpose.equals("unlock")){if(!ok){finish();return;}web.setVisibility(android.view.View.VISIBLE);}
            if(web!=null)web.evaluateJavascript("authResult("+org.json.JSONObject.quote(authPurpose)+","+ok+")",null);return;
        }
        if(result!=RESULT_OK||data==null||data.getData()==null){if(request==71){exportBusy=false;exportCache().delete();}return;}
        final android.net.Uri uri=data.getData();
        if(request==71){
            final String name=exportName;
            new Thread(()->{
                boolean ok=false;
                try(java.io.InputStream cache=new java.io.FileInputStream(exportCache());java.io.OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new java.io.IOException("Cannot open file");
                    String content=readText(cache,30_000_000);
                    if(name.endsWith(".png")||name.endsWith(".pdf"))writeReportWithData(name,content,out);
                    else if(name.endsWith(".docx"))writeDocx(content,out);
                    else if(name.endsWith(".xlsx"))writeXlsx(content,out);
                    else out.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    out.flush();ok=true;
                }catch(Exception e){android.util.Log.e("NityDo","Export failed",e);}
                finally{exportCache().delete();}
                final boolean success=ok;
                runOnUiThread(()->{exportBusy=false;resultMessage(success,name);});
            }).start();
        }else if(request==72){readIncoming(uri);}
    }
    private void readIncoming(android.net.Uri uri){
        if(uri==null)return;
        new Thread(()->{
            try(java.io.InputStream input=getContentResolver().openInputStream(uri)){
                if(input==null)throw new java.io.IOException("Cannot open file");
                java.io.BufferedInputStream in=new java.io.BufferedInputStream(input);in.mark(4);int a=in.read(),b=in.read();in.reset();String raw;
                if(a==80&&b==75)raw=readZip(in);
                else if(a==37&&b==80||a==137&&b==80){byte[] bytes=readBytes(in,30_000_000);raw=readReportData(bytes);if(raw==null)throw new java.io.IOException("No structured NityDo report data");}
                else raw=readText(in,20_000_000);
                final String value=raw;runOnUiThread(()->{if(web!=null)web.evaluateJavascript("receiveBackup("+org.json.JSONObject.quote(value)+")",null);});
            }catch(Exception e){runOnUiThread(()->android.widget.Toast.makeText(this,"Invalid file / فایل نامعتبر",1).show());}
        }).start();
    }
    private static byte[] readBytes(java.io.InputStream in,int limit) throws Exception{
        java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream();byte[] b=new byte[8192];int n;
        while((n=in.read(b))!=-1){out.write(b,0,n);if(out.size()>limit)throw new java.io.IOException("File too large");}return out.toByteArray();
    }
    private static String readZip(java.io.InputStream in) throws Exception{
        String document=null,sheet=null,shared=null;try(java.util.zip.ZipInputStream z=new java.util.zip.ZipInputStream(in)){
            java.util.zip.ZipEntry en;int count=0,total=0;
            while((en=z.getNextEntry())!=null&&++count<=500){String n=en.getName();byte[] bytes=readBytes(z,20_000_000);total+=bytes.length;if(total>35_000_000)throw new java.io.IOException("Archive too large");
                String value=new String(bytes,java.nio.charset.StandardCharsets.UTF_8);
                if(n.equals("word/document.xml"))document=value;else if(n.equals("xl/worksheets/sheet1.xml"))sheet=value;else if(n.equals("xl/sharedStrings.xml"))shared=value;
            }
        }
        if(document!=null){org.xmlpull.v1.XmlPullParser parser=android.util.Xml.newPullParser();parser.setFeature(org.xmlpull.v1.XmlPullParser.FEATURE_PROCESS_NAMESPACES,true);parser.setInput(new java.io.StringReader(document));StringBuilder text=new StringBuilder();for(int type=parser.getEventType();type!=org.xmlpull.v1.XmlPullParser.END_DOCUMENT;type=parser.next()){String n=parser.getName();if(type==org.xmlpull.v1.XmlPullParser.START_TAG&&"t".equals(n))text.append(parser.nextText());else if(type==org.xmlpull.v1.XmlPullParser.END_TAG&&"p".equals(n))text.append("\n");}return text.toString().trim();}
        if(sheet!=null){java.util.ArrayList<String> ss=new java.util.ArrayList<>();if(shared!=null){org.xmlpull.v1.XmlPullParser p=android.util.Xml.newPullParser();p.setInput(new java.io.StringReader(shared));for(int type=p.getEventType();type!=org.xmlpull.v1.XmlPullParser.END_DOCUMENT;type=p.next())if(type==org.xmlpull.v1.XmlPullParser.START_TAG&&"t".equals(p.getName()))ss.add(p.nextText());}
            org.xmlpull.v1.XmlPullParser p=android.util.Xml.newPullParser();p.setInput(new java.io.StringReader(sheet));org.json.JSONArray rows=new org.json.JSONArray();org.json.JSONArray cells=new org.json.JSONArray();boolean marker=false;String ct="";
            for(int type=p.getEventType();type!=org.xmlpull.v1.XmlPullParser.END_DOCUMENT;type=p.next()){
                String n=p.getName();if(type==org.xmlpull.v1.XmlPullParser.START_TAG&&"c".equals(n))ct=p.getAttributeValue(null,"t");
                if(type==org.xmlpull.v1.XmlPullParser.START_TAG&&("t".equals(n)||"v".equals(n))){String v=p.nextText();if("s".equals(ct)){try{v=ss.get(Integer.parseInt(v));}catch(Exception ignored){}}if(marker)return v;marker=v.equals("NITY_JSON");cells.put(v);}
                if(type==org.xmlpull.v1.XmlPullParser.END_TAG&&"row".equals(n)){rows.put(cells);cells=new org.json.JSONArray();}}
            return new org.json.JSONObject().put("nityTable",rows).toString();
        }
        throw new java.io.IOException("Unsupported archive");
    }
    private static void writeDocx(String content,java.io.OutputStream out)throws Exception{
        java.util.zip.ZipOutputStream z=new java.util.zip.ZipOutputStream(out);
        entry(z,"[Content_Types].xml","<Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/><Default Extension='xml' ContentType='application/xml'/><Override PartName='/word/document.xml' ContentType='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml'/></Types>");
        entry(z,"_rels/.rels","<Relationships xmlns='http://schemas.openxmlformats.org/package/2006/relationships'><Relationship Id='rId1' Type='http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument' Target='word/document.xml'/></Relationships>");
        StringBuilder doc=new StringBuilder("<w:document xmlns:w='http://schemas.openxmlformats.org/wordprocessingml/2006/main'><w:body>");
        for(String line:content.split("\n",-1))doc.append("<w:p><w:r><w:t xml:space='preserve'>").append(xml(line)).append("</w:t></w:r></w:p>");
        doc.append("</w:body></w:document>");entry(z,"word/document.xml",doc.toString());z.finish();
    }
    private static void writeReportWithData(String name,String content,java.io.OutputStream out)throws Exception{
        int at=content.lastIndexOf("\nNITY_DATA_JSON:");String visible=at>=0?content.substring(0,at):content;String data=at>=0?content.substring(at+16):"";
        if(name.endsWith(".pdf")){writePdf(visible,out);if(!data.isEmpty())out.write(("\n%NITY_DATA:"+android.util.Base64.encodeToString(data.getBytes(java.nio.charset.StandardCharsets.UTF_8),android.util.Base64.NO_WRAP)+"\n").getBytes(java.nio.charset.StandardCharsets.US_ASCII));}
        else{java.io.ByteArrayOutputStream b=new java.io.ByteArrayOutputStream();writePng(visible,b);byte[] png=b.toByteArray();if(data.isEmpty()){out.write(png);return;}out.write(png,0,png.length-12);byte[] payload=("NITY_DATA\0"+android.util.Base64.encodeToString(data.getBytes(java.nio.charset.StandardCharsets.UTF_8),android.util.Base64.NO_WRAP)).getBytes(java.nio.charset.StandardCharsets.US_ASCII);java.io.DataOutputStream d=new java.io.DataOutputStream(out);byte[] type={'t','E','X','t'};d.writeInt(payload.length);d.write(type);d.write(payload);java.util.zip.CRC32 crc=new java.util.zip.CRC32();crc.update(type);crc.update(payload);d.writeInt((int)crc.getValue());d.write(png,png.length-12,12);}
    }
    private static String readReportData(byte[] bytes)throws Exception{
        String raw=new String(bytes,java.nio.charset.StandardCharsets.ISO_8859_1);int at=raw.lastIndexOf("%NITY_DATA:");String encoded=null;
        if(at>=0)encoded=raw.substring(at+11).trim();else if(bytes.length>8&&(bytes[0]&255)==137){java.nio.ByteBuffer buffer=java.nio.ByteBuffer.wrap(bytes);int pos=8;while(pos+12<=bytes.length){int length=buffer.getInt(pos);if(length<0||length>bytes.length-pos-12)break;String type=new String(bytes,pos+4,4,java.nio.charset.StandardCharsets.US_ASCII);if(type.equals("tEXt")){String value=new String(bytes,pos+8,length,java.nio.charset.StandardCharsets.US_ASCII);if(value.startsWith("NITY_DATA\0")){encoded=value.substring(10);break;}}pos+=length+12;}}
        return encoded==null?null:new String(android.util.Base64.decode(encoded,android.util.Base64.DEFAULT),java.nio.charset.StandardCharsets.UTF_8);
    }
    @Override protected void onNewIntent(android.content.Intent i){super.onNewIntent(i);setIntent(i);acceptIntent(i);}
    private void acceptIntent(android.content.Intent i){if(i==null)return;android.net.Uri uri=i.getData();if(uri==null&&android.content.Intent.ACTION_SEND.equals(i.getAction()))uri=i.getParcelableExtra(android.content.Intent.EXTRA_STREAM);if(uri!=null){if(ready)readIncoming(uri);else pendingUri=uri;}}
    private static void writePng(String content,java.io.OutputStream out) throws Exception{
        final int width=900,margin=28;
        android.text.TextPaint paint=new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setColor(Color.BLACK);paint.setTextSize(24);
        android.text.StaticLayout layout=android.text.StaticLayout.Builder.obtain(content,0,content.length(),paint,width-2*margin)
            .setTextDirection(android.text.TextDirectionHeuristics.FIRSTSTRONG_RTL)
            .setLineSpacing(5,1f).build();
        int height=layout.getHeight()+2*margin;
        if(height>12000)throw new java.io.IOException("Image too tall; export PDF instead");
        android.graphics.Bitmap bitmap=android.graphics.Bitmap.createBitmap(width,height,android.graphics.Bitmap.Config.ARGB_8888);
        try{android.graphics.Canvas canvas=new android.graphics.Canvas(bitmap);canvas.drawColor(Color.WHITE);
            canvas.translate(margin,margin);layout.draw(canvas);
            if(!bitmap.compress(android.graphics.Bitmap.CompressFormat.PNG,100,out))throw new java.io.IOException("Image encoding failed");
        }finally{bitmap.recycle();}
    }
    private static void writePdf(String content,java.io.OutputStream out) throws Exception{
        final int width=595,height=842,margin=36;
        android.text.TextPaint paint=new android.text.TextPaint(android.graphics.Paint.ANTI_ALIAS_FLAG);
        paint.setTextSize(13);paint.setColor(Color.BLACK);paint.setTypeface(android.graphics.Typeface.create("sans-serif",0));
        android.graphics.pdf.PdfDocument doc=new android.graphics.pdf.PdfDocument();
        try{
            int number=1,y=margin;
            android.graphics.pdf.PdfDocument.Page page=doc.startPage(new android.graphics.pdf.PdfDocument.PageInfo.Builder(width,height,number).create());
            for(String line:content.split("\n",-1)){
                android.text.StaticLayout layout=android.text.StaticLayout.Builder.obtain(line,0,line.length(),paint,width-2*margin)
                    .setAlignment(android.text.Layout.Alignment.ALIGN_NORMAL).setTextDirection(android.text.TextDirectionHeuristics.FIRSTSTRONG_RTL)
                    .setLineSpacing(4,1f).setIncludePad(false).build();
                int next=0;
                while(next<layout.getLineCount()){
                    int top=layout.getLineTop(next);
                    int last=next;
                    while(last<layout.getLineCount()&&y+layout.getLineTop(last+1)-top<=height-margin)last++;
                    if(last==next){doc.finishPage(page);page=doc.startPage(new android.graphics.pdf.PdfDocument.PageInfo.Builder(width,height,++number).create());y=margin;continue;}
                    int block=layout.getLineTop(last)-top;
                    android.graphics.Canvas canvas=page.getCanvas();canvas.save();canvas.clipRect(margin,y,width-margin,y+block);canvas.translate(margin,y-top);layout.draw(canvas);canvas.restore();
                    y+=block;next=last;
                    if(next<layout.getLineCount()){doc.finishPage(page);page=doc.startPage(new android.graphics.pdf.PdfDocument.PageInfo.Builder(width,height,++number).create());y=margin;}
                }
                y+=4;
            }
            doc.finishPage(page);doc.writeTo(out);
        }finally{doc.close();}
    }
    private static String xml(String value){
        StringBuilder b=new StringBuilder();
        for(int i=0;i<value.length();i++){char c=value.charAt(i);if(c=='&')b.append("&amp;");else if(c=='<')b.append("&lt;");else if(c=='>')b.append("&gt;");else if(c=='"' )b.append("&quot;");else if(c>=32||c==9||c==10||c==13)b.append(c);}
        return b.toString();
    }
    private static void entry(java.util.zip.ZipOutputStream zip,String name,String content) throws Exception{
        zip.putNextEntry(new java.util.zip.ZipEntry(name));zip.write(content.getBytes(java.nio.charset.StandardCharsets.UTF_8));zip.closeEntry();
    }
    private static void writeXlsx(String content,java.io.OutputStream out) throws Exception{
        org.json.JSONArray rows=new org.json.JSONArray(content);
        String header="<?xml version='1.0' encoding='UTF-8' standalone='yes'?>";
        String ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
        String rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
        String pkg="http://schemas.openxmlformats.org/package/2006/relationships";
        StringBuilder sheet=new StringBuilder(header+"<worksheet xmlns='"+ns+"'><sheetViews><sheetView rightToLeft='1' workbookViewId='0'/></sheetViews><cols><col min='1' max='3' width='22' customWidth='1'/><col min='4' max='4' width='65' customWidth='1'/><col min='5' max='9' width='15' customWidth='1'/><col min='10' max='10' width='50' customWidth='1'/></cols><sheetData>");
        for(int row=0;row<rows.length();row++){
            org.json.JSONArray cells=rows.getJSONArray(row);sheet.append("<row r='").append(row+1).append("'>");
            for(int col=0;col<cells.length();col++){
                Object cell=cells.get(col);String ref=String.valueOf((char)('A'+col))+(row+1);
                if(cell instanceof Number)sheet.append("<c r='").append(ref).append("'><v>").append(cell).append("</v></c>");
                else sheet.append("<c r='").append(ref).append("' t='inlineStr'><is><t xml:space='preserve'>").append(xml(String.valueOf(cell))).append("</t></is></c>");
            }
            sheet.append("</row>");
        }
        sheet.append("</sheetData></worksheet>");
        java.util.zip.ZipOutputStream zip=new java.util.zip.ZipOutputStream(out);
        entry(zip,"[Content_Types].xml",header+"<Types xmlns='http://schemas.openxmlformats.org/package/2006/content-types'><Default Extension='rels' ContentType='application/vnd.openxmlformats-package.relationships+xml'/><Default Extension='xml' ContentType='application/xml'/><Override PartName='/xl/workbook.xml' ContentType='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml'/><Override PartName='/xl/worksheets/sheet1.xml' ContentType='application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml'/></Types>");
        entry(zip,"_rels/.rels",header+"<Relationships xmlns='"+pkg+"'><Relationship Id='rId1' Type='"+rel+"/officeDocument' Target='xl/workbook.xml'/></Relationships>");
        entry(zip,"xl/workbook.xml",header+"<workbook xmlns='"+ns+"' xmlns:r='"+rel+"'><sheets><sheet name='NityDo' sheetId='1' r:id='rId1'/></sheets></workbook>");
        entry(zip,"xl/_rels/workbook.xml.rels",header+"<Relationships xmlns='"+pkg+"'><Relationship Id='rId1' Type='"+rel+"/worksheet' Target='worksheets/sheet1.xml'/></Relationships>");
        entry(zip,"xl/worksheets/sheet1.xml",sheet.toString());zip.finish();
    }
    @Override public void onCreate(Bundle bundle) {
        super.onCreate(bundle);acceptIntent(getIntent());
        if(bundle!=null){exportName=bundle.getString("exportName","");exportBusy=bundle.getBoolean("exportBusy",false);}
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
            @Override public void onPageFinished(WebView v,String url){
                super.onPageFinished(v,url);if(PAGE.equals(url)){ready=true;if(pendingUri!=null){readIncoming(pendingUri);pendingUri=null;}}
                if(!PAGE.equals(url)||firstLaunchPermissionChecked||isFinishing())return;
                firstLaunchPermissionChecked=true;
                SharedPreferences p=getSharedPreferences(PREF,MODE_PRIVATE);
                if(p.getBoolean(FIRST_PERMISSION,false))return;
                boolean fresh=p.getString(DATA,"").isEmpty();
                p.edit().putBoolean(FIRST_PERMISSION,true).apply();
                if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},94);
                }else if(fresh&&ReminderReceiver.allowed(MainActivity.this)){
                    v.evaluateJavascript("if(typeof notificationPermissionGranted==='function')notificationPermissionGranted()",null);
                }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return true; }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) { return true; }
        });
        // Android 15+ enforces edge-to-edge for modern targets. Keep the original
        // planner viewport inside system bars, display cutouts and the keyboard.
        if(android.os.Build.VERSION.SDK_INT>=35){
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
            safeContent=new android.widget.FrameLayout(this);
            safeContent.setBackgroundColor(Color.BLACK);
            safeContent.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
            safeContent.setOnApplyWindowInsetsListener((view,insets)->{
                android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());
                android.graphics.Insets ime=insets.getInsets(android.view.WindowInsets.Type.ime());
                view.setPadding(bars.left,bars.top,bars.right,Math.max(bars.bottom,ime.bottom));
                return android.view.WindowInsets.CONSUMED;
            });
            setContentView(safeContent);
            safeContent.requestApplyInsets();
        }else setContentView(web);
        web.loadUrl(PAGE);
    }
    @Override public void onBackPressed() { if (web != null) web.evaluateJavascript("window.back()", v->{if("false".equals(v))finish();}); }
    @Override protected void onDestroy() { if (web != null) { web.removeJavascriptInterface("PlanCycleStore"); web.destroy(); web = null; } super.onDestroy(); }
}
