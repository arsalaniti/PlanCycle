const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||require('node:path').join(__dirname,'index.html');
const code=fs.readFileSync(file,'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
let saved='',fail=false,fields={},exported=null,copied='',native={load:()=>saved,save:v=>{if(fail)return false;saved=v;return true},exportFile:(name,raw)=>{exported={name,raw}},copy:p=>{copied=p}},root={innerHTML:'',prepend(n){fields.err=n},insertAdjacentHTML(pos,html){this.innerHTML=html+this.innerHTML}};
function makeContext(){fields={app:root};const document={documentElement:{style:{setProperty(){}}},getElementById(id){return fields[id]||null},createElement(){return {scrollIntoView(){},setAttribute(){}}},addEventListener(){}};let window={PlanCycleStore:native,scrollTo(){},get localStorage(){throw Error('disabled')}};const context=vm.createContext({document,window,console,get localStorage(){throw Error('disabled')}});vm.runInContext(code,context);return context}
let c=makeContext();const run=s=>vm.runInContext(s,c);const put=(id,value)=>fields[id]={value,scrollIntoView(){}};
run('newWeek()');put('name','هفته آزمایشی');put('date','');run('actions.empty()');assert.equal(run('db.weeks.length'),1);assert.equal(run('w().days.length'),7);assert.equal((root.innerHTML.match(/data-action="day"/g)||[]).length,7);
run('day(0); taskEditor(-1)');put('taskTitle','باشگاه');put('startTime','06:00');put('endTime','08:00');run('actions.saveTask(-1)');assert.equal(run('d().tasks[0].time'),'06:00–08:00');
run('taskEditor(-1)');put('taskTitle','نماز');put('startTime','');put('endTime','');run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),2);
run('transaction(x=>weekOf(x).days[0].tasks[0].done=true);taskEditor(0)');put('taskTitle','باشگاه و حمام');put('startTime','06:00');put('endTime','08:00');run('actions.saveTask(0)');assert.equal(run('d().tasks[0].done'),true);
run('rating()');put('score','8');put('note','عالی');run('actions.saveRating()');assert.equal(run('d().score'),8);run('actions.askDelete(1);actions.deleteTask(1)');assert.equal(run('d().tasks.length'),1);
run('importScreen(false)');put('raw','به نام خدا\n**شنبه**\n۰۴:۰۰ تا ۰۵:۳۰ | هالینو\nیکشنبه\n- دانشگاه\n| 12:00–13:00 | ناهار |');run('previewImport()');assert.equal(run('pending.parsed.count'),3);run('actions.commitImport();day(1)');assert.equal(run('d().tasks.length'),2);run('taskEditor(-1)');put('taskTitle','خرابی ذخیره');put('startTime','');put('endTime','');fail=true;run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),2);assert.ok(fields.err.textContent.includes('ذخیره انجام نشد'));fail=false;run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),3);
c=makeContext();assert.equal(run('db.weeks.length'),1);assert.equal(run('screen'),'home');run('actions.current();day(0)');assert.equal(run('d().tasks[1].title'),'باشگاه و حمام');assert.equal(run('d().tasks[1].done'),true);assert.equal(run('d().score'),8);
// Parser: Markdown tables with a day column, Persian numerals, arrows, ZWNJs, and no time.
assert.equal(run("parse('سه‌شنبه\\n| ۰۸:۳۰–۰۹:۰۰ | غذا |\\n| چهارشنبه | 13:00 | پروژه |\\nتمرین').count"),3);
console.log('PASS: native store with localStorage unavailable; empty week; seven days; add/edit/delete; rating; import; rollback/retry; reload; Persian parser');

// NityDo features and backward-compatible data.
run('actions.home()');assert.equal(run('screen'),'home');run('actions.current()');assert.equal(run('screen'),'week');
run('actions.duplicate()');put('name','کپی');put('date','');run('actions.saveDuplicate()');assert.equal(run('db.weeks.length'),2);assert.equal(run('w().days[0].score'),null);assert.equal(run('w().days[0].tasks[1].done'),false);
assert.equal(run("minutes({time:'21:30–04:00'})"),390);assert.equal(run("group({title:'هالینو — تدوین'})"),'هالینو');assert.equal(run("stats(w()).find(x=>x[0]==='باشگاه و حمام')[1].planned"),120);
run('actions.exportWeek()');assert.equal(exported.name,'کپی.txt');assert.ok(exported.raw.includes('تحلیل زمان'));
run('actions.settings();actions.theme(2);actions.backup()');assert.equal(exported.name,'NityDo-backup.json');assert.equal(JSON.parse(exported.raw).theme,'#8b5cf6');const backup=exported.raw;
run('actions.report()');assert.ok(root.innerHTML.includes('میانگین کلی هفته‌ها'));run('actions.current();actions.import();actions.copyPrompt()');assert.ok(copied.includes('04:00-05:30'));
run('actions.settings();actions.theme(0)');c.receiveBackup(backup);assert.equal(run('screen'),'restore');run('actions.confirmRestore()');assert.equal(run('db.theme'),'#8b5cf6');assert.equal(run('db.weeks.length'),2);assert.equal(run('screen'),'home');
c=makeContext();assert.equal(run('db.theme'),'#8b5cf6');assert.equal(run('db.weeks.length'),2);
console.log('PASS: home, duplicate, time analytics, weekly export, backup/restore, theme, prompt');

