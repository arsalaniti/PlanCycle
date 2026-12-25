const assert=require('node:assert/strict'),C=require('../app/src/main/assets/core.js');
const base='2026-12-24';assert.equal(C.parseDate('۱۴۰۵/۱۰/۰۳'),base);assert.equal(C.parseDate('2026/12/24'),base);assert.equal(C.parseDate('2026-02-30'),'');assert.equal(C.clock('۰۸:۳۰'),'08:30');assert.equal(C.clock('8:30 pm'),'20:30');assert.equal(C.duration({start:'21:30',end:'04:00'}),390);
let d=C.fresh();let p=C.plan({name:'Test',start:base,length:30});d.plans.push(p);assert.equal(p.days.length,30);let t=C.task({title:'Workout',start:'09:00',end:'10:00',kind:'checklist',steps:[{title:'Warmup'},{title:'Main'}],category:'Sport',actual:40}),i=C.task({title:'Instruction',start:'09:30',end:'12:00',kind:'instruction'});p.days[0].tasks.push(t,i,C.task({title:'Work',start:'09:30',end:'10:30'}));let a=C.analysis(C.rows(d,base,base));assert.equal(a.planned,270);assert.equal(a.overlap,90);assert.equal(a.actual,40);assert.equal(a.total,3);
C.toggle(d,t.id,true);assert(t.steps.every(s=>s.done));assert.equal(C.analysis(C.rows(d,base,base)).done,60);
let dup=C.duplicate(p,C.add(base,30));assert.notEqual(dup.id,p.id);assert.equal(dup.days[0].tasks[0].done,false);assert.equal(dup.days[0].tasks[0].actual,null);assert.equal(dup.days[0].tasks[0].steps[0].done,false);
let parse=C.parse('PLAN: Sample\nSTART: ۱۴۰۵/۱۰/۰۳\nDAYS: 30\nDAY 1 | #کار\n۰۸:۰۰-۰۹:۳۰ | Test | #focus | @work\n  DETAIL: description\n  STEP: one\n  STEP: two\nDAY 30\nLast task');assert.equal(parse.plan.start,base);assert.equal(parse.plan.length,30);assert.equal(parse.count,2);assert.equal(parse.plan.days[0].tasks[0].steps.length,2);assert.equal(parse.plan.days[0].tasks[0].category,'work');assert.equal(parse.plan.days[29].tasks.length,1);assert.equal(parse.errors.length,0);
let legacy=C.normalize({weeks:[{id:'w',name:'Old',startDate:'2026-12-24',dayCount:7,days:Array.from({length:7},(_,i)=>({tasks:[{title:'day'+i,time:'04:00–05:00'}]}))}],groups:[]});assert.equal(legacy.plans[0].days[0].tasks[0].title,'day5');
let packet=C.packet(d,[p],false);assert.equal(packet.plans[0].days[0].tasks[0].done,false);assert.equal(packet.plans[0].days[0].tasks[0].actual,null);let into=C.fresh();assert.equal(C.merge(into,packet),1);assert.equal(C.merge(into,packet),0);assert.equal(into.plans[0].days[0].tasks[0].steps.length,2);
let c={id:'c',name:'Shift',anchor:base,groupId:'',phases:[C.phase({title:'Morning',days:2,start:'08:00',end:'16:00'}),C.phase({title:'Night',days:2,start:'20:00',end:'08:00'}),C.phase({title:'Rest',days:4,skip:true})],overrides:{}};assert.equal(C.shift(c,C.add(base,2)).title,'Night');assert.equal(C.shift(c,C.add(base,800)).title,'Morning');assert.equal(C.generate(into,c,base,16),8);assert.equal(C.generate(into,c,base,16),0);c.overrides[base]={title:'Leave',days:1,skip:true};assert.equal(C.shift(c,base).title,'Leave');
let rt=C.task({title:'Repeat',repeat:'daily',start:'10:00',end:'11:00'});p.days[0].tasks.push(rt);C.toggle(d,rt.id,true);assert(C.rows(d,C.add(base,1),C.add(base,1)).some(r=>r.t.title==='Repeat'));C.toggle(d,rt.id,false);C.toggle(d,rt.id,true);assert.equal(C.rows(d,C.add(base,1),C.add(base,1)).filter(r=>r.t.title==='Repeat').length,1);
assert(C.ics([p]).includes('BEGIN:VEVENT'));assert(C.textPlan([p]).includes('DAY 30'));
let serial=C.normalize(JSON.parse(JSON.stringify(d)));assert.equal(serial.plans[0].days[0].tasks[0].actual,40);assert.equal(serial.plans[0].days[0].tasks[0].done,true);
let q=C.plan({start:base,length:1,days:[{tasks:[{title:'Fixed',start:'09:00',end:'10:00',fixed:true},{title:'Flexible',start:'08:00',end:'09:00'}]}]});let b=C.fresh();b.plans.push(q);assert.equal(C.reschedule(b,base,540)[0].start,'10:00');
console.log('PASS: calendar conversion, 30-day plans, time math, overlap, checklist, legacy migration, structured import, privacy, de-duplication, rotation, repeat, backup, reschedule and ICS');
let tests=0;
for(let y=1399;y<=1410;y++)for(let m=1;m<=12;m++)for(let d0 of [1,15,29,30,31]){let dt=C.parseDate(y+'/'+m+'/'+d0);if(dt){assert.equal(C.parseDate(C.dateInput(dt,'fa')),dt);tests++}}
for(let rule of ['daily','weekly','monthly','weekdays'])for(let next of ['', 'daily','weekly','monthly','weekdays'])for(let anchor of ['2026-12-25','2027-01-31','2028-02-29']){
 let x=C.fresh(),t=C.task({title:'Repeated',steps:['first','second']});x.inbox.push(t);C.move(x,t.id,anchor,'','',false);C.setRepeat(x,t.id,rule,'future','en',anchor);let initial=C.rows(x,anchor,C.add(anchor,60));assert(initial.length>1);C.reconcile(x,anchor);assert.equal(C.rows(x,anchor,C.add(anchor,60)).length,initial.length);
 C.setRepeat(x,t.id,next,'future','en',anchor);let results=C.rows(x,anchor,C.add(anchor,60));let dates=results.map(r=>r.date);assert.equal(new Set(dates).size,dates.length);
 if(!next)assert.equal(results.length,1);else for(let r of results.filter(r=>r.date!==anchor))assert(C.recurringOn(x.series.at(-1),r.date));
 assert(x.plans.filter(p=>p.auto!=='series').length<=1);let saved=C.normalize(C.clone(x));C.reconcile(saved,anchor);assert.equal(C.rows(saved,anchor,C.add(anchor,60)).length,results.length);tests++;
}
{
 let x=C.fresh(),t=C.task({title:'Move'});x.inbox.push(t);C.move(x,t.id,'2026-12-25');let first=x.plans[0].id;x.groups.push({id:'g',name:'Work'});C.move(x,t.id,'2026-12-25','','g');assert(!x.plans.some(p=>p.id===first));assert.equal(C.locate(x,t.id).p.groupId,'g');C.move(x,t.id,'2026-12-26');assert.equal(C.locate(x,t.id).date,'2026-12-26');C.deleteTask(x,t.id);assert.equal(x.plans.length,0);C.restoreTask(x,0);assert.equal(C.locate(x,t.id).date,'2026-12-26');tests++;
}
{
 let x=C.fresh(),t=C.task({title:'Done',repeat:'daily'});x.inbox.push(t);C.move(x,t.id,base,'','',false);C.setRepeat(x,t.id,'daily','future','en',base);let tomorrow=C.add(base,1),r=C.rows(x,tomorrow,tomorrow)[0];C.toggle(x,r.t.id,true);C.setRepeat(x,t.id,'weekly','future','en',base);assert(C.rows(x,tomorrow,tomorrow)[0].t.done);C.reconcile(x,base);assert.equal(C.rows(x,tomorrow,tomorrow).length,1);tests++;
}
console.log('PASS: '+tests+' additional calendar round-trips, recurrence transitions, duplicate prevention, move, trash and migration scenarios');

{
 let x=C.fresh(),p=C.plan({name:'report',start:base,length:1,days:[{score:8,note:'test',tasks:[{title:'A',done:true,actual:22}]}]});x.plans.push(p);let full=C.packet(x,[p],true),safe=C.packet(x,[p],false);assert.equal(full.plans[0].days[0].score,8);assert.equal(full.plans[0].days[0].tasks[0].actual,22);assert.equal(safe.plans[0].days[0].score,null);assert.equal(safe.plans[0].days[0].tasks[0].actual,null);
}
