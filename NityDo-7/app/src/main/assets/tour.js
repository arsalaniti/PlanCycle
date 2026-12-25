'use strict';
// Versioned, local-only learning environment. Each scene is an actual app view.
const tourButton=(a,arg)=>'[data-act="'+a+'"]'+(arg===undefined?'':'[data-arg="'+arg+'"]');
const tourMain=(a,arg)=>'#app '+tourButton(a,arg);
const tourSheet=(a,arg)=>'#overlay '+tourButton(a,arg);
const tourNav=n=>'#nav '+tourButton('root',n);
const tourText=s=>{let i=s.indexOf('|');return i<0?s:L(s.slice(0,i),s.slice(i+1))};
const T=(selector,title,description,action=false)=>({selector,title,description,action});
const F=(id,title,description)=>T('#'+id,title,description);
const P=(a,title,description,arg,action=false)=>T(tourMain(a,arg),title,description,action);
const M=(a,title,description,arg,action=false)=>T(tourSheet(a,arg),title,description,action);
const fieldsTask=()=>[
 F('title','عنوان وظیفه|Task title','نام واضح کار را بنویس؛ این تنها فیلد اجباری است. برای تمرین یک عنوان وارد کن.|Enter a clear task name; this is the only required field. Type a practice title.'),
 F('start','زمان شروع|Start time','با انتخاب ساعت، زمان شروع برنامه و اعلان مشخص می‌شود. بدون ساعت هم می‌توانی کار ثبت کنی.|Select a start time for scheduling and reminders; untimed tasks are allowed.'),
 F('end','زمان پایان|End time','پایان را انتخاب کن تا مدت برنامه‌ریزی‌شده حساب شود. پایان کمتر از شروع یعنی عبور از نیمه‌شب.|Select an end time to calculate duration; an earlier end means overnight.'),
 F('kind','نوع وظیفه|Task type','چک‌لیست پیش‌فرض و قابل تیک است؛ ساده برای یک کار، دستورالعمل برای مراحل شماره‌دار.|Checklist is the default; Simple is one task; Instructions number the steps.'),
 F('detail','توضیحات|Description','جزئیات آزاد مانند آدرس، دستور تمرین یا نکته‌ها را وارد کن.|Add free-form notes, addresses or instructions.'),
 F('steps','زیرتسک‌ها|Subtasks','هر مرحله را در یک خط بنویس. تکمیل همه مراحل، وظیفه را کامل می‌کند.|Write one step per line. Completing all steps completes the task.'),
 T('#app details > summary','گزینه‌های بیشتر|More options','این بخش را باز کن تا تنظیمات دقیق‌تر وظیفه دیده شوند.|Expand this section to reveal fine-grained task settings.'),
 F('category','دسته‌بندی|Category','نام فعالیت مشترک مانند کار یا مطالعه؛ تحلیل زمان بر اساس آن گروه‌بندی می‌شود.|Use a shared activity name like Work or Study for time analysis.'),
 F('tags','تگ‌ها|Tags','چند برچسب مستقل با ویرگول؛ یک وظیفه می‌تواند چند تگ داشته باشد.|Comma-separated labels; one task can have several tags.'),
 F('priority','اولویت|Priority','عادی، کم، مهم یا فوری؛ مرتب‌سازی و بازچینی از آن استفاده می‌کنند.|Normal, low, high or urgent; used by sorting and rescheduling.'),
 F('repeat','تکرار|Recurrence','روزانه، هفتگی، ماهانه یا روزهای کاری؛ بدون تکرار فقط یک نمونه می‌سازد.|Daily, weekly, monthly or weekdays; None creates one occurrence.'),
 F('repeatUntilbtn','پایان تکرار|Recurrence end','اختیاری است. با انتخاب تاریخ پایان، نمونه‌های بعد از آن ساخته نمی‌شوند.|Optional; no occurrences are created after this date.'),
 F('depends','وابستگی|Dependency','انتخاب یک وظیفه پیش‌نیاز برای حفظ ترتیب کارها.|Choose a prerequisite task to preserve task order.'),
 F('fixed','زمان ثابت|Fixed time','بازچینی هوشمند زمان این وظیفه را جابه‌جا نمی‌کند.|Smart rescheduling leaves this task’s time unchanged.'),
 F('actual','مدت واقعی|Actual minutes','دقیقه‌هایی که واقعاً صرف کرده‌ای را بنویس. با مدت برنامه فرق دارد.|Enter the minutes actually spent; distinct from planned duration.'),
 F('remind','یادآوری|Reminder','برای کار زمان‌دار اعلان فعال می‌کند؛ مجوز اندروید هم لازم است.|Enables an alert for a timed task; Android permission is also needed.'),
 F('lead','دقیقه قبل|Lead time','مثلاً ۱۰ یعنی اعلان ده دقیقه پیش از شروع.|For example, 10 alerts ten minutes before the start.'),
 T('#app details details > summary','ثبت ورزشی|Workout metrics','جزئیات تمرین را باز کن؛ چهار فیلد اختیاری‌اند.|Expand workout metrics; all four fields are optional.'),
 F('sets','ست|Sets','تعداد مجموعه‌های تمرین.|Number of exercise sets.'),
 F('reps','تکرار ورزشی|Repetitions','تعداد تکرار حرکت، نه تکرار زمان‌بندی وظیفه.|Exercise repetitions, not scheduling recurrence.'),
 F('distance','مسافت|Distance','مسافت تمرین بر حسب متر.|Exercise distance in meters.'),
 F('intensity','شدت|Intensity','از صفر تا ده، شدت تمرین را ثبت کن.|Log exercise intensity from zero to ten.'),
 F('dest','محل ثبت|Destination','صندوق ورودی برای کار بدون تاریخ، برنامه روز انتخابی برای کار زمان‌دار یا یک برنامه موجود.|Inbox for undated tasks, selected date for scheduled work, or an existing plan.'),
 F('taskDatebtn','تاریخ وظیفه|Task date','تقویم شمسی در فارسی و میلادی در انگلیسی. تاریخ واقعی انجام کار را انتخاب کن.|Persian or Gregorian calendar depending on language; choose the intended date.'),
 F('taskGroup','گروه وظیفه|Task group','وظیفه را در گروه پروژه، ورزش یا زندگی دسته‌بندی کن.|Organize the task in a project, sport or personal group.')
];
function tourTaskReference(){return fieldsTask().map(s=>card('<b>'+e(tourText(s.title))+'</b><p>'+e(tourText(s.description))+'</p>')).join('')+card('<b>'+L('دامنه تغییر تکرار','Recurrence edit scope')+'</b><p>'+L('در ویرایش سری، فقط این نمونه، این نمونه و آینده یا کل مجموعه قابل انتخاب است.','When editing a series, choose this occurrence, this and future, or entire series.')+'</p>') }
function tourSeed(){
 const d=C.today(),g='tour-group',p='tour-plan',task='tour-task',cycle='tour-cycle';
 db.groups=[{id:g,name:L('کار و زندگی','Work & life'),parentId:''},{id:'tour-child',name:L('تمرین','Practice'),parentId:g}];
 db.tags={[L('تمرکز','Focus')]:'#10b981'};
 const tag=L('تمرکز','Focus'),cat=L('یادگیری','Learning');
 db.plans=[C.plan({id:p,name:L('برنامه نمونه','Sample plan'),groupId:g,start:C.add(d,-1),length:7,days:[
  {tasks:[{id:'tour-late',title:L('کار باقی‌مانده','Remaining task'),start:'10:00',end:'11:00'}]},
  {tasks:[{id:task,title:L('مطالعه و تمرین','Study & practice'),start:'08:00',end:'09:00',category:cat,tags:[tag],detail:L('نمونه توضیحات وظیفه','Sample task notes'),steps:[{title:L('مرور درس','Read')},{title:L('تمرین','Practice')}],actual:25},{id:'tour-done',title:L('پیاده‌روی','Walk'),start:'08:30',end:'09:00',done:true,category:L('ورزش','Exercise')},{id:'tour-next',title:L('کار بعدی','Next task'),start:'23:59',end:'00:10'}]},
  {tasks:[{id:'tour-tomorrow',title:L('مطالعه فردا','Tomorrow study'),start:'09:00',end:'10:00'}]}]
 }),C.plan({id:'tour-future',name:L('برنامه آینده','Upcoming plan'),start:C.add(d,10),length:3}),C.plan({id:'tour-archive',name:L('برنامه بایگانی','Archived plan'),start:C.add(d,-20),length:3,archived:true})];
 db.inbox=[C.task({id:'tour-inbox',title:L('خرید کتاب','Buy a book')})];
 db.cycles=[{id:cycle,name:L('شیفت نمونه','Sample rotation'),anchor:d,groupId:g,phases:[C.phase({title:L('صبح','Morning'),days:1,start:'08:00',end:'16:00',icon:'sun'}),C.phase({title:L('شب','Night'),days:1,start:'20:00',end:'08:00',icon:'moon'}),C.phase({title:L('استراحت','Rest'),days:2,skip:true,icon:'coffee'})],overrides:{},generated:[]}];
 db.reviews[d]={score:7.5,note:L('روز خوبی بود.','A good day.')};db.trash=[{plan:C.plan({name:L('برنامه حذف‌شده','Deleted plan'),start:d,length:1}),at:Date.now()}];db.taskTrash=[{task:C.task({title:L('وظیفه حذف‌شده','Deleted task')}),at:Date.now(),date:d}];db.templates=[C.plan({name:L('قالب شخصی','Personal template'),start:d,length:1})];
 db.settings.advanced=true;db.settings.lock=false;
}
function tourCatalog(){
 const d=C.today(),p='tour-plan',t='tour-task',g='tour-group',c='tour-cycle';
 const home=()=>{homeOffset=0;root('home')},plans=()=>{planFilter='active';root('plans')},analysis=()=>{analysisTab='summary';analysisDays=7;root('analysis')},settings=()=>root('settings');
 const view=(name,base='home',params={})=>()=>{root(base);open(name,params)};
 const plan=()=>{plans();A.openPlan(p)},day=()=>{plan();A.openDay(p+'|1')},modal=(base,act,arg)=>()=>{base();A[act](arg||'')};
 const taskForm=()=>{home();A.quick();$('title').value=L('وظیفه تمرینی','Practice task');$('steps').value=L('مرحله اول\nمرحله دوم','First step\nSecond step');document.querySelectorAll('#app details').forEach(x=>x.open=true)};
 const taskMenu=modal(home,'taskMenu',t),planMenu=modal(plan,'planMenu',p),menuOpen=()=>{settings();A.menu()};
 const scene=(id,title,enter,steps)=>({id,title,enter,steps});
 return [
 {id:'home',title:'خانه|Home',scenes:[
  scene('home-overview','آشنایی با صفحه خانه|Home overview',home,[
   T('#header','نیتی‌دو و نوار بالا|NityDo header','نام برنامه در بالا ثابت است؛ منو از همینجا باز می‌شود. آموزش با اطلاعات نمونه است و داده‌های واقعی تو دست‌نخورده می‌مانند.|The app name stays at the top; open the menu here. Training uses demo data and never edits real data.'),
   T('#app .date','تاریخ امروز|Today’s date','روز هفته و تاریخ بالای صفحه را ببین. در فارسی تاریخ شمسی و زیر آن تاریخ میلادی نمایش داده می‌شود.|The weekday and date appear here. Persian shows Solar Hijri above the Gregorian date.'),
   P('homeOffset','فردا|Tomorrow','روی فردا بزن تا وظایف و شیفت فردا نمایش داده شوند.|Tap Tomorrow to view tomorrow’s tasks and shift.',1,true),
   P('shiftCalendar','شیفت فردا|Tomorrow’s shift','نام، نوع و ساعت شیفت فردا نمایش داده می‌شود؛ کل کارت میانبر تقویم شیفت است.|Tomorrow’s shift name, type and hours are shown; the whole card opens its calendar.'),
   P('homeOffset','امروز|Today','روی امروز بزن تا به برنامه امروز برگردی.|Tap Today to return to today.',0,true),
   P('shiftCalendar','شیفت امروز|Today’s shift','روی کارت شیفت بزن تا تقویم ماهانه همان چرخه و تاریخ باز شود.|Tap the shift card to open the calendar for this rotation and date.',undefined,true)]),
  scene('home-shift','میانبر تقویم شیفت|Shift shortcut',()=>{root('home');A.shiftCalendar(c+'|'+d)},[
   T('#app .cal','تقویم شیفت|Shift calendar','همه روزهای ماه، نوع شیفت و رنگ آن را ببین. بعداً در بخش شیفت‌ها ساخت و تغییر الگو را تمرین می‌کنیم.|See each day’s shift and color. Later you will practice creating and editing rotations.')]),
  scene('home-tasks','وظایف و پیشرفت|Tasks and progress',home,[
   T('#app .daily-progress','پیشرفت روز|Daily progress','درصد از نسبت تعداد وظایف تکمیل‌شده به کل وظایف، نه تعداد ساعت به دست می‌آید.|Percentage is completed task count divided by total, not hours.'),
   T('#app .next-task','وظیفه بعدی|Next task','نزدیک‌ترین کار انجام‌نشده با ساعت پیش رو، فقط برای امروز، اینجا ظاهر می‌شود.|The next unfinished upcoming timed task appears here for today only.'),
   T('#app .section','فهرست وظایف|Task list','همه کارهای روز انتخابی، حتی از برنامه‌های مختلف، در این فهرست جمع می‌شوند.|All tasks for the selected day, across different plans, appear here.'),
   F('filter','جست‌وجو و فیلتر|Search and filter','با عنوان، دسته، تگ یا نام برنامه جست‌وجو کن. برای دیدن همه، متن را پاک کن.|Filter by title, category, tag or plan; clear the field to see all.'),
   F('sort','مرتب‌سازی|Sort','ترتیب نمایش را با زمان، نام، اولویت یا برنامه تغییر بده.|Sort by time, name, priority or plan.'),
   T('[data-select-id="tour-task"] .title','عنوان و اطلاعات وظیفه|Task information','عنوان، ساعت در کنار آن، نام برنامه، دسته و تگ‌های کار را از این کارت بخوان.|Read the title, adjacent time, plan, category and tags.'),
   T('[data-task-details="tour-task"] summary','جزئیات و مراحل|Details and steps','فلش جزئیات، توضیحات و چک‌لیست را باز یا بسته می‌کند.|The disclosure opens or closes notes and checklist.'),
   T('[data-step="tour-task|0"]','تیک زیرتسک|Check a subtask','این مرحله را تیک بزن؛ کارت هنگام تیک جمع نمی‌شود.|Check this step; the card stays expanded.',true),
   T('[data-toggle="tour-task"]','تکمیل وظیفه|Complete a task','روی مربع وظیفه بزن تا تکمیل آن ثبت شود.|Tap the task checkbox to record completion.',true),
   P('taskMenu','سه نقطه وظیفه|Task actions','روی سه نقطه بزن؛ عملیات وظیفه در این منو است.|Tap the three dots to see task actions.',t,true)]),
  scene('task-menu','عملیات وظیفه|Task actions',taskMenu,[
   M('editTask','ویرایش|Edit','عنوان، ساعت، جزئیات، تکرار و بقیه اطلاعات را تغییر بده.|Change title, times, notes, recurrence and other fields.'),
   M('moveTask','انتقال|Move','تاریخ، گروه یا برنامه مقصد را انتخاب و انتقال را تأیید کن.|Choose a destination date, group or plan, then confirm.'),
   M('copyTask','تکثیر|Duplicate','یک نسخه انجام‌نشده مستقل از وظیفه می‌سازد.|Creates a separate unchecked copy.'),
   M('shareTask','اشتراک|Share','فقط همین وظیفه را در قالب قابل انتقال یا متن صادر کن.|Export this task as a transferable file or text.'),
   M('focusTask','تایمر تمرکز|Focus timer','برای ثبت مدت واقعی انجام وظیفه تایمر را شروع کن.|Start a timer to record actual time.'),
   M('taskRating','رضایت از وظیفه|Rate a task','از صفر تا ده با گام نیم، رضایت از همین کار را ثبت کن.|Rate this specific task from zero to ten in half-point steps.'),
   M('deleteTask','حذف|Delete','وظیفه بعد از تأیید به سطل بازیافت می‌رود.|After confirmation, the task moves to trash.')]),
  scene('task-create','افزودن وظیفه|Create a task',home,[P('quick','افزودن|Add','روی افزودن بزن تا فرم وظیفه جدید باز شود.|Tap Add to open the new task form.',undefined,true)]),
  scene('task-fields','فرم کامل وظیفه|Task form',taskForm,[P('helpTask','راهنمای همین فرم|Task form guide','هر وقت در فرم بودی می‌توانی توضیح فیلدها را از اینجا بخوانی.|Read help for the fields whenever you are in this form.'),...fieldsTask(),P('saveTask','ذخیره وظیفه|Save task','عنوان آزمایشی بنویس، سپس ذخیره را بزن تا یک وظیفه واقعاً در محیط تمرینی ساخته شود.|Enter a practice title, then tap Save to actually create a task in the sandbox.',undefined,true)]),
  scene('move-task','انتقال وظیفه|Move task',modal(home,'moveTask',t),[
   F('moveDatebtn','تاریخ مقصد|Destination date','تاریخ دقیق انتقال را انتخاب کن.|Choose the exact date to move the task.'),
   F('taskMoveGroup','گروه مقصد|Destination group','گروه پروژه را انتخاب کن.|Choose the destination group.'),
   F('movePlan','برنامه مقصد|Destination plan','خودکار یعنی اپلیکیشن برنامه مناسب تاریخ را می‌سازد یا استفاده می‌کند.|Automatic uses or creates a plan for the date.'),
   M('confirmMove','تأیید انتقال|Confirm move','پس از تأیید، کار در مقصد نمایش داده می‌شود.|Confirm to move the task.')
  ]),
  scene('task-rating','امتیاز وظیفه|Task rating',modal(home,'taskRating',t),[
   F('score','رضایت از کار|Task satisfaction','نوار امتیاز از صفر تا ده با گام نیم است؛ مستقل از امتیاز روز.|Half-point rating from zero to ten, separate from the day.'),
   F('noScore','بدون امتیاز|No rating','برای حذف امتیاز ثبت‌شده انتخاب کن.|Choose to leave this task unrated.'),
   M('saveTaskRating','ذخیره امتیاز|Save rating','امتیاز همین وظیفه را ذخیره کن.|Save the rating for this task.')
  ]),
  scene('date-picker','انتخاب تاریخ|Date picker',()=>{home();A.quick();A.pickDate('taskDate')},[
   T('#dateModal '+tourButton('pickerPrev'),'ماه قبل|Previous month','یک ماه به عقب برو.|Go back one month.'),
   T('#dateModal '+tourButton('pickerNext'),'ماه بعد|Next month','یک ماه به جلو برو.|Go forward one month.'),
   T('#dateModal .cal button','انتخاب روز تقویم|Calendar day','لمس یک روز تاریخ را انتخاب می‌کند.|Tap a calendar cell to choose the date.'),
   F('pickerText','ورود دستی تاریخ|Enter date','در فارسی تاریخ شمسی یا در انگلیسی تاریخ میلادی را وارد کن.|Enter Solar Hijri in Persian or Gregorian in English.'),
   T('#dateModal '+tourButton('pickerTyped'),'تأیید تاریخ|Confirm date','تاریخ تایپ‌شده را بررسی و اعمال کن.|Validate and apply the typed date.'),
   T('#dateModal '+tourButton('pickerSelect',''),'بدون تاریخ|No date','برای فیلدهای اختیاری می‌توانی تاریخ را پاک کنی.|Clear optional date fields.'),
   T('#dateModal '+tourButton('pickerClose'),'بستن|Close','بدون تغییر تاریخ، تقویم بسته می‌شود.|Closes without changing the date.'),
   T('#dateModal '+tourButton('pickerSelect',d),'امروز|Today','روی تاریخ امروز بزن تا انتخاب شود.|Tap Today to select today.',true)
  ]),
  scene('inbox-open','صندوق ورودی|Inbox',home,[P('open','صندوق ورودی|Inbox','کارهایی که هنوز تاریخ ندارند اینجا ثبت می‌شوند. صندوق ورودی را باز کن.|Capture tasks without a date here. Open Inbox.','inbox',true)]),
  scene('inbox','ثبت کار بدون تاریخ|Undated tasks',view('inbox'),[
   P('quickInbox','افزودن به صندوق|Add to inbox','فرم کامل برای وظیفه بدون تاریخ باز می‌شود. از منوی وظیفه، بعداً آن را زمان‌بندی کن.|Opens full form for an undated task. Schedule later via its menu.'),
   P('quickCapture','ثبت سریع|Quick capture','فقط عنوان لازم است؛ روی ثبت سریع بزن.|Only a title is needed. Tap Quick capture.',undefined,true)]),
  scene('capture','تمرین ثبت سریع|Quick capture practice',()=>{view('inbox')();A.quickCapture();$('captureTitle').value=L('کار بدون تاریخ','Undated practice task')},[
   F('captureTitle','نام کار|Task name','عنوان کوتاهی بنویس تا یادت نرود.|Enter a short title so you do not forget.'),
   M('captureSave','ذخیره در صندوق|Save to inbox','عنوان را وارد و ذخیره کن.|Enter a title and save.',undefined,true)]),
  scene('home-review','مرور روز و ابزارها|Daily review and tools',home,[
   P('quickCapture','میانبر ثبت سریع|Quick capture shortcut','از خانه هم مستقیم بدون تاریخ کار ثبت کن.|Capture undated tasks directly from Home.'),
   P('overdue','کارهای عقب‌افتاده|Overdue','کارهای تکمیل‌نشده امروز و روزهای قبل را ببین و هرکدام را به فردا منتقل کن.|View unfinished work and move individual tasks to tomorrow.'),
   P('reschedule','بازچینی هوشمند|Smart reschedule','در حالت پیشرفته، پیشنهاد زمان‌بندی باقی کارها را بررسی و در صورت نیاز اعمال کن؛ زمان ثابت جابه‌جا نمی‌شود.|In Advanced mode, preview a schedule for remaining work and optionally apply it; fixed times stay intact.'),
   P('open','تقویم جامع|General calendar','آیکون تقویم، ماه کامل و کارها و شیفت هر روز را باز می‌کند.|The calendar icon opens the month with dated tasks and shifts.','calendar'),
   P('review','مرور و ارزیابی روز|Daily review','روزت را ارزیابی کن؛ روی دکمه بزن.|Rate your day; tap the button.',undefined,true)]),
  scene('review','ارزیابی روز|Daily review',()=>{home();A.review()},[
   F('score','امتیاز روز|Daily score','نوار را از صفر تا ده بکش؛ گام نیم‌امتیازی و چهره متناسب. امتیاز، رضایت شخصی است.|Drag from 0 to 10 in half-point steps. The face reflects your personal satisfaction.'),
   F('noScore','بدون امتیاز|No rating','اگر نمی‌خواهی نمره بدهی این گزینه را انتخاب کن.|Select if you prefer not to rate the day.'),
   F('reviewNote','یادداشت روز|Daily note','علت امتیاز و نکته‌های روز را ثبت کن. در دفتر یادداشت‌ها قابل مشاهده است.|Record why you rated the day and key takeaways; available in Notes.'),
   P('overdue','مرور کارهای باقی‌مانده|Review remaining','فهرست کارها و انتقال به تاریخ فردا، نه هفته بعد.|Lists unfinished tasks for transfer to the next calendar day.'),
   P('saveReview','ذخیره ارزیابی|Save review','برای ثبت نمونه ارزیابی، ذخیره را بزن.|Tap Save to record a practice review.',undefined,true)]),
  scene('remaining','انتقال کارهای باقی‌مانده|Remaining tasks',modal(home,'overdue'),[M('toTomorrow','انتقال به فردا|Move to tomorrow','فقط کار انتخابی به تاریخ فردا منتقل می‌شود؛ بقیه بدون تغییر می‌مانند.|Only the selected task moves to tomorrow; others stay unchanged.')]),
  scene('home-next','رفتن به برنامه‌ها|Open Plans',home,[T(tourNav('plans'),'برنامه‌ها|Plans','حالا صفحه برنامه‌ها را باز کن تا برنامه‌های چندروزه را یاد بگیری.|Open Plans to learn multi-day planning.',true)])
 ]},
 {id:'plans',title:'برنامه‌ها|Plans',scenes:[
  scene('plans-main','آرشیو برنامه‌ها|Plan archive',plans,[
   P('newPlan','ساخت برنامه جدید|Create plan','برای دوره‌ای از یک تا سی روز برنامه بساز.|Create a plan lasting one to thirty days.'),
   P('planFilter','فعال|Active','دوره‌هایی که امروز در محدوده تاریخشان است و بایگانی نشده‌اند.|Plans spanning today that are not archived.','active'),
   P('planFilter','آینده|Upcoming','برای برنامه‌هایی که هنوز شروع نشده‌اند، روی آینده بزن.|Tap Upcoming for plans that have not started.','future',true),
   P('planFilter','آرشیو|Archive','برنامه‌های گذشته یا دستی بایگانی‌شده. روی آرشیو بزن.|Past or manually archived plans. Tap Archive.','archive',true),
   P('planFilter','همه|All','تمام برنامه‌ها را نمایش بده.|Show all plans.','all',true),
   F('filter','فیلتر برنامه|Filter plans','نام برنامه یا گروه را جست‌وجو کن.|Search by plan name or group.'),
   F('sort','ترتیب برنامه‌ها|Sort plans','بر اساس نام، گروه (برنامه) یا تاریخ مرتب کن.|Sort by name, group (Plan), or date.'),
   P('open','گروه‌ها|Groups','مدیریت گروه و زیرگروه و انتقال برنامه‌ها.|Manage groups, subgroups and assign plans.','groups'),
   P('open','ورود از متن|Import text','برنامه متنی یا خروجی هوش مصنوعی را وارد کن.|Import a written plan or AI output.','import'),
   P('importFile','ورود فایل|Import file','فایل سازگار NITY یا داده ساختاریافته را با انتخابگر دستگاه وارد کن.|Open a supported NITY file or structured data using the device file picker.'),
   T('[data-select-id="tour-plan"]','کارت برنامه|Plan card','نام، تاریخ شروع، طول، گروه و پیشرفت. برای جزئیات روی نام بزن؛ با نگه داشتن انتخاب جمعی شروع می‌شود.|Name, date, length, group and progress. Tap to open; long-press to select multiple.'),
   P('bulkPlans','مدیریت جمعی|Bulk management','چند برنامه را انتخاب، منتقل یا حذف کن.|Select, move or delete multiple plans.'),
   P('newPlan','تمرین ساخت برنامه|Create a practice plan','روی ساخت برنامه جدید بزن.|Tap Create plan.',undefined,true)]),
  scene('new-plan','فرم برنامه|Plan form',()=>{plans();A.newPlan();$('pname').value=L('برنامه تمرینی','Practice plan')},[
   F('pname','نام برنامه|Name','نامی انتخاب کن که در آرشیو پیدایش کنی.|Choose a recognizable archive name.'),
   F('pstartbtn','تاریخ شروع|Start date','تقویم را لمس کن و تاریخ را انتخاب کن.|Tap the calendar and choose the starting date.'),
   F('plen','تعداد روز|Duration','از یک تا سی روز؛ پایان از شروع و تعداد روز محاسبه می‌شود.|One to thirty days; the end is calculated from start and duration.'),
   T('#app .actions','میانبر تعداد روز|Duration shortcuts','۱، ۷، ۱۴ یا ۳۰ روز را با یک ضربه انتخاب کن.|Choose 1, 7, 14 or 30 days with one tap.'),
   F('pgroup','گروه موجود|Existing group','در صورت نیاز یک گروه موجود انتخاب کن.|Choose an existing group if desired.'),
   F('newGroup','گروه جدید|New group','همزمان با ساخت برنامه، گروه جدید هم می‌توانی بسازی.|Create a new group alongside the plan.'),
   F('pcolor','رنگ برنامه|Plan color','رنگی برای تشخیص سریع برنامه در فهرست انتخاب کن.|Choose a color for quick recognition.'),
   P('savePlan','ساخت برنامه|Create plan','نام و تاریخ معتبر را بررسی کن و ساخت را بزن.|Check the name and date, then tap Create.',undefined,true)]),
  scene('plan','داخل برنامه|Inside a plan',plan,[
   T('#app .card:first-child','مشخصات برنامه|Plan details','نام، بازه تاریخ و گروه را ببین.|See the name, date range and group.'),
   P('sharePlan','اشتراک|Share','همین برنامه را به صورت فایل یا متن خروجی بگیر.|Export this plan as file or text.'),
   P('planReport','تحلیل همین برنامه|Plan insights','گزارش فقط وظایف همین برنامه، نه همه برنامه‌ها.|Insights for this plan only.'),
   P('openImportPlan','افزودن از متن|Import into plan','وظایف متنی به روزهای همین برنامه اضافه می‌شوند.|Append tasks from text into this plan.'),
   P('planMenu','منوی برنامه|Plan actions','سه‌نقطه برای مدیریت همین برنامه؛ روی آن بزن.|Tap the three dots for plan management.',p,true)]),
  scene('plan-menu','عملیات برنامه|Plan actions',planMenu,[
   M('editPlan','ویرایش نام و تاریخ|Edit name and dates','نام، شروع، طول، گروه و رنگ را تغییر بده.|Edit name, start, duration, group and color.'),
   M('duplicatePlan','تکثیر برنامه|Duplicate','برای دوره جدید با نام و تاریخ جدید یک کپی بدون تیک ایجاد کن.|Make a fresh unchecked copy with a new name and start date.'),
   M('moveGroup','انتقال به گروه|Move to group','برنامه را به گروه موجود منتقل کن.|Move the plan to an existing group.'),
   M('sharePlan','اشتراک و خروجی|Share and export','فایل یا متن همین برنامه را صادر کن.|Export file or text for this plan.'),
   M('planReport','تحلیل برنامه|Plan insights','زمان‌ها و پیشرفت همین برنامه.|Times and progress for this plan.'),
   M('saveTemplate','ذخیره قالب|Save template','برای ساخت برنامه‌های تکراری آن را به قالب شخصی تبدیل کن.|Save it as a reusable personal template.'),
   M('archivePlan','آرشیو یا فعال‌سازی|Archive or activate','برنامه را از بخش فعال خارج یا دوباره فعال کن؛ اطلاعات پاک نمی‌شود.|Archive or reactivate without deleting data.'),
   M('deletePlan','حذف برنامه|Delete plan','با تأیید به سطل بازیافت می‌رود.|Moves to trash after confirmation.')]),
  scene('duplicate-plan','تکثیر برنامه|Duplicate plan',modal(plan,'duplicatePlan',p),[
   F('dupName','نام کپی|Copy name','نام برنامه جدید را بنویس.|Name the new copy.'),
   F('dupStartbtn','شروع کپی|Copy start','تاریخ شروع جدید را تعیین کن.|Select a new start date.'),
   M('confirmDup','تأیید تکثیر|Confirm duplicate','یک برنامه مستقل با وظایف انجام‌نشده می‌سازد.|Creates an independent plan with unchecked tasks.')
  ]),
  scene('day-open','روزهای برنامه|Plan days',plan,[P('openDay','انتخاب روز|Choose a day','هر کارت یک روز و تعداد تکمیل‌شده را دارد. روز نمونه را باز کن.|Each card shows the date and completed count. Open the sample day.',p+'|1',true)]),
  scene('day','داخل روز|Inside a day',day,[
   T('#app .daily-progress','پیشرفت روز|Day progress','پیشرفت فقط وظایف این روز از همین برنامه است.|Progress of this day within this plan.'),
   P('addTask','افزودن وظیفه|Add task','فرم وظیفه برای همین تاریخ و برنامه باز می‌شود.|Opens the task form for this specific date and plan.'),
   P('bulk','چند وظیفه|Bulk add','چند کار را یکجا از متن وارد کن؛ هر خط یک کار.|Add multiple tasks from text, one per line.'),
   P('review','ارزیابی روز|Review day','ارزیابی مستقل همین روز برنامه.|Separate review for this plan day.'),
   P('dayMenu','عملیات روز|Day actions','تگ روز، اشتراک و ارزیابی در این منو هستند.|The menu contains day tags, sharing and review.',undefined,true)]),
  scene('day-menu','منوی روز|Day menu',modal(day,'dayMenu'),[
   F('dayTags','تگ‌های روز|Day tags','با ویرگول جدا کن تا کل روز برچسب داشته باشد.|Comma-separated tags for this entire day.'),
   M('saveDayTags','ذخیره تگ|Save tags','تگ‌های روز ذخیره می‌شوند.|Saves day tags.'),
   M('shareDay','اشتراک روز|Share day','فقط برنامه این روز را صادر کن.|Share only this day.'),
   M('review','ارزیابی|Review','میانبر امتیاز و یادداشت همین روز.|Shortcut to the same day’s rating and note.')]),
  scene('bulk-text','افزودن گروهی از متن|Bulk text',()=>{day();A.bulk()},[
   F('bulkText','متن وظایف|Task text','هر خط عنوان یا 08:00-09:00 سپس عنوان باشد. زمان اختیاری است.|One title or 08:00-09:00 followed by a title per line. Time is optional.'),
   P('copyPrompt','کپی پرامپت|Copy prompt','دستور ساخت قالب صحیح را برای هوش مصنوعی کپی کن.|Copy formatting instructions for your AI.'),
   P('saveBulk','افزودن وظایف|Add tasks','همه خط‌های معتبر وارد همین روز می‌شوند.|Valid lines become tasks on this day.')]),
  scene('groups','مدیریت گروه‌ها|Manage groups',view('groups','plans'),[
   P('groupEdit','گروه جدید|New group','گروه مستقل یا زیرگروه بساز.|Create a group or subgroup.', ''),
   P('groupEdit','ویرایش گروه|Edit group','نام و گروه بالادست را تغییر بده.|Change name and parent.',g),
   P('groupDelete','حذف گروه|Delete group','گروه حذف می‌شود؛ برنامه‌ها و زیرگروه‌ها حفظ می‌شوند.|The group is removed, plans and subgroups are preserved.',g),
   P('groupAssign','افزودن برنامه‌ها|Assign plans','برنامه‌ها را تیک بزن و جمعی به گروه منتقل کن.|Select plans and move them to this group.',g),
   P('groupShare','اشتراک گروه|Share group','برنامه‌های گروه را صادر کن.|Export group plans.',g),
   P('groupView','مشاهده گروه|View group','برای دیدن زیرمجموعه‌ها و وظایف، این دکمه را بزن.|Tap to see subgroups, plans and tasks.',g,true)]),
  scene('group-view','داخل گروه|Inside a group',()=>{plans();A.groupView(g)},[
   P('groupAssign','افزودن برنامه|Assign plans','برنامه‌های موجود را به این گروه اضافه کن.|Assign existing plans.'),
   P('groupView','زیرگروه|Subgroup','با لمس نام وارد زیرگروه می‌شوی.|Tap a subgroup to enter it.','tour-child'),
   T('#app .plan-card','برنامه‌های گروه|Group plans','برنامه‌های این گروه و زیرگروه‌ها در این بخش‌اند.|Plans in this group and its descendants.'),
   T('#app .seg','فیلتر وظایف گروه|Group task filter','همه، امروز، آینده یا انجام‌شده برای محدود کردن فهرست.|All, Today, Future or Done restricts the task list.')]),
  scene('group-assign','انتقال چند برنامه به گروه|Assign multiple plans',modal(view('groups','plans'),'groupAssign',g),[
   T('#overlay [data-plan-select]','انتخاب برنامه‌ها|Select plans','برنامه‌های مورد نظر را تیک بزن.|Check the plans you want to assign.'),
   M('groupAssignSave','انتقال انتخاب‌شده‌ها|Move selected','همه موارد تیک‌خورده به گروه مقصد منتقل می‌شوند.|All checked plans move to the destination group.')
  ]),
  scene('group-form','فرم گروه|Group form',modal(view('groups','plans'),'groupEdit'),[F('groupName','نام گروه|Group name','نام روشن برای پروژه یا موضوع انتخاب کن.|Choose a clear project or topic name.'),F('parentGroup','گروه بالادست|Parent group','بدون گروه یعنی اصلی؛ انتخاب والد یعنی زیرگروه.|None means top-level; choose a parent to make a subgroup.'),M('groupSave','ذخیره گروه|Save group','گروه جدید را ثبت می‌کند.|Saves the new group.')]),
  scene('multi','انتخاب چندگانه|Multi-select',()=>{plans();selectionKind='plan';selectionIds=new Set([p]);showSelection()},[
   T('#selectionBar','انتخاب جمعی|Bulk selection','در استفاده واقعی، روی کارت برنامه یا عنوان وظیفه نیم ثانیه نگه دار؛ بعد کارت‌های دیگر را لمس کن. همه، لغو، گروه/تاریخ، تکثیر، آرشیو یا تکمیل، حذف و بیشتر در نوار انتخاب هستند.|In normal use, hold a plan or task title for half a second and tap other cards. All, Cancel, Move, Copy, Archive/Complete, Delete and More are here.'),
   P('selMore','عملیات بیشتر|More actions','خروجی و تغییر تاریخ؛ برای وظایف شامل اولویت، تکرار و صندوق ورودی هم هست.|Export and change start date; task selection also offers priority, recurrence and inbox.')]),
  scene('bulk-management','مدیریت جمعی برنامه‌ها|Bulk plan management',()=>{plans();A.bulkPlans()},[
   T('#overlay [data-plan-select]','انتخاب چند برنامه|Select multiple plans','هر برنامه‌ای را که لازم داری تیک بزن.|Check each plan to manage.'),
   F('groupTarget','گروه مقصد|Destination group','گروه مورد نظر را تعیین کن.|Choose the destination group.'),
   M('bulkMove','انتقال جمعی|Bulk move','همه موارد انتخاب‌شده را منتقل می‌کند.|Move all selected plans.'),
   M('bulkDelete','حذف جمعی|Bulk delete','پس از تأیید، برنامه‌های انتخاب‌شده به سطل بازیافت می‌روند.|After confirmation, selected plans move to trash.')
  ]),
  scene('import','ورود از متن و هوش مصنوعی|Text and AI import',()=>{selectionKind='';selectionIds.clear();plans();open('import');$('importText').value='PLAN: '+L('تمرین ورود','Import practice')+'\nSTART: '+d+'\nDAYS: 1\nDAY 1\n09:00-10:00 | '+L('مطالعه','Study')},[
   P('copyPrompt','پرامپت کامل|AI prompt','پرامپت را کپی و به هوش مصنوعی بده. سپس هدف، روزها و وظایفت را بنویس تا خروجی سازگار بگیری.|Copy the prompt to AI, then describe your goals, days and tasks to get compatible output.'),
   T('#app details summary','نمونه فرمت|Example format','نمونه را باز کن؛ روز، ساعت، تگ و زیرتسک طبق دستور وارد می‌شوند.|Expand the format example for dates, times, tags and subtasks.'),
   F('importText','متن برنامه|Plan text','خروجی AI یا متن خودت را اینجا بچسبان. این نمونه را می‌توانی تغییر بدهی.|Paste AI output or your own text. You may edit this example.'),
   P('parse','پیش‌نمایش|Preview','روی پیش‌نمایش بزن تا برنامه و خطوط نامعتبر بررسی شوند.|Tap Preview to inspect parsed tasks and invalid lines.',undefined,true)]),
  scene('receive','تأیید ورود|Confirm import',()=>{if(route.name!=='receive'){plans();open('import');$('importText').value='PLAN: Demo\nSTART: '+d+'\nDAYS: 1\nDAY 1\n09:00-10:00 | Study';A.parse()}},[
   T('#app details summary','پیش‌نمایش برنامه|Plan preview','نام، تعداد روز و وظایف تشخیص‌داده‌شده را بازبینی کن.|Review plan name, duration and recognized tasks.'),
   F('importStartbtn','جابجایی تاریخ شروع|Shift start','اختیاری؛ همه روزها را نسبت به تاریخ جدید جابه‌جا می‌کند.|Optional; shifts all days relative to a new start.'),
   P('editImport','اصلاح متن|Edit text','در صورت غلط یا خط نامعتبر به متن برگرد.|Return to text to correct mistakes or unrecognized lines.'),
   P('commitImport','تأیید ورود|Confirm import','نمونه واقعی را در محیط تمرینی وارد کن. برنامه جدید اضافه می‌شود.|Import the sample into the sandbox; adds a plan.',undefined,true)]),
  scene('plans-next','رفتن به تحلیل|Open Insights',plans,[T(tourNav('analysis'),'تحلیل|Insights','صفحه تحلیل را باز کن.|Open Insights.',true)])
 ]},
 {id:'analysis',title:'تحلیل|Insights',scenes:[
  scene('summary','خلاصه تحلیل|Overview',analysis,[
   P('analysisTab','خلاصه|Summary','صفحه ساده برای بررسی وضعیت کلی و زمان‌ها.|A simple overview of completion and time.','summary'),
   T('#app .seg:nth-of-type(2)','بازه تحلیل|Date range','۱، ۷ یا ۳۰ روز اخیر تا امروز را انتخاب کن؛ گزارش یک برنامه بازه همان برنامه را دارد.|Select the last 1, 7 or 30 days through today; a plan report uses its own dates.'),
   T('#app .grid2 .card:nth-child(1)','وظایف انجام‌شده|Completed tasks','درصد تعداد تیک‌خورده‌ها به کل کارها؛ با زمان صرف‌شده فرق دارد.|Checked tasks divided by all tasks; not time spent.'),
   T('#app .grid2 .card:nth-child(2)','زمان واقعی|Actual logged time','فقط تایمر و دقیقه‌هایی که دستی ثبت شده‌اند، نه ساعت‌های برنامه.|Only timer and manually logged minutes, not scheduled hours.'),
   T('#app .grid2 .card:nth-child(3)','رضایت شخصی|Satisfaction','میانگین امتیازهای ثبت‌شده؛ روزهای بدون امتیاز وارد میانگین نمی‌شوند.|Average of recorded ratings; unrated days are excluded.'),
   T('#app .grid2 .card:nth-child(4)','باقی‌مانده|Remaining','تعداد کارهایی که هنوز تیک نخورده‌اند.|Number of unchecked tasks.'),
   T('#app .grid2 + .card','زمان برنامه و تکمیل|Planned and completed','زمان برنامه جمع مدت کارهاست؛ تیک‌خورده فقط مدت برنامه‌ای کارهای تکمیل‌شده، نه زمان واقعی.|Planned time sums scheduled duration; completed time sums scheduled duration of checked tasks, not actual time.'),
   P('analysisTab','جزئیات|Details','روی جزئیات بزن تا نمودارهای تفکیکی را ببینی.|Tap Details to see breakdown charts.','details',true)]),
  scene('analysis-details','نمودارها|Breakdowns',()=>{analysis();A.analysisTab('details')},[
   T('#app .card:nth-of-type(3)','فعالیت‌ها|Activities','زمان بر اساس دسته‌بندی یا عنوان فعالیت؛ اعداد به ترتیب برنامه، تکمیل‌شده و واقعی است.|Time by activity; numbers are planned, completed scheduled, and actual.'),
   T('#app .chartrow','نوار زمان|Time bars','نوار اول زمان برنامه‌ریزی‌شده و نوار سبز زمان کارهای تیک‌خورده است.|First bar is planned time; green is completed scheduled time.'),
   T('#app .card:nth-of-type(4)','تگ‌ها|Tags','هر کار ممکن است چند تگ داشته باشد؛ جمع تگ‌ها لزوماً برابر کل زمان نیست.|A task may have several tags; tag totals may overlap.'),
   T('#app .card:nth-of-type(5)','روزها|Dates','مقایسه زمان کارها به تفکیک تاریخ.|Compare scheduled and completed hours by date.'),
   P('analysisTab','پیشرفته|Advanced','روی پیشرفته بزن تا محاسبات دقیق‌تر دیده شوند.|Tap Advanced for detailed metrics.','advanced',true)]),
  scene('advanced','تحلیل پیشرفته|Advanced insights',()=>{analysis();A.analysisTab('advanced')},[
   T('#app .grid2 .card:nth-child(1)','برنامه‌ریزی‌شده|Planned','جمع مدت تمام وظایف زمان‌دار.|Sum of scheduled timed task durations.'),
   T('#app .grid2 .card:nth-child(2)','زمان کارهای تکمیل|Completed task time','جمع مدت برنامه‌ای وظایف تیک‌خورده.|Scheduled duration of checked tasks.'),
   T('#app .grid2 .card:nth-child(3)','ثبت واقعی|Recorded actual','دقایق ثبت‌شده توسط تایمر یا به صورت دستی.|Minutes logged manually or by timer.'),
   T('#app .grid2 .card:nth-child(4)','نرخ تکمیل|Completion','نسبت تعداد وظایف انجام‌شده به کل.|Completed task count as a proportion of all tasks.'),
   T('#app .grid2 .card:nth-child(5)','میانگین امتیاز|Average rating','میانگین ارزیابی‌های ثبت‌شده در بازه.|Mean of rated days in this range.'),
   T('#app .grid2 .card:nth-child(6)','هم‌پوشانی|Overlap','وقتی دو کار همزمان برنامه‌ریزی شده‌اند، تداخل زمانی جداگانه نشان داده می‌شود.|Overlapping scheduled tasks are reported separately.'),
   T('#app .chartrow','نمودار پیشرفته|Advanced chart','زمان‌ها بر اساس فعالیت، تگ و تاریخ، مانند جزئیات محاسبه می‌شوند.|Activity, tag and date breakdowns use the same time definitions.'),
   P('open','دفتر یادداشت‌ها|Notes','ارزیابی‌ها و یادداشت روزها را یکجا ببین.|View daily ratings and notes together.','notes'),
   P('reportShare','خروجی گزارش|Export report','روی خروجی بزن تا انواع فایل گزارش را ببینی.|Tap Export report to see available file formats.',undefined,true)]),
  scene('share','گزارش و اشتراک|Reports and sharing',()=>{if(route.name!=='share'){analysis();A.reportShare('')}},[
   F('sharePerformance','اطلاعات عملکرد|Performance data','با فعال کردن، تیک‌ها و امتیازها و یادداشت‌ها هم در خروجی قرار می‌گیرند.|Opt in to include completion, ratings and notes.'),
   P('export','NITY|NITY','فرمت اصلی نیتی‌دو برای انتقال برنامه با ساختار کامل.|Native structured plan transfer format.','nity'),
   P('export','JSON|JSON','داده ساختاریافته قابل استفاده برای ابزارهای دیگر.|Structured data for other tools.','json'),
   P('export','TXT|TXT','خروجی متنی خوانا برای پیام‌رسان یا ویرایش متن.|Readable plain text for messaging or editing.','txt'),
   P('export','Markdown|Markdown','متن ساختاریافته برای یادداشت و ابزارهای پشتیبان Markdown.|Structured text for Markdown-aware editors.','md'),
   P('export','PDF|PDF','گزارش خوانا برای مشاهده و چاپ. فایل تولیدشده توسط نیتی‌دو داده انتقال هم دارد.|Readable report for viewing or printing. NityDo-generated PDF embeds transfer data.','pdf'),
   P('export','PNG|PNG','تصویر گزارش برای ارسال، با داده انتقال در تصویر تولیدشده.|Report image for sharing, with transfer data embedded in generated image.','png'),
   P('export','Excel|Excel','جدول قابل تحلیل در صفحه‌گسترده.|Tabular spreadsheet export.','xlsx'),
   P('export','CSV|CSV','جدول متنی قابل باز کردن در ابزارهای دیگر.|Text-based table for other tools.','csv'),
   P('export','Word|Word','جدول و متن قابل ویرایش در ابزارهای سند.|Editable document text.','docx'),
   P('export','ICS|ICS','رویدادهای زمان‌دار برای وارد کردن به تقویم سازگار.|Timed events for compatible calendar apps.','ics'),
   P('shareNity','ارسال فایل NITY|Share NITY file','فایل را با انتخابگر اشتراک اندروید به مخاطب بفرست. دریافت‌کننده می‌تواند آن را وارد نیتی‌دو کند.|Use Android sharing to send a file that another NityDo user can import.'),
   P('shareText','ارسال متن|Share text','متن برنامه را به پیام‌رسان بفرست.|Send plan text to a messenger.'),
   P('copyText','کپی متن|Copy text','متن را برای استفاده جای دیگر کپی کن.|Copy the plan to use elsewhere.')]),
  scene('analysis-next','رفتن به تنظیمات|Open Settings',analysis,[T(tourNav('settings'),'تنظیمات|Settings','حالا روی تنظیمات بزن.|Tap Settings now.',true)])
 ]},
 {id:'settings',title:'تنظیمات|Settings',scenes:[
  scene('settings-main','تنظیمات اصلی|Main settings',settings,[
   P('modeLevel','حالت ساده|Simple mode','امکانات اصلی، بدون شلوغی گزینه‌های پیشرفته.|Daily essentials with fewer advanced controls.','0'),
   P('modeLevel','حالت پیشرفته|Advanced mode','گزینه‌های تخصصی و بازچینی هوشمند را آشکار می‌کند.|Shows specialized features and smart rescheduling.','1'),
   F('language','زبان|Language','فارسی راست‌چین و شمسی، انگلیسی چپ‌چین و میلادی. داده‌ها تغییر نمی‌کنند.|Persian RTL/Solar Hijri or English LTR/Gregorian. Data stays unchanged.'),
   F('large','متن درشت‌تر|Larger text','خوانایی متن در صفحه را بیشتر می‌کند.|Increases text size for readability.'),
   P('open','راهنمای کار با برنامه|User guide','هر زمان می‌توانی آموزش کامل یا فصل‌های جدا را دوباره اجرا کنی.|Replay the full tutorial or selected chapters at any time.','guide'),
   P('open','درباره سازنده|About creator','معرفی نیتی‌دو و لینک‌های ارتباطی سازنده.|App introduction and creator links.','about'),
   P('backup','خروجی کامل اطلاعات|Full backup','همه برنامه‌ها، گروه‌ها، شیفت‌ها، تنظیمات و سوابق را در فایل پشتیبان نگه دار.|Save plans, groups, rotations, settings and history in a backup.'),
   P('importFile','بازیابی فایل|Restore file','فایل برنامه وارد می‌شود؛ بازیابی بکاپ کامل پس از تأیید جایگزین داده‌هاست.|Plan files merge; restoring a full backup replaces data after confirmation.'),
   P('open','تم و رنگ|Appearance','روی تم و رنگ‌ها بزن تا تنظیمات ظاهر باز شود.|Tap Themes & colors to customize appearance.','theme',true)]),
  scene('theme','ظاهر و رنگ|Appearance',view('theme','settings'),[
   P('theme','مشکی خالص|Pure Dark','پس‌زمینه کاملاً مشکی؛ مناسب OLED و استفاده شبانه.|Pure black background for OLED and night use.','dark'),
   P('theme','روشن|Pure Light','روی تم روشن بزن تا ظاهر آزمایشی روشن شود.|Tap Light to try the bright theme.','light',true),
   P('theme','آینده‌نگر|Futuristic','رنگ‌ها و فضای تکنولوژیک.|Technology-inspired colors and surfaces.','future'),
   P('theme','شیشه‌ای|Liquid Glass','شیشه‌های نیمه‌شفاف و بازتاب؛ روی گوشی ضعیف کیفیت سبک را انتخاب کن.|Translucency and reflections; choose lightweight quality on older phones.','glass'),
   T('#app .swatches','رنگ شاخص|Accent color','رنگ دکمه‌ها و جزئیات؛ برای هر تم جداگانه ذخیره می‌شود.|Button and highlight color, saved separately for each theme.'),
   F('glassQuality','کیفیت شیشه|Glass quality','محوشدگی کامل یا سبک برای پردازش کمتر.|Full blur or lightweight rendering for lower processing cost.'),
   P('previewAlert','پیش‌نمایش اعلان|Notification preview','ظاهر داخل برنامه را با تم انتخابی ببین. ظاهر اعلان سیستم محدود به اندروید است.|Preview in-app appearance; system notifications follow Android constraints.')]),
  scene('notify','اعلان‌ها|Notifications',view('notify','settings'),[
   F('notifyEnabled','فعال‌کردن اعلان|Enable reminders','وظایف زمان‌دارِ دارای یادآوری می‌توانند اعلان دریافت کنند.|Timed tasks with reminders can trigger notifications.'),
   F('notifyDnd','عدم مزاحمت|Do Not Disturb','برای اعلان مهم در حالت سکوت، مجوز جداگانه اندروید لازم است.|Important alerts in DND need separate Android permission.'),
   F('notifySound','نوع اعلان|Notification type','صدا و لرزش، فقط لرزش یا بی‌صدا.|Sound with vibration, vibration only, or silent.'),
   F('haptic','لرزش تیک وظیفه|Completion haptic','شدت لرزش تکمیل وظیفه از خاموش تا زیاد.|Choose completion vibration intensity from off to strong.'),
   P('saveNotify','ذخیره تنظیمات اعلان|Save notification settings','تغییرها را ثبت می‌کند. در حالت آموزش مجوز واقعی درخواست نمی‌شود.|Saves changes; practice does not request real permission.'),
   P('requestNotify','مجوز اعلان|Notification permission','به اندروید اجازه نمایش اعلان بده.|Allow Android to show notifications.'),
   P('requestExact','زمان‌بندی دقیق|Exact alarm permission','در دستگاه‌های نیازمند مجوز، برای اعلان نزدیک به ساعت وظیفه.|For supported devices, permit precise alarms.'),
   P('requestDnd','مجوز عدم مزاحمت|DND access','در صورت تمایل دسترسی اعلان مهم در حالت عدم مزاحمت را بده.|Optionally grant DND access for important alerts.'),
   P('channelSettings','صدا و لرزش کانال|Android channel','میزان صدا و نوع لرزش سیستم در تنظیمات کانال اندروید قابل کنترل است.|Control system sound and vibration in Android channel settings.'),
   P('testNotify','اعلان آزمایشی|Test notification','برای بررسی مجوزها یک اعلان تست واقعی در حالت عادی بفرست؛ در آموزش ارسال نمی‌شود.|Send a test alert in normal mode; training does not send real alerts.')]),
  scene('privacy','حریم خصوصی|Privacy',view('privacy','settings'),[
   T('#app h3','داده محلی|Local data','اطلاعات روی دستگاه‌اند و حساب یا سرور آنلاین لازم نیست.|Data stays on the device; no online account or server.'),
   F('lock','قفل برنامه|App lock','با امنیت دستگاه دسترسی به برنامه را محافظت کن.|Protect access with device authentication.'),
   P('saveLock','اعمال قفل|Apply lock','تغییر نیاز به تأیید سیستم دارد؛ در آموزش غیرفعال است.|Changes require device authentication; disabled in training.'),
   P('backup','پشتیبان کامل|Full backup','پیش از تعویض دستگاه یا حذف برنامه فایل را ذخیره کن.|Save before replacing the device or uninstalling.'),
   P('recovery','نقطه پشتیبان|Recovery snapshot','اگر نقطه بازیابی قبلی موجود باشد، پیش‌نمایش بازیابی باز می‌شود.|Preview a prior recovery snapshot when available.')]),
  scene('menu-open','باز کردن منو|Open menu',settings,[T('#header '+tourButton('menu'),'منوی همبرگری|Hamburger menu','روی سه خط بالا بزن. اکنون تمام ابزارهای منو را مرور می‌کنیم.|Tap the three lines. Next, explore every menu tool.',true)])
 ]},
 {id:'menu',title:'منو و ابزارهای تکمیلی|Menu and tools',scenes:[
  scene('menu','تمام گزینه‌های منو|Every menu item',menuOpen,[
   M('open','جست‌وجو|Search','جست‌وجوی کلی بین وظایف و برنامه‌ها.|Search across tasks and plans.','search'),
   M('open','تقویم جامع|Calendar','تقویم ماهانه، کار و شیفت هر تاریخ.|Monthly calendar with tasks and shifts.','calendar'),
   M('open','شیفت‌های کاری|Shift rotations','الگوهای چرخشی، استثنا و تولید کار از شیفت.|Rotations, exceptions and generated shift tasks.','shifts'),
   M('open','صندوق ورودی|Inbox','وظایف بدون تاریخ و ساعت، برای زمان‌بندی بعدی.|Undated tasks to schedule later.','inbox'),
   M('open','گروه‌ها|Groups','گروه‌بندی برنامه‌ها و وظایف و زیرگروه‌ها.|Organize plans, tasks and subgroups.','groups'),
   M('open','تگ‌ها|Tags','نام‌گذاری، رنگ و ادغام برچسب‌ها.|Name, color and merge labels.','tags'),
   M('open','قالب‌ها|Templates','پنجاه قالب تخصصی و قالب‌های شخصی.|Fifty specialized templates and personal templates.','templates'),
   M('open','تایمر تمرکز|Focus timer','ثبت مدت واقعی فعالیت.|Log actual activity time.','timer'),
   M('open','یادداشت‌ها|Notes','دفتر یادداشت و نمره روزها.|Daily notes and ratings.','notes'),
   M('open','سطل بازیافت|Recycle bin','بازیابی یا حذف دائمی برنامه و وظیفه.|Restore or permanently delete plans and tasks.','trash'),
   M('open','راهنمای برنامه|Guide','آموزش کامل و فصل‌های مستقل.|Full tutorial and independent chapters.','guide'),
   M('open','درباره و بازخورد|About and feedback','صفحه سازنده و ارتباط با ارسلانیتی.|Creator profile and Arsalanity contact links.','about'),
   M('importFile','وارد کردن فایل|Import file','وارد کردن برنامه یا فایل پشتیبان سازگار.|Import a compatible plan or backup file.'),
   M('undo','بازگردانی تغییر اخیر|Undo','آخرین تغییر داده‌ها را بازمی‌گرداند؛ جایگزین بکاپ نیست.|Undo the latest data change; not a backup replacement.')]),
  scene('search','جست‌وجوی کلی|Global search',view('search'),[
   F('search','جست‌وجو|Search','با نام وظیفه یا برنامه جست‌وجو کن؛ نتایج از صفحه‌های مختلف جمع می‌شوند.|Search for task or plan names across pages.')]),
  scene('calendar','تقویم جامع|Calendar',()=>{calendarDate=d;root('home');open('calendar')},[
   P('monthPrev','ماه قبل|Previous month','تقویم یک ماه به عقب می‌رود.|Go back one month.','c'),
   P('monthNext','ماه بعد|Next month','تقویم یک ماه به جلو می‌رود.|Go forward one month.','c'),
   P('calendarPick','انتخاب تاریخ|Select date','روی روز بزن؛ وظایف و شیفت همان تاریخ زیر تقویم دیده می‌شوند.|Tap a day to see its tasks and shift below.'),
   P('quickDate','افزودن وظیفه|Add task','ثبت کار برای تاریخ انتخاب‌شده.|Add a task on the selected date.')]),
  scene('shifts','تقویم شیفت‌ها|Shift calendar',()=>{activeCycle=c;shiftMonth=d;root('home');open('shifts')},[
   P('cycleEdit','الگوی جدید|New rotation','الگویی برای چرخه کاری یا استراحت مستقل بساز.|Create a repeatable work or rest rotation.',''),
   F('activeCycle','الگوی فعال|Active rotation','اگر چند الگو داری، یکی را برای تقویم انتخاب کن.|Select which rotation to display.'),
   P('monthPrev','ماه قبل|Previous month','بررسی شیفت ماه گذشته.|View previous month’s shifts.','s'),
   P('monthNext','ماه بعد|Next month','پیش‌بینی شیفت ماه بعد.|View upcoming month’s shifts.','s'),
   P('cycleEdit','ویرایش الگو|Edit rotation','نام، تاریخ مبنا، مراحل و گروه را عوض کن.|Change name, anchor, phases or group.',c),
   P('shiftGenerate','تولید وظایف|Generate tasks','با تعیین شروع و تعداد روز، شیفت‌ها را به وظایف برنامه تبدیل کن.|Convert shifts into tasks for a start date and number of days.'),
   P('shiftExport','خروجی تقویم شیفت|Export rotation','فایل ICS برای تقویم‌های سازگار.|ICS file for compatible calendar apps.'),
   P('cycleDelete','حذف الگو|Delete rotation','چرخه حذف می‌شود؛ وظایف قبلاً تولیدشده باقی می‌مانند.|Removes rotation; generated tasks remain.'),
   T('#app .card:nth-last-child(2)','آمار ماه|Monthly statistics','تعداد هر شیفت و مجموع ساعت غیر استراحت.|Each shift count and total non-rest hours.'),
   P('shiftDate','تغییر یک روز|Override a day','روی روز نمونه بزن؛ تغییر آن فقط همان تاریخ است.|Tap this date to edit just this day.',c+'|'+d,true)]),
  scene('shiftday','استثنای شیفت|Shift exception',()=>{root('home');A.shiftCalendar(c+'|'+d);A.shiftDate(c+'|'+d)},[
   P('shiftQuick','صبح|Morning','این روز را به شیفت صبح تبدیل کن.|Change this date to morning.','sun'),
   P('shiftQuick','شب|Night','روی شب بزن؛ بقیه چرخه تغییر نمی‌کند.|Tap Night; other dates remain unchanged.','moon',true)]),
  scene('shift-custom','تنظیم دستی شیفت|Custom shift override',()=>{root('home');A.shiftCalendar(c+'|'+d);A.shiftDate(c+'|'+d)},[
   P('shiftQuick','استراحت|Rest','فقط این تاریخ را به استراحت تبدیل می‌کند.|Mark only this date as rest.','coffee'),
   F('overrideTitle','عنوان جایگزین|Custom title','نام دلخواه شیفت همین تاریخ.|Custom name for this date.'),
   F('ovStart','شروع شیفت|Start','ساعت شروع همین روز.|Start time for this day.'),
   F('ovEnd','پایان شیفت|End','ساعت پایان حتی در روز بعد.|End time, including overnight.'),
   F('ovSkip','مرخصی یا استراحت|Leave or rest','روز بدون وظیفه شیفت.|Day without a work shift.'),
   P('overrideSave','ذخیره فقط این روز|Save this date','استثنا را ثبت می‌کند؛ الگوی آینده محفوظ است.|Save exception, preserving the future rotation.'),
   P('overrideClear','بازگشت به چرخه|Reset override','استثنا را پاک کن تا الگوی عادی بازگردد.|Clear the exception to return to the original pattern.',undefined,true)]),
  scene('cycle','فرم الگوی شیفت|Rotation form',()=>{root('home');open('shifts');A.cycleEdit('');$('cname').value=L('الگوی تمرینی','Practice rotation')},[
   F('cname','نام الگو|Pattern name','نام چرخه کاری را بنویس.|Enter a rotation name.'),
   F('anchorbtn','شروع چرخه|Anchor date','تاریخ اولین روز اولین مرحله را انتخاب کن. ترتیب چرخه از این روز محاسبه می‌شود.|Choose the first day of the first phase; the cycle starts there.'),
   F('cgroup','گروه مقصد|Destination group','وظایف تولیدشده در گروه این الگو قرار می‌گیرند.|Generated tasks go to this group.'),
   F('phTitle0','نام شیفت|Phase name','مثلاً صبح، عصر، شب یا مرخصی.|For example morning, evening, night or leave.'),
   F('phDays0','روزهای متوالی|Consecutive days','تعداد روزهای پشت‌سرهم این مرحله، سپس مرحله بعد.|Number of consecutive days before the next phase.'),
   F('phStart0','شروع مرحله|Phase start','ساعت شروع شیفت.|Shift start time.'),
   F('phEnd0','پایان مرحله|Phase end','ساعت پایان؛ می‌تواند در روز بعد باشد.|Shift end, including overnight.'),
   F('phIcon0','آیکن|Icon','نوع شیفت را با آیکن مشخص کن.|Choose an icon for the shift type.'),
   F('phColor0','رنگ|Color','رنگ تقویم این مرحله.|Calendar color for the phase.'),
   F('phSkip0','استراحت|Rest','مرحله بدون وظیفه کاری و بدون ساعت کار.|Phase without a work task or work hours.'),
   T('#phases [data-act="phaseRemove"]','حذف مرحله|Remove phase','مرحله اضافه را حذف کن؛ حداقل یک مرحله لازم است.|Remove an extra phase; at least one is required.'),
   P('phaseAdd','افزودن مرحله|Add phase','برای چرخه طولانی‌تر مراحل دلخواه اضافه کن.|Add phases to create a longer cycle.'),
   P('cycleSave','ذخیره چرخه|Save rotation','روی ذخیره بزن تا الگوی نمونه ساخته شود.|Tap Save to create the practice rotation.',undefined,true)]),
  scene('shift-generate','تولید برنامه شیفت|Generate shift tasks',()=>{root('home');A.shiftCalendar(c+'|'+d);A.shiftGenerate(c)},[
   F('genStartbtn','از تاریخ|From date','اولین روز تولید وظایف شیفت.|First date to generate shift tasks.'),
   F('genDays','تعداد روز|Days','تعداد روزهای تولید: یک تا ۳۶۵ روز.|Generate one to 365 days.'),
   M('generateConfirm','تولید|Generate','وظایف شیفت ایجاد می‌شوند؛ روز استراحت وظیفه کاری نمی‌سازد.|Create shift tasks; rest days do not create work tasks.')]),
  scene('tags','مدیریت تگ|Manage tags',view('tags'),[
   P('tagEdit','ساخت تگ|Create tag','برچسب جدید با نام و رنگ بساز.|Create a named colored label.',''),
   T('#app .card .row','تگ موجود|Existing tag','آیکن قلم برای ویرایش یا ادغام نام؛ سطل زباله برای حذف تگ بدون حذف وظایف.|Pencil edits or merges; trash removes the label without deleting tasks.')]),
  scene('tag-form','فرم تگ|Tag form',modal(view('tags'),'tagEdit'),[
   F('tagName','نام تگ|Tag name','نام مشابه تگ موجود باعث ادغام می‌شود.|Matching an existing name merges tags.'),
   F('tagColor','رنگ تگ|Tag color','رنگ برچسب برای تمایز بصری.|Label color for visual distinction.'),
   M('tagSave','ذخیره و ادغام|Save or merge','ثبت تگ یا ادغام نام مشابه.|Save the label or merge a matching name.')]),
  scene('templates','قالب‌های آماده و شخصی|Templates',()=>{root('home');open('templates');document.querySelector('#app details').open=true},[
   T('#app details summary','دسته‌بندی قالب‌ها|Template categories','ده دسته تخصصی از ورزش تا دانشگاه و کسب‌وکار؛ هر دسته پنج قالب دارد.|Ten specialized categories from sports to study and business, five templates each.'),
   P('templatePreview','انتخاب قالب|Select template','یک قالب را انتخاب کن و جزئیاتش را ویرایش کن.|Select a template and edit its details.','study|0',true),
  ]),
  scene('template-form','شخصی‌سازی قالب|Customize template',()=>{root('home');open('templates');A.templatePreview('study|0')},[
   F('tplName','نام برنامه|Plan name','نام برنامه جدید.|New plan name.'),
   F('tplStartbtn','تاریخ شروع|Start date','تاریخ آغاز استفاده از قالب.|First date of the template plan.'),
   F('tplDays','تعداد روز|Days','طول دوره استفاده.|Duration of the plan.'),
   F('tplGroup','گروه مقصد|Group','گروه مرتبط با برنامه.|Destination group.'),
   F('tplTasks','وظایف قابل ویرایش|Editable tasks','عنوان‌ها را قبل از ساخت تغییر بده؛ هر خط یک وظیفه.|Edit titles before creating; one task per line.'),
   M('templateApply','ساخت از قالب|Create from template','از قالب، برنامه مستقل می‌سازد.|Creates an independent plan.')]),
  scene('saved-templates','قالب‌های ذخیره‌شده|Saved templates',view('templates'),[
   P('useSavedTemplate','استفاده از قالب شخصی|Use saved template','قالبی که از منوی برنامه ذخیره کرده‌ای برای برنامه جدید استفاده می‌شود.|Reuse a template saved from a plan menu.'),
   P('deleteTemplate','حذف قالب|Delete template','فقط قالب شخصی حذف می‌شود، برنامه‌های ساخته‌شده باقی می‌مانند.|Deletes the template, not existing plans.')]),
  scene('timer','تایمر تمرکز|Focus timer',view('timer'),[
   F('focusTask','انتخاب وظیفه|Choose task','وظیفه‌ای را انتخاب کن که می‌خواهی زمان واقعی برایش ثبت شود.|Choose which task to log actual time for.'),
   F('focusMinutes','مدت تمرکز|Focus duration','کرنومتر آزاد یا زمان مشخص ۲۵، ۵۰ و ۹۰ دقیقه.|Free stopwatch or 25, 50, 90 minute session.'),
   P('timerStart','شروع|Start','ابتدا وظیفه را انتخاب کن و تایمر را شروع کن.|Select a task first, then start the timer.')]),
  scene('timer-running','ثبت زمان واقعی|Log actual time',()=>{root('home');open('timer');db.timer={id:'tour-next',start:Date.now()-60000,limit:25};render()},[
   T('#timerDisplay','نمایش تایمر|Timer display','زمان باقی‌مانده یا سپری‌شده را ببین.|See remaining or elapsed time.'),
   P('timerStop','پایان و ثبت زمان|Stop and log','تایمر را متوقف کن؛ زمان صرف‌شده به مدت واقعی وظیفه اضافه می‌شود.|Stop the timer; logged minutes are added to the task.',undefined,true)]),
  scene('notes','دفتر یادداشت‌ها|Notes',view('notes'),[
   T('#app details summary','یادداشت روزها|Daily note entries','تاریخ، برنامه و امتیاز هر یادداشت اینجا است؛ با لمس عنوان، متن کامل باز می‌شود.|Date, plan and rating appear here; tap to see the full note.')]),
  scene('trash','سطل بازیافت|Recycle bin',view('trash'),[
   P('restorePlan','بازیابی برنامه|Restore plan','برنامه حذف‌شده را به آرشیو برگردان.|Restore a deleted plan.'),
   P('purgePlan','حذف دائم برنامه|Permanently delete plan','پس از تأیید دیگر قابل بازیابی از سطل نیست.|After confirmation it cannot be restored from trash.'),
   P('restoreTask','بازیابی وظیفه|Restore task','وظیفه حذف‌شده را بازیابی کن.|Restore a deleted task.'),
   P('purgeTask','حذف دائم وظیفه|Permanently delete task','پس از تأیید برای همیشه از سطل پاک می‌شود.|After confirmation permanently removes the task.')]),
  scene('about','درباره سازنده|About creator',view('about','settings'),[
   T('#app .creator','نیتی‌دو|NityDo','ساخته ارسلان حسینی برای برنامه‌ریزی، انجام کار و رشد مستمر.|Created by Arsalan Hosseini for planning, action and continuous growth.'),
   P('social','تلگرام|Telegram','ارتباط با سازنده از طریق Arsalanity.|Contact the creator at Arsalanity.','0'),
   P('social','اینستاگرام|Instagram','صفحه ارسلانیتی.|Arsalanity profile.','1'),
   P('social','یوتیوب|YouTube','کانال ارسلانیتی.|Arsalanity channel.','2'),
   P('feedback','بازخورد|Feedback','پیشنهاد و گزارش مشکل را برای سازنده ارسال کن.|Send feedback or bug reports to the creator.'),
   P('open','حریم خصوصی|Privacy','از همینجا سیاست داده محلی و قفل قابل مشاهده است.|See local data and lock information here.','privacy')]),
  scene('finish','پایان آموزش|Tutorial complete',home,[T('#header','آماده‌ای!|You’re ready!','تمام فصل‌های اصلی را مرور کردی. داده‌های تمرینی حذف می‌شوند. برای تکرار، راهنما در تنظیمات و منو در دسترس است.|You have explored every main chapter. Demo data will be discarded. Replay anytime from Settings or Menu.')])
 ]}
 ];
}
let tourFrame=0;
function tourCurrent(){return training?.steps[training.index]}
function tourElement(step=tourCurrent()){if(!step)return null;return [...document.querySelectorAll(step.selector)].find(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden')||null}
function tourFocus(element){if(!element)return;let det=element.parentElement?.closest('details');while(det){det.open=true;det=det.parentElement?.closest('details')}element.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});}
function startTraining(module='all'){
 if(training)return;
 let chapters=tourCatalog(),chosen=module==='all'||module==='basics'?chapters:chapters.filter(c=>c.id===module);
 if(module==='task')chosen=[{id:'task',title:'فرم وظیفه|Task form',scenes:[chapters[0].scenes.find(s=>s.id==='task-fields')]}];
 if(!chosen.length)chosen=chapters;
 const state={homeOffset,sort,filter,planFilter,analysisDays,analysisTab,calendarDate,shiftMonth,activeCycle,groupTaskFilter,groupTaskLimit,stack:[...stack],route:{...route},tab,undo,pendingImport,sharePlans,sharePerformance,editDraft,dryRun,selectionKind,selectionIds:new Set(selectionIds),bulkSelection:new Set(bulkSelection),expanded:new Map(expanded),scrollY:window.scrollY};
 training={real:db,state,module,index:0,steps:chosen.flatMap(ch=>ch.scenes.flatMap(scene=>scene.steps.map(step=>({...step,scene,chapter:ch.title})))),preparing:true,executing:true};
 db=C.fresh();db.settings=C.clone(training.real.settings);db.settings.onboard=true;db.settings.lock=false;undo=null;pendingImport=null;sharePlans=[];selectionKind='';selectionIds.clear();bulkSelection.clear();expanded.clear();tourSeed();
 training.preparing=false;training.executing=false;document.body.classList.add('tour-active');trainingGo();
}
function maybeStartTour(){if(!training&&!loadError&&(db.settings.guideVersion||0)<7)startTraining('all')}
function trainingGo(){
 let step=tourCurrent();if(!step)return finishTraining(true);
 if(training.scene!==step.scene.id){training.scene=step.scene.id;training.preparing=true;training.executing=true;try{$('dateModal')?.remove();selectionKind='';selectionIds.clear();step.scene.enter()}finally{training.preparing=false;training.executing=false}}
 training.executing=false;renderTraining(true);
}
function finishTraining(completed=false){
 if(!training)return;let old=training;training=null;cancelAnimationFrame(tourFrame);clearInterval(timerTick);$('trainingBanner')?.remove();$('tourMask')?.remove();document.body.classList.remove('tour-active');$('dateModal')?.remove();closeSheet();
 db=old.real;let s=old.state;({homeOffset,sort,filter,planFilter,analysisDays,analysisTab,calendarDate,shiftMonth,activeCycle,groupTaskFilter,groupTaskLimit,stack,route,tab,undo,pendingImport,sharePlans,sharePerformance,editDraft,dryRun,selectionKind,selectionIds,bulkSelection}=s);expanded.clear();s.expanded.forEach((v,k)=>expanded.set(k,v));db.settings.onboard=true;if(old.module==='all'||old.module==='basics')db.settings.guideVersion=7;save(db,false);render();window.scrollTo(0,s.scrollY);if(completed)toast(L('آموزش تمام شد؛ به اطلاعات واقعی برگشتی.','Tutorial complete; your real data is restored.'));
}
function trainingAllows(b){
 if(!training)return true;let act=b.dataset.act;if(['guideNext','guidePrevious','guideSkip','guideExitPrompt','guideChapter','guideResume'].includes(act))return true;
 if(training.executing||training.preparing)return true;
 let step=tourCurrent(),target=tourElement(step);
 if(!step?.action||!target||!(target===b||target.contains(b)))return false;
 if(['export','backup','importFile','social','feedback','requestNotify','requestExact','requestDnd','channelSettings','testNotify','saveLock','shareNity','shareText','recovery','shiftExport'].includes(act))return false;
 training.pendingAct={act,arg:b.dataset.arg||'',index:training.index,before:{plans:db.plans.length,inbox:db.inbox.length,cycles:db.cycles.length,tasks:C.rows(db).length}};
 return true;
}
function trainingAdvance(act,arg){
 if(!training||training.preparing)return;let step=tourCurrent(),pending=training.pendingAct;
 if(!step?.action)return;
 if(act==='$toggle'){if(!step.selector.startsWith('[data-toggle=')||!C.locate(db,arg)?.t.done)return}
 else if(act==='$step'){let [id,i]=arg.split('|');if(!step.selector.startsWith('[data-step=')||!C.locate(db,id)?.t.steps[+i]?.done)return}
 else if(!pending||pending.index!==training.index||pending.act!==act||pending.arg!==arg)return;
 if(act==='saveTask'&&route.name==='task')return;
 if(act==='captureSave'&&db.inbox.length<=pending.before.inbox)return;
 if(act==='savePlan'&&db.plans.length<=pending.before.plans)return;
 if(act==='cycleSave'&&db.cycles.length<=pending.before.cycles)return;
 if(act==='parse'&&route.name!=='receive')return;
 if(act==='commitImport'&&pendingImport)return;
 training.pendingAct=null;training.index++;trainingGo();
}
function tourPosition(){
 if(!training||training.preparing)return;
 const target=tourElement(),banner=$('trainingBanner'),mask=$('tourMask');if(!banner||!mask)return;
 const w=innerWidth,h=innerHeight,vh=window.visualViewport?.height||h;
 let r=target?.getBoundingClientRect(),pad=5;
 let x=r?Math.max(0,r.left-pad):0,y=r?Math.max(0,r.top-pad):0,right=r?Math.min(w,r.right+pad):0,bottom=r?Math.min(vh,r.bottom+pad):0;
 if(!r||right<=x||bottom<=y){mask.classList.add('tour-no-target');return}
 mask.classList.remove('tour-no-target');
 const pos=(el,l,t,ww,hh)=>Object.assign(el.style,{left:l+'px',top:t+'px',width:Math.max(0,ww)+'px',height:Math.max(0,hh)+'px'});
 const [top,left,rt,bot,outline]=mask.children;
 pos(top,0,0,w,y);pos(left,0,y,x,bottom-y);pos(rt,right,y,w-right,bottom-y);pos(bot,0,bottom,w,h-bottom);pos(outline,x,y,right-x,bottom-y);
 // Position the teaching card on whichever side leaves more space for the target.
 banner.style.top='auto';banner.style.bottom='auto';
 let height=banner.offsetHeight,freeTop=y-10,freeBottom=vh-bottom-10;
 if(freeBottom>=height||freeBottom>=freeTop)banner.style.top=Math.max(8,Math.min(bottom+10,vh-height-8))+'px';
 else banner.style.top=Math.max(8,y-height-10)+'px';
}
function renderTraining(scroll=false){
 if(!training||training.preparing||training.executing)return;
 let step=tourCurrent();if(!step)return;
 if(!$('tourMask')){let m=document.createElement('div');m.id='tourMask';m.setAttribute('aria-hidden','true');m.innerHTML='<i></i><i></i><i></i><i></i><b></b>';document.body.append(m)}
 let old=$('trainingBanner');if(old)old.remove();
 let b=document.createElement('aside');b.id='trainingBanner';b.className='tour-panel';b.setAttribute('role','region');b.setAttribute('aria-label',L('آموزش تعاملی','Interactive tutorial'));
 let sc=step.scene,chapter=tourText(step.chapter),pct=Math.round(100*(training.index+1)/training.steps.length);
 b.innerHTML='<div class="row between tour-meta"><small>'+e(chapter)+' · '+(training.index+1)+' / '+training.steps.length+'</small>'+(training.index?B('guidePrevious',L('قبلی','Previous'),'ghost'):'')+B('guideSkip',L('خروج از آموزش','Exit tutorial'),'ghost')+'</div><div class="tour-progress"><i style="width:'+pct+'%"></i></div><strong>'+e(tourText(step.title))+'</strong><p>'+e(tourText(step.description))+'</p>'+(step.action?'<div class="tour-instruction">'+I('check')+' '+L('برای ادامه، گزینه برجسته را لمس کن.','Tap the highlighted control to continue.')+'</div>':B('guideNext',training.index===training.steps.length-1?L('پایان آموزش','Finish tutorial'):L('ادامه','Continue'),'primary full'));
 document.body.append(b);
 let target= document.querySelector(step.selector);if(scroll&&target)tourFocus(target);
 if(!tourElement(step)){b.dataset.missing='true';b.innerHTML+= '<small class="tour-fallback">'+L('این گزینه در وضعیت فعلی در دسترس نیست.','This control is unavailable in this state.')+'</small>'+ (step.action?B('guideNext',L('ادامه آموزش','Continue tutorial'),'full'):'')}
 tourPosition();cancelAnimationFrame(tourFrame);tourFrame=requestAnimationFrame(tourPosition);
}
function installTour(){
 views.guide=()=>card('<h2>'+L('مرکز آموزش NityDo','NityDo Learning Center')+'</h2><p>'+L('از خانه تا تنظیمات و همه ابزارها، با مثال عملی و داده‌های آزمایشی یاد بگیر. می‌توانی هر زمان خارج شوی؛ اطلاعات واقعی تغییر نمی‌کند.','Learn Home, Plans, Insights, Settings and every menu tool with hands-on examples. Exit anytime; real data stays safe.')+'</p>'+B('startGuide',L('شروع آموزش کامل از ابتدا','Start full interactive tour'),'primary full','all')+B('startGuide',L('فقط فرم ساخت وظیفه','Task form tutorial'),'full','task'))+tourCatalog().map(ch=>card('<details><summary><b>'+e(tourText(ch.title))+'</b> · '+ch.scenes.reduce((n,s)=>n+s.steps.length,0)+'</summary>'+B('startGuide',L('آموزش تعاملی این فصل','Practice this chapter'),'primary full',ch.id)+ch.scenes.map(sc=>'<details><summary>'+e(tourText(sc.title))+'</summary>'+sc.steps.map(st=>'<h3>'+e(tourText(st.title))+'</h3><p>'+e(tourText(st.description))+'</p>').join('')+'</details>').join('')+'</details>')).join('')+B('open',L('درباره سازنده','About creator'),'full','about');
 A.startGuide=module=>startTraining(module||'all');
 A.guideSkip=()=>finishTraining(false);
 A.guidePrevious=()=>{if(training&&training.index>0){training.index--;training.pendingAct=null;training.scene=null;trainingGo()}};
 A.guideExitPrompt=()=>finishTraining(false);
 A.guideNext=()=>{if(!training)return;let step=tourCurrent();if(step.action&&tourElement(step))return;if(step.selector==='#filter'){filter='';training.executing=true;render();training.executing=false}training.index++;trainingGo()};
 // Only the spotlight and the tutorial controls accept taps. Non-action steps can edit
 // form inputs or expand a disclosure, but cannot accidentally navigate or delete data.
 document.addEventListener('click',ev=>{if(!training||training.preparing||training.executing)return;let target=tourElement(),step=tourCurrent();if(ev.target.closest('#trainingBanner'))return;if(target&&(target===ev.target||target.contains(ev.target))){if(step.action||!ev.target.closest('[data-act]'))return}ev.preventDefault();ev.stopImmediatePropagation()},true);
 document.addEventListener('change',ev=>{if(training&&!training.executing&&ev.target.id==='language'){/* training data only */}},true);
 document.addEventListener('scroll',()=>{if(training){cancelAnimationFrame(tourFrame);tourFrame=requestAnimationFrame(tourPosition)}},true);
 window.addEventListener('resize',()=>{if(training)tourPosition()});window.visualViewport?.addEventListener('resize',()=>{if(training)tourPosition()});
}