// Archive navigation and deletion, including rollback if storage fails.
run('actions.home()');assert.ok(root.innerHTML.includes('هفته آزمایشی'));assert.ok(root.innerHTML.includes('کپی'));assert.ok(root.innerHTML.includes('افزودن هفته'));
run('actions.open(1);actions.back()');assert.equal(run('screen'),'home');assert.ok(root.innerHTML.includes('هفته آزمایشی'));assert.ok(root.innerHTML.includes('کپی'));
run('actions.askDeleteWeek(1);actions.cancelDeleteWeek()');assert.equal(run('db.weeks.length'),2);
run('actions.askDeleteWeek(1)');fail=true;run('actions.confirmDeleteWeek()');assert.equal(run('db.weeks.length'),2);fail=false;run('actions.confirmDeleteWeek()');assert.equal(run('db.weeks.length'),1);assert.equal(run('screen'),'home');assert.equal(run('db.weeks[0].name'),'کپی');
run('actions.report()');assert.ok(root.innerHTML.includes('گزارش کل هفته‌ها'));assert.ok(root.innerHTML.includes('گزارش هر هفته'));
run('actions.formatAll(0);actions.exportAll()');assert.equal(exported.name,'NityDo-گزارش کل هفته‌ها.txt');assert.ok(exported.raw.includes('کپی'));
run('actions.formatOne(1);actions.exportSelected()');assert.equal(exported.name,'کپی.pdf');assert.ok(exported.raw.includes('تحلیل زمان'));
run('actions.formatOne(2);actions.exportSelected()');assert.equal(exported.name,'کپی.xlsx');assert.ok(JSON.parse(exported.raw).some(r=>r[0]==='خلاصه عملکرد'));
run('actions.formatOne(3);actions.exportSelected()');assert.equal(exported.name,'کپی.json');assert.equal(JSON.parse(exported.raw).weeks.length,1);
run('actions.analytics()');assert.ok(root.innerHTML.includes('بینش هوشمند هفته'));assert.ok(root.innerHTML.includes('توزیع ساعات فعالیت'));
assert.equal(run("overlap({days:[{tasks:[{time:'21:30–04:00'}]},{tasks:[{time:'03:30–05:00'}]},...blankDays().slice(2)]})"),30);
assert.equal(run("minutes({time:'25:00–07:00'})"),0);
run('actions.home();actions.askDeleteWeek(0);actions.confirmDeleteWeek()');assert.equal(run('db.weeks.length'),0);run('actions.analytics()');assert.ok(root.innerHTML.includes('هنوز هفته‌ای ثبت نشده است'));
c=makeContext();assert.equal(run('db.weeks.length'),0);assert.equal(run('screen'),'home');
console.log('PASS: archive home/back, cancel/delete/rollback, named TXT/PDF/XLSX/JSON exports, analytics, midnight overlaps and empty archive');

