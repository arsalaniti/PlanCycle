const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2]||require('node:path').join(__dirname,'index.html');
const code=fs.readFileSync(file,'utf8').match(/<script>([\s\S]+)<\/script>/)[1];
let saved='',fail=false,fields={},native={load:()=>saved,save:v=>{if(fail)return false;saved=v;return true}},root={innerHTML:'',prepend(n){fields.err=n}};
function makeContext(){fields={app:root};const document={getElementById(id){return fields[id]||null},createElement(){return {scrollIntoView(){},setAttribute(){}}},addEventListener(){}};let window={PlanCycleStore:native,scrollTo(){},get localStorage(){throw Error('disabled')}};const context=vm.createContext({document,window,console,get localStorage(){throw Error('disabled')}});vm.runInContext(code,context);return context}
let c=makeContext();const run=s=>vm.runInContext(s,c);const put=(id,value)=>fields[id]={value,scrollIntoView(){}};
run('newWeek()');put('name','هفته آزمایشی');put('date','');run('actions.empty()');assert.equal(run('db.weeks.length'),1);assert.equal(run('w().days.length'),7);assert.equal((root.innerHTML.match(/data-action="day"/g)||[]).length,7);
run('day(0); taskEditor(-1)');put('taskTitle','باشگاه');put('taskTime','۰۶:۰۰–۰۸:۰۰');run('actions.saveTask(-1)');assert.equal(run('d().tasks[0].time'),'06:00–08:00');
run('taskEditor(-1)');put('taskTitle','نماز');put('taskTime','');run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),2);
run('transaction(x=>weekOf(x).days[0].tasks[0].done=true);taskEditor(0)');put('taskTitle','باشگاه و حمام');put('taskTime','06:00–08:00');run('actions.saveTask(0)');assert.equal(run('d().tasks[0].done'),true);
run('rating()');put('score','8');put('note','عالی');run('actions.saveRating()');assert.equal(run('d().score'),8);run('actions.askDelete(1);actions.deleteTask(1)');assert.equal(run('d().tasks.length'),1);
run('importScreen(false)');put('raw','به نام خدا\n**شنبه**\n۰۴:۰۰ تا ۰۵:۳۰ | هالینو\nیکشنبه\n- دانشگاه\n| 12:00–13:00 | ناهار |');run('previewImport()');assert.equal(run('pending.parsed.count'),3);run('actions.commitImport();day(1)');assert.equal(run('d().tasks.length'),2);run('taskEditor(-1)');put('taskTitle','خرابی ذخیره');put('taskTime','');fail=true;run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),2);assert.ok(fields.err.textContent.includes('ذخیره انجام نشد'));fail=false;run('actions.saveTask(-1)');assert.equal(run('d().tasks.length'),3);
c=makeContext();assert.equal(run('db.weeks.length'),1);run('day(0)');assert.equal(run('d().tasks[1].title'),'باشگاه و حمام');assert.equal(run('d().tasks[1].done'),true);assert.equal(run('d().score'),8);
// Parser: Markdown tables with a day column, Persian numerals, arrows, ZWNJs, and no time.
assert.equal(run("parse('سه‌شنبه\\n| ۰۸:۳۰–۰۹:۰۰ | غذا |\\n| چهارشنبه | 13:00 | پروژه |\\nتمرین').count"),3);
console.log('PASS: native store with localStorage unavailable; empty week; seven days; add/edit/delete; rating; import; rollback/retry; reload; Persian parser');
