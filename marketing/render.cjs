const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const base=__dirname, out=path.join(base,'final');
const source=fs.readFileSync(path.join(base,'../app/src/main/assets/index.html'),'utf8'); fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(base,'screens'),{recursive:true});
const task=(title,time,done)=>({title,time,done});
const day=(i,prev=0)=>({tasks:[
 task('ورزش — پیاده‌روی','07:00-08:00',i<4||prev),
 task('مطالعه — زبان انگلیسی','08:30-09:30',i<3||prev),
 task('کار — پیشبرد پروژه','09:30-12:30',i<4||prev),
 task('ناهار','12:30-13:00',i<5||prev),
 task('کار — تمرکز عمیق','14:00-16:00',i<2||prev),
 task('مطالعه — کتاب','17:00-18:00',i<2||prev),
 task('برنامه‌ریزی فردا','20:00-20:30',i<1||prev),
 ],score:i<3?([8.5,9,7.5][i]):prev?8:null,note:i<3?'امروز بیشتر کارهای مهم را انجام دادم. فردا با اولویت روشن‌تر شروع می‌کنم.':''});
const week=(id,name,startDate,groupId,prev)=>({id,name,startDate,dayCount:7,groupId,days:Array.from({length:7},(_,i)=>day(i,prev))});
const db={weeks:[week('w1','هفته رشد و تمرکز','2026-12-19','personal',0),week('w2','هفته یادگیری','2026-12-12','personal',1),week('w3','برنامه پروژه‌ها','2026-12-05','work',1)],groups:[{id:'personal',name:'رشد فردی'},{id:'work',name:'پروژه‌ها'}],mode:'dark',theme:'#ff434c',accents:{dark:'#ff434c',light:'#d9213e',future:'#51e8ff'},lang:'fa',sort:'date',notify:{enabled:true,sound:'sound',dnd:false,haptic:2},trash:[]};
const icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108"><path fill="#000000" d="M24,0H84Q108,0 108,24V84Q108,108 84,108H24Q0,108 0,84V24Q0,0 24,0Z"/><path fill="#FF434C" d="M34,22H74Q86,22 86,34V74Q86,86 74,86H34Q22,86 22,74V34Q22,22 34,22Z"/><path stroke="#000000" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M37,54L49,66L71,43"/></svg>';
fs.writeFileSync(path.join(base,'icon.svg'),icon);
const designs=[
 ['01-home','هفته‌ات را هدفمند بساز','برنامه‌ها را ایجاد، دسته‌بندی و مرتب کن.','rgba(255,67,76,.23)','home'],
 ['02-day','هر روز، یک قدم جلوتر','ساعت فعالیت‌ها را مشخص کن و کارهای انجام‌شده را تیک بزن.','rgba(255,67,76,.19)','day'],
 ['03-rating','پیشرفتت را ثبت کن','به عملکرد روزانه‌ات امتیاز بده و تجربه‌هایت را بنویس.','rgba(232,129,117,.17)','rating'],
 ['04-analytics','زمانت کجا می‌رود؟','زمان برنامه‌ریزی‌شده و کارهای تیک‌خورده را جداگانه بررسی کن.','rgba(122,115,255,.18)','analytics'],
 ['05-reports','مسیر رشدت را ببین','گزارش هر هفته یا تمام هفته‌ها را خروجی بگیر.','rgba(87,180,255,.17)','report'],
 ['06-import','برنامه‌ات را یکجا وارد کن','پرامپت را کپی کن و متن برنامهٔ هوش مصنوعی را وارد کن.','rgba(255,67,76,.19)','import'],
 ['07-reminders','زمان کارها را فراموش نکن','یادآوری فعالیت‌ها را با صدا و ویبره دلخواه تنظیم کن.','rgba(255,177,99,.17)','notifications'],
 ['08-themes','سبک خودت را انتخاب کن','تم مشکی، روشن و آینده‌نگر با رنگ‌های متنوع.','rgba(74,225,255,.20)','settings']
];
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:760},deviceScaleFactor:3,isMobile:true,hasTouch:true,locale:'fa-IR',timezoneId:'Asia/Tehran'});
const page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const shim='<script>window.PlanCycleStore={load:()=>'+JSON.stringify(JSON.stringify(db))+',save:()=>true,chrome:()=>{},reminderStatus:()=>JSON.stringify({permission:true,exact:true,dnd:false,volume:5,max:7}),haptic:()=>{},copy:()=>{}};</script>';
await page.setContent(source.replace('<script>',shim+'<script>'));
await page.evaluate(()=>document.fonts.ready);
for (const [id,title,sub,glow,screen] of designs){
 await page.evaluate(s=>{
 db.mode='dark';db.theme=db.accents.dark;wid='w1';di=2;
 if(s==='home')home();
 if(s==='day')day(2);
 if(s==='rating')rating();
 if(s==='analytics'){analyticsMode='done';analytics();}
 if(s==='report')actions.report();
 if(s==='import'){importScreen(false);document.getElementById('raw').value='شنبه\n07:00-08:00 | ورزش\n08:30-09:30 | مطالعه — زبان\n09:30-12:30 | کار — پروژه\n\nیکشنبه\n07:00-08:00 | ورزش\n09:00-11:00 | مطالعه';}
 if(s==='notifications')actions.notifications();
 if(s==='settings'){db.mode='future';db.theme=db.accents.future;settings();}
 },screen);
 await page.waitForTimeout(160);
 const info=await page.evaluate(()=>({screen,heading:document.querySelector('h1')?.textContent,nav:document.querySelector('#nav')?.innerText,scroll:document.documentElement.scrollWidth,viewport:innerWidth}));
 console.log(id,JSON.stringify(info));
 if(!info.heading||info.scroll>info.viewport+2)throw Error('invalid screenshot '+id);
 await page.screenshot({path:path.join(base,'screens',id+'.png')});
}
if(errors.length)throw Error(errors.join('\n'));
const poster=await browser.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:1});
const b64=(p)=>fs.readFileSync(p).toString('base64');
for(const [id,title,sub,glow,screen] of designs){
 const img=b64(path.join(base,'screens',id+'.png'));
 const accent=screen==='settings'?'#51e8ff':'#ff434c';
 await poster.setContent(`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>
 *{box-sizing:border-box}body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#08090b;color:#f9f9fb;font-family:"Noto Sans Arabic",sans-serif;background-image:radial-gradient(ellipse 80% 50% at 50% 40%,${glow},transparent 78%),linear-gradient(130deg,#141619 0%,#08090a 55%,#101114 100%);}
 .lines{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 134px,#ffffff06 135px 136px),repeating-linear-gradient(0deg,transparent 0 134px,#ffffff05 135px 136px);mask-image:linear-gradient(#0007,transparent 58%);}
 header{position:absolute;top:51px;left:73px;right:73px;display:flex;align-items:center;justify-content:space-between;direction:ltr}.brand{display:flex;align-items:center;gap:16px;font:800 42px system-ui;letter-spacing:-1.4px}.brand svg{width:57px;height:57px}.brand i{font-style:normal;color:#ff434c}.tag{font:500 19px system-ui;letter-spacing:3px;color:#a2a4ac;border:1px solid #ffffff20;border-radius:30px;padding:10px 20px}
 h1{position:absolute;margin:0;top:122px;left:55px;right:55px;text-align:center;font-size:67px;line-height:1.7;font-weight:800;letter-spacing:-1.7px;}
 .sub{position:absolute;top:240px;left:74px;right:74px;text-align:center;color:#c8cad3;font-size:31px;line-height:1.8;margin:0;}
 .device{position:absolute;left:50%;transform:translateX(-50%);top:362px;width:748px;height:1464px;border-radius:63px;border:3px solid #888b9250;background:#101114;padding:11px;box-shadow:0 30px 75px #000b,0 0 0 2px #0c0c0e,0 0 65px ${glow};}
 .screen{width:720px;height:1440px;border-radius:49px;overflow:hidden;position:relative;background:#000;display:flex;align-items:center;justify-content:center;}
 .screen img{width:100%;height:100%;object-fit:contain;display:block;background:#000;}
 .foot{position:absolute;bottom:27px;left:73px;right:73px;display:flex;align-items:center;justify-content:space-between;direction:ltr;color:#9698a3;font:500 18px system-ui;letter-spacing:1px}.foot .num{color:${accent};font-weight:800}.foot .mini{width:55px;height:3px;background:${accent};border-radius:8px;display:inline-block;vertical-align:middle;margin-right:12px;}
 </style><div class="lines"></div><header><div class="brand">${icon}<span>Nity<i>Do</i></span></div><div class="tag">WEEKLY PLANNER</div></header><h1>${title}</h1><p class="sub">${sub}</p><div class="device"><div class="screen"><img src="data:image/png;base64,${img}"></div></div><div class="foot"><span><i class="mini"></i>Created by Arsalanity</span><span class="num">${id.slice(0,2)} / 08</span></div></html>`);
 await poster.evaluate(()=>document.fonts.ready);
 await poster.screenshot({path:path.join(out,id+'-NityDo.png')});
}
const ico=await browser.newPage({viewport:{width:512,height:512},deviceScaleFactor:1});
await ico.setContent('<style>html,body{margin:0;background:transparent}svg{width:512px;height:512px;display:block}</style>'+icon);
await ico.screenshot({path:path.join(out,'NityDo-App-Icon.png'),omitBackground:true});
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