// 3.0: groups, independent light/dark settings, 0.5 ratings, trash restoration, social links, backups.
run('transaction(x=>{x.trash=[]})');
run('actions.groups();actions.newGroup()');put('groupName','پروژه‌ها');run('actions.saveGroup()');assert.equal(run('db.groups.length'),1);let gid=run('db.groups[0].id');
run('actions.newGroup()');put('groupName','پروژه‌ها');run('actions.saveGroup()');assert.equal(run('db.groups.length'),1);
run('actions.home();actions.filterGroup(2);actions.new()');put('name','هفته گروهی');put('date','');put('weekGroup',gid);run('actions.empty()');assert.equal(run('w().groupId'),gid);
run('day(0);actions.addTask()');put('taskTitle','مطالعه');put('startTime','08:00');put('endTime','09:00');run('actions.saveTask(-1);actions.rating()');assert.ok(root.innerHTML.includes('step="0.5"'));put('score','7.5');put('note','نیم امتیاز');run('actions.saveRating()');assert.equal(run('d().score'),7.5);
run('actions.copyTask(0)');put('copyDay','1');run('actions.confirmCopyTask()');assert.equal(run('d().tasks[0].title'),'مطالعه');assert.equal(run('d().tasks[0].done'),false);
run('actions.settings();actions.mode(0);actions.accent(10)');let dark=run('db.accents.dark');run('actions.mode(1);actions.accent(11)');let light=run('db.accents.light');assert.notEqual(dark,light);run('actions.mode(0)');assert.equal(run('db.theme'),dark);run('actions.mode(1)');assert.equal(run('db.theme'),light);
run('actions.about()');assert.ok(root.innerHTML.includes('Telegram'));assert.ok(root.innerHTML.includes('Instagram'));assert.ok(root.innerHTML.includes('YouTube'));assert.equal(run('socials[0][1]'),'https://t.me/Arsalanity');
run('actions.home();actions.askDeleteWeek(0);actions.confirmDeleteWeek()');assert.equal(run('db.weeks.length'),0);assert.equal(run('db.trash.length'),1);run('actions.trash();actions.restoreWeek(0)');assert.equal(run('db.weeks.length'),1);assert.equal(run('db.weeks[0].groupId'),gid);
run('actions.backup()');let allBackup=exported.raw;assert.equal(JSON.parse(allBackup).groups[0].id,gid);assert.equal(JSON.parse(allBackup).mode,'light');assert.equal(JSON.parse(allBackup).weeks[0].days[0].score,7.5);
run('actions.groups();actions.editGroup(0)');put('groupName','نام جدید');run('actions.saveGroup()');assert.equal(run('db.groups[0].name'),'نام جدید');run('actions.askDeleteGroup(0);actions.confirmDeleteGroup()');assert.equal(run('db.groups.length'),0);assert.equal(run('db.weeks[0].groupId'),'');
c.receiveBackup(allBackup);run('actions.confirmRestore()');assert.equal(run('db.groups[0].name'),'پروژه‌ها');assert.equal(run('db.weeks[0].groupId'),gid);assert.equal(run('db.mode'),'light');
c=makeContext();assert.equal(run('db.weeks[0].days[0].score'),7.5);assert.equal(run('db.accents.dark'),dark);assert.equal(run('db.accents.light'),light);
assert.equal(run("cleanDb({weeks:[],theme:'#8b5cf6'}).accents.dark"),'#8b5cf6');
run('actions.askDeleteWeek(0);actions.confirmDeleteWeek();actions.trash();actions.askPurge(0);actions.purgeWeek()');assert.equal(run('db.trash.length'),0);
console.log('PASS: group CRUD and association, half-point rating, copy task, separate theme palettes, recycle bin, full backup migration, about links');
// Version 4: Persian dates, variable length, actual vs planned, chronological overlap, notes and English.
run('transaction(x=>{x.weeks=[];x.groups=[];x.trash=[];x.lang="fa"})');
assert.equal(run("jalali('2026-12-21')"),'1405/09/30');
assert.deepEqual(Array.from(run("activeIndices({startDate:'2026-12-19',dayCount:5})")),[0,1,2,3,4]);
assert.deepEqual(Array.from(run("activeIndices({startDate:'2026-12-21',dayCount:3})")),[2,3,4]);
run('actions.new()');put('name','برنامه تاریخ‌دار');put('date','');put('dayCount','3');run("dateDraft='2026-12-21';actions.empty()");
assert.equal(run('w().startDate'),'2026-12-21');assert.equal(run('w().dayCount'),3);assert.equal((root.innerHTML.match(/data-action="day"/g)||[]).length,3);assert.equal(run('dateFor(w(),4)'),'2026-12-23');
run("transaction(x=>{var y=weekOf(x);y.days[2].tasks=[{title:'خواب',time:'21:30–04:00',done:true},{title:'هالینو — تدوین',time:'10:00–12:00',done:true},{title:'هالینو — فروش',time:'11:30–13:00',done:false}];y.days[3].tasks=[{title:'ورزش',time:'03:30–04:30',done:true}];y.days[2].note='یادداشت تست';y.days[2].score=8.5})");
assert.equal(run('analysisData(w(),false).overlap'),60);assert.equal(run('analysisData(w(),true).overlap'),30);
assert.equal(run('analysisData(w(),true).rows.find(x=>x.name==="هالینو").value'),120);
run('actions.weekStats();actions.analyticsDone()');assert.ok(root.innerHTML.includes('فعالیت‌های انجام‌شده'));assert.ok(root.innerHTML.includes('بیشترین فعالیت اصلی: هالینو'));
run('actions.notes()');assert.ok(root.innerHTML.includes('یادداشت تست'));run('actions.openNote(0)');assert.ok(root.innerHTML.includes('1405/09/30'));
run('actions.langEn()');assert.equal(run('db.lang'),'en');assert.equal(run("localize('تنظیمات نوتیفیکیشن')"),'Notification settings');run('actions.home()');assert.ok(root.innerHTML.includes('Week archive'));
assert.equal(run("parse('Monday\\n08:00-09:00 | Study').days[2].tasks.length"),1);
run('actions.guide()');assert.ok(root.innerHTML.includes('User guide'));assert.equal((root.innerHTML.match(/<details class="guideChapter">/g)||[]).length,5);
assert.equal(run('GUIDE_DATA.reduce((n,g)=>n+g.lessons.length,0)'),32);assert.ok(root.innerHTML.includes('Copy formatting prompt'));run('actions.aboutGuide()');assert.ok(root.innerHTML.includes('@Arsalanity'));run('actions.back()');assert.ok(root.innerHTML.includes('User guide'));run('actions.mode(2)');assert.equal(run('db.mode'),'future');assert.equal(run('db.theme'),'#51e8ff');run('actions.accent(2)');assert.equal(run('cleanDb(JSON.parse(JSON.stringify(db))).accents.future'),'#75f0a1');run('actions.mode(0);actions.mode(2)');assert.equal(run('db.theme'),'#75f0a1');run('actions.mode(0)');run('actions.langFa()');run('actions.home();actions.open(0);actions.moveOne()');put('targetGroup','');run('actions.commitMove()');assert.equal(run('w().groupId'),'');
console.log('PASS: dated plans, Persian dates, truncated ranges, checked-only analysis, actual overlaps, notes, language, guide');
// Nitico-specific data and UI-independent tests.
assert.equal(run("nitTask({title:'Training',kind:'checklist',steps:[{title:'Warmup',done:true},{title:'Practice',done:false}]},false).done"),false);
assert.equal(run("nitTask({title:'Training',kind:'checklist',steps:[{title:'Warmup',done:true}]},false).done"),true);
assert.equal(run("nitTask({title:'Training',kind:'instruction',done:true},false).done"),false);
assert.equal(run("nitTask({title:'Training',kind:'checklist',steps:[{title:'Warmup',done:true}]},true).steps[0].done"),false);
assert.equal(run("nitGroupPath('c',[{id:'p',name:'Training'},{id:'c',name:'Week 1',parentId:'p'}])"),'Training / Week 1');
assert.equal(run("nitDesc('c','p',[{id:'p'},{id:'c',parentId:'p'}])"),true);
run("var nitTestRule=nitRule({id:'test-cycle',name:'Shifts',anchor:'2026-12-19',phases:[{title:'Morning',days:2,start:'08:00',end:'16:00'},{title:'Night',days:2,start:'20:00',end:'08:00'},{title:'Rest',days:4,skip:true}]});var nitTestDb={weeks:[],groups:[],cycles:[nitTestRule]};");
assert.equal(run("nitPhaseAt(nitTestRule,'2026-12-21').title"),'Night');
assert.equal(run("nitPhaseAt(nitTestRule,'2026-12-27').title"),'Morning');
assert.equal(run("nitGenerate(nitTestDb,nitTestRule,'2026-12-19',16)"),8);
assert.equal(run("nitGenerate(nitTestDb,nitTestRule,'2026-12-19',16)"),0);
assert.equal(run("nitTestDb.weeks.reduce((a,w)=>a+w.days.flatMap(d=>d.tasks).length,0)"),8);
run("var ptest=nitPacket([w()]);ptest.weeks[0].id='incoming-test';ptest.weeks[0].days[0].note='private';ptest.weeks[0].days[0].score=9;");
const oldCount=run('db.weeks.length');run('receiveBackup(JSON.stringify(ptest));actions.nitImportConfirm()');assert.equal(run('db.weeks.length'),oldCount+1);
assert.equal(run('db.weeks[0].days[0].note'),'');assert.equal(run('db.weeks[0].days[0].score'),null);
run('receiveBackup(JSON.stringify(ptest));actions.nitImportConfirm()');assert.equal(run('db.weeks.length'),oldCount+1);
assert.equal(run("cleanDb(JSON.parse(JSON.stringify(db))).weeks[0].importKey"),run('db.weeks[0].importKey'));
assert.equal(run("nitMeasured({days:[{tasks:[{title:'notes',kind:'instruction'},{title:'work',kind:'checklist'}]}]}).days[0].tasks.length"),1);
console.log('PASS: nested groups, checklist reset, instructions, recurring 2/2/4 shifts, non-destructive private plan import and duplicate prevention');
