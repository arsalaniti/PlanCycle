const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const html=fs.readFileSync(process.argv[2],'utf8'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'nitydo-ui-'));
const shim='<script>var savedData="",openedSocial=-1,exportedFile=null,uiErrors=[],permissionState={permission:false,exact:false,dnd:false,volume:3,max:7},permissionRequests=0,testAlerts=0;window.addEventListener("error",e=>uiErrors.push(e.message));window.PlanCycleStore={load:()=>savedData,save:v=>{savedData=v;return true},copy:p=>{},exportFile:(name,raw)=>{exportedFile={name,raw}},openSocial:i=>{openedSocial=i},chrome:v=>{},reminderStatus:()=>JSON.stringify(permissionState),requestNotify:()=>permissionRequests++,testNotification:()=>testAlerts++,requestExact:()=>{},haptic:()=>{}};</script>';
const script=`<script>
function check(c,m){if(!c)throw Error(m)}
function click(a,i){var q='button[data-action="'+a+'"]'+(i==null?'':'[data-index="'+i+'"]'),b=document.querySelector(q);if(!b)throw Error('missing '+q);b.click()}
function put(id,v){var e=document.getElementById(id);if(!e)throw Error('missing '+id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}));}
try{
 click('groups');click('newGroup');put('groupName','پروژه الف');click('saveGroup');click('home');
 click('filterGroup',2);click('new');put('name','هفته نمونه');click('empty');check(db.weeks[0].groupId===db.groups[0].id,'group saved');
 click('day',0);click('addTask');put('taskTitle','هالینو — تدوین');put('startTime','08:00');put('endTime','10:00');click('saveTask');check(d().tasks.length===1,'task saved');
 document.querySelector('[data-toggle]').click();check(d().tasks[0].done,'checkbox');click('rating');check(document.getElementById('score').step==='0.5','half rating');put('score','7.5');click('saveRating');check(d().score===7.5,'rating saved');
 click('editTask',0);click('copyTask',0);put('copyDay','1');click('confirmCopyTask');check(d().tasks.length===1&&!d().tasks[0].done,'copy task');
 click('home');check(document.querySelector('.archive-open').textContent.includes('هفته نمونه'),'home archive');
 click('analytics');check(document.querySelector('.chart')&&document.querySelector('.ring'),'analytics');
 click('report');click('formatOne',0);click('exportSelected');check(exportedFile.name==='هفته نمونه.txt','named report');
 click('settings');click('mode',1);check(document.documentElement.getAttribute('data-mode')==='light','light theme');click('accent',11);var light=db.theme;click('mode',0);click('accent',4);check(db.theme!==light,'independent themes');click('mode',1);check(db.theme===light,'theme saved');click('about');click('social',2);check(openedSocial===2,'social');
 click('home');click('askDeleteWeek',0);click('confirmDeleteWeek');check(db.trash.length===1&&db.weeks.length===0,'trash');click('trash');click('restoreWeek',0);check(db.weeks.length===1&&db.trash.length===0,'restore week');
 click('home');click('open',0);click('metadata');click('toggleCalendar');check(document.querySelector('.calendarGrid'),'Persian calendar');click('chooseDate',0);put('dayCount','7');click('saveMetadata');check(w().startDate&&w().dayCount===7,'dated metadata');
 click('home');click('bulkMode');document.querySelector('[data-week-select]').click();click('bulkMove');put('targetGroup',db.groups[0].id);click('commitMove');check(db.weeks[0].groupId===db.groups[0].id,'bulk move');
 click('analytics');click('analyticsDone');check(document.querySelector('.switchtabs .selected').textContent.includes('انجام‌شده'),'completed tab');
 click('settings');click('guide');check(document.querySelectorAll('details').length===4,'guide sections');document.querySelector('summary').click();check(document.querySelector('details').open,'guide expands');
 click('settings');check(document.querySelector('.notificationEntry')&&document.querySelector('.notificationEntry').parentElement.id==='app','prominent notification entry');click('notifications');check(document.getElementById('notifyEnabled')&&document.getElementById('hapticLevel')&&document.querySelectorAll('.notifySection').length===4,'notification settings');click('requestNotify');check(permissionRequests===1,'native permission request');permissionState.permission=true;notificationPermissionGranted();check(db.notify.enabled&&document.getElementById('notifyEnabled').checked,'permission enables reminders');click('testNotification');check(testAlerts===1,'test alert bridge');click('home');check(document.querySelector('.datecard .weekday').textContent.includes(DAY_EN[weekdayIndex(isoDate(new Date()))]),'full English day');check(document.querySelector('.notificationEntry'),'exact reminder shortcut');permissionState.exact=true;click('home');check(!document.querySelector('.notificationEntry'),'no redundant permission shortcut');
 click('settings');click('language');click('langEn');check(document.documentElement.dir==='ltr'&&document.querySelector('h1').textContent==='Settings','English direction');click('home');check(document.querySelector('h1').textContent==='Week archive','English home');check(document.querySelector('.datecard .weekday').textContent===DAY_EN[weekdayIndex(isoDate(new Date()))],'English full day without repetition');click('settings');click('language');click('langFa');check(document.documentElement.dir==='rtl','Persian direction');
 check(uiErrors.length===0,'JS errors: '+uiErrors.join(';'));document.body.setAttribute('data-ui-tests','pass');
}catch(e){document.body.setAttribute('data-ui-tests','fail');document.body.appendChild(document.createTextNode('UI_TEST_ERROR: '+e.message));}
</script>`;
const output=html.replace('<script>',shim+'<script>').replace('</body>',script+'</body>');
const file=path.join(dir,'test.html');fs.writeFileSync(file,output);
const candidates=['google-chrome','google-chrome-stable','chromium','chromium-browser'];let chrome=candidates.find(c=>cp.spawnSync('which',[c]).status===0);
if(!chrome){console.error('No Chrome available for UI tests');process.exit(1)}
const result=cp.spawnSync(chrome,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--user-data-dir='+path.join(dir,'profile'),'--window-size=390,844','--dump-dom','file://'+file],{encoding:'utf8',timeout:60000,maxBuffer:16*1024*1024});
if(result.status!==0||!/<body[^>]*data-ui-tests="pass"/.test(result.stdout)){console.error(result.stderr?.slice(-2000));console.error(result.stdout?.match(/UI_TEST_ERROR: [^<]+(?=<)/g)?.slice(-2));process.exit(1)}
console.log('PASS: real mobile-width Chromium DOM interactions for groups, task, rating, copy, reports, themes, socials, trash and restore');
