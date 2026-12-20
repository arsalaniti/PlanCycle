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
