/* Pink Life free enhancements: birthday, calendar events, self-care, focus, letters, achievements, search and weekly review. */
(function(){
'use strict';
window.PinkLifePremiumActive=true;
window.requirePinkPremium=()=>true;
const $=id=>document.getElementById(id);
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??f}catch(e){return f}};
const write=(k,v)=>localStorage.setItem(k,JSON.stringify(v));
const name=()=>localStorage.getItem('pink_life_user_name_v2')||'دوست من';
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const jalali=d=>{const p=new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn',{year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d),o={};p.forEach(x=>o[x.type]=x.value);return o};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function updateSpecialDayList(){
 const w=$('specialDayList');if(!w)return;
 const list=(db.specialDays||[]).filter(x=>x.date===calendarSelected);
 w.innerHTML=list.map(x=>'<div class="item"><div class="grow"><b>'+esc(x.title)+'</b><small>'+esc(x.note||'روز خاص')+'</small></div><button class="actions" type="button" onclick="deletePinkSpecialDay('+x.id+')">حذف</button></div>').join('')||'<div class="empty">برای این روز مناسبتی ثبت نشده.</div>';
}
window.addPinkSpecialDay=function(){
 const title=$('specialDayTitle')?.value.trim(),date=window.fromPersianDate?.($('specialDayDate')?.value),note=$('specialDayNote')?.value.trim()||'';
 if(!title||!date){alert('عنوان و تاریخ معتبر روز خاص را وارد کن.');return}
 db.specialDays=Array.isArray(db.specialDays)?db.specialDays:[];
 db.specialDays.unshift({id:Date.now(),title,date,note});persist();
 $('specialDayTitle').value='';$('specialDayDate').value='';$('specialDayNote').value='';
 if(window.renderCalendar)window.renderCalendar();updateSpecialDayList();
};
window.deletePinkSpecialDay=id=>{db.specialDays=(db.specialDays||[]).filter(x=>x.id!==id);persist();if(window.renderCalendar)window.renderCalendar();updateSpecialDayList()};
if(window.calendarChoose){const old=window.calendarChoose;window.calendarChoose=d=>{old(d);updateSpecialDayList()}}
function showBirthday(){
 const b=localStorage.getItem('pink_life_birthday_v1');if(!b)return;
 const a=jalali(new Date(b+'T12:00:00')),t=jalali(new Date()),card=$('birthdayGreetingCard');
 if(a.month===t.month&&a.day===t.day&&card){
  card.style.display='block';
  card.innerHTML='<div style="font-size:42px">🎂🎈🎁</div><h2 style="margin:8px 0">تولدت مبارک '+esc(name())+'! 💗</h2><p style="line-height:2">امروز روز توئه. پینک لایف برات سالی پر از آرامش، اتفاق‌های قشنگ و آرزوهای برآورده‌شده آرزو می‌کنه. 🌸</p>';
 }
 scheduleBirthday(b).catch(()=>{});
}
async function scheduleBirthday(b){
 const cap=window.Capacitor,plugin=cap?.Plugins?.LocalNotifications;
 if(!plugin||!cap.isNativePlatform?.())return;
 const bp=jalali(new Date(b+'T12:00:00'));let next=null;
 for(let i=0;i<370;i++){const d=new Date();d.setHours(9,0,0,0);d.setDate(d.getDate()+i);const p=jalali(d);if(p.month===bp.month&&p.day===bp.day&&d.getTime()>Date.now()){next=d;break}}
 if(!next)return;
 let permission=await plugin.checkPermissions();
 if(permission.display!=='granted')permission=await plugin.requestPermissions();
 if(permission.display!=='granted')return;
 await plugin.cancel({notifications:[{id:880101}]});
 const now=new Date();
 if(next.toDateString()===now.toDateString()&&next.getTime()<=now.getTime())next=new Date(now.getTime()+15000);
 await plugin.schedule({notifications:[{id:880101,title:'تولدت مبارک 🎂',body:'پینک لایف برات یک سال پر از اتفاق‌های قشنگ آرزو می‌کنه، '+name()+' عزیز 💗',schedule:{at:next,allowWhileIdle:true}}]});
}
if($('profileSave')){const oldSave=$('profileSave').onclick;$('profileSave').onclick=()=>{oldSave?.();setTimeout(showBirthday,100)}}
showBirthday();
const missions=['ده دقیقه به خودت و آرامشت اختصاص بده.','یک کار کوچک عقب‌افتاده را تمام کن.','به کسی که دوستش داری پیام بده.','یک لیوان آب بنوش و کمی کش‌وقوس بیا.','پنج دقیقه محیط اطرافت را مرتب کن.','یک قدم کوچک برای یکی از هدف‌هایت بردار.','سه چیزی را که بابتشان قدردانی می‌کنی بنویس.'];
function renderMission(){const d=todayISO(),i=[...d].reduce((n,c)=>n+c.charCodeAt(0),0)%missions.length,done=localStorage.getItem('pink_life_mission_done')===d;if($('dailyMissionText'))$('dailyMissionText').textContent=missions[i];if($('dailyMissionDone')){$('dailyMissionDone').textContent=done?'امروز انجامش دادی 💗':'انجام شد 💗';$('dailyMissionDone').disabled=done}}
$('dailyMissionDone')?.addEventListener('click',()=>{localStorage.setItem('pink_life_mission_done',todayISO());renderMission()});
const care=['آب کافی نوشیدم 💧','کمی حرکت یا پیاده‌روی داشتم 🌿','به اندازه کافی استراحت کردم ☁️','یک وعده غذای مناسب خوردم 🍓','چند دقیقه از صفحه‌نمایش فاصله گرفتم 🌷','با خودم مهربان بودم 💗'];
function renderSelfcare(){const d=todayISO(),state=read('pink_life_selfcare_v1',{}),done=state[d]||[];if(!$('selfcareItems'))return;$('selfcareItems').innerHTML=care.map((x,i)=>'<label class="item"><input type="checkbox" class="check" '+(done.includes(i)?'checked':'')+' data-care="'+i+'"><span class="grow">'+x+'</span></label>').join('');$('selfcareProgress').textContent=done.length+' از '+care.length+' مورد انجام شده';$('selfcareItems').querySelectorAll('[data-care]').forEach(c=>c.addEventListener('change',()=>{const a=read('pink_life_selfcare_v1',{}),v=new Set(a[d]||[]);c.checked?v.add(+c.dataset.care):v.delete(+c.dataset.care);a[d]=[...v];write('pink_life_selfcare_v1',a);renderSelfcare()}))}
let focusRemain=25*60,focusTotal=25*60,focusTimer=null;
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function renderFocus(){if($('focusClock'))$('focusClock').textContent=clock(focusRemain);if($('focusRing'))$('focusRing').style.setProperty('--deg',((focusTotal-focusRemain)/Math.max(1,focusTotal))*360+'deg')}
function focusHistory(){const w=$('focusHistory');if(!w)return;const a=read('pink_life_focus_history_v1',[]);w.innerHTML=a.slice(0,20).map(x=>'<div class="item"><div class="grow"><b>'+x.minutes+' دقیقه تمرکز</b><small>'+x.date+'</small></div></div>').join('')||'<div class="empty">هنوز جلسه‌ای ثبت نشده.</div>'}
function focusFinish(){clearInterval(focusTimer);focusTimer=null;const a=read('pink_life_focus_history_v1',[]);a.unshift({date:todayISO(),minutes:Math.round(focusTotal/60)});write('pink_life_focus_history_v1',a);if($('focusStatus'))$('focusStatus').textContent='آفرین! جلسه تمرکزت کامل شد 🌟';focusHistory()}
$('focusStart')?.addEventListener('click',()=>{if(focusTimer)return;if(focusRemain<=0)focusRemain=focusTotal;focusTimer=setInterval(()=>{focusRemain--;renderFocus();if(focusRemain<=0)focusFinish()},1000);$('focusStatus').textContent='تمرکز شروع شد. اعلان‌ها را کنار بگذار 💗'});
$('focusPause')?.addEventListener('click',()=>{clearInterval(focusTimer);focusTimer=null;if($('focusStatus'))$('focusStatus').textContent='جلسه مکث شد.'});
$('focusReset')?.addEventListener('click',()=>{clearInterval(focusTimer);focusTimer=null;focusTotal=Math.max(1,Math.min(180,+$('focusMinutes').value||25))*60;focusRemain=focusTotal;renderFocus();$('focusStatus').textContent='آماده‌ای برای شروع دوباره.'});
$('focusMinutes')?.addEventListener('change',()=>$('focusReset')?.click());
function renderLetters(){const a=read('pink_life_future_letters_v1',[]),d=todayISO(),w=$('futureLetterList');if(!w)return;w.innerHTML=a.slice().sort((x,y)=>x.date.localeCompare(y.date)).map(x=>{const open=x.date<=d;return '<div class="item"><div class="grow"><b>'+esc(x.title||'نامه بدون عنوان')+'</b><small>'+(open?'🔓 قابل خواندن':'🔒 باز می‌شود در '+(window.toPersianDate?toPersianDate(x.date):x.date))+'</small>'+(open?'<p style="white-space:pre-wrap;line-height:1.9">'+esc(x.text)+'</p>':'')+'</div></div>'}).join('')||'<div class="empty">هنوز نامه‌ای برای آینده ننوشتی.</div>'}
$('futureLetterSave')?.addEventListener('click',()=>{const title=$('futureLetterTitle').value.trim(),text=$('futureLetterText').value.trim(),date=window.fromPersianDate?.($('futureLetterDate').value);if(!text||!date||date<=todayISO()){alert('متن نامه و تاریخ آینده معتبر را وارد کن.');return}const a=read('pink_life_future_letters_v1',[]);a.push({id:Date.now(),title,text,date});write('pink_life_future_letters_v1',a);$('futureLetterTitle').value='';$('futureLetterText').value='';$('futureLetterDate').value='';renderLetters()});
function renderAchievements(){const w=$('achievementList');if(!w)return;const ticks=Object.values(db.checks||{}).filter(Boolean).length,goals=(db.goals||[]).filter(x=>x.target&&x.progress>=x.target).length,journals=Object.keys(db.journals||{}).length,focus=read('pink_life_focus_history_v1',[]).reduce((n,x)=>n+x.minutes,0),a=[['🌱','اولین قدم',ticks>=1],['🌷','هفت ثبت عادت',ticks>=7],['🏅','سی ثبت عادت',ticks>=30],['📔','نویسنده خاطره‌ها',journals>=5],['🎯','هدف به ثمر رسیده',goals>=1],['⏱️','یک ساعت تمرکز',focus>=60],['👑','صد ثبت عادت',ticks>=100]];w.innerHTML=a.map(x=>'<div class="card" style="text-align:center;opacity:'+(x[2]?1:.45)+'"><div style="font-size:32px">'+x[0]+'</div><b>'+x[1]+'</b><small style="display:block;margin-top:6px">'+(x[2]?'به دست آمده':'هنوز در مسیر')+'</small></div>').join('')}
function renderSearch(){const q=($('globalSearchInput')?.value||'').trim().toLowerCase(),w=$('globalSearchResults');if(!w)return;if(!q){w.innerHTML='<div class="empty">برای جست‌وجو، یک کلمه بنویس.</div>';return}const out=[],add=(type,title,detail,page)=>{if((title+' '+detail).toLowerCase().includes(q))out.push({type,title,detail,page})};(db.habits||[]).forEach(x=>add('عادت',x.name,'','habits'));(db.tasks||[]).forEach(x=>add('کار',x.name,x.date,'tasks'));(db.goals||[]).forEach(x=>add('هدف',x.name,'','goals'));Object.entries(db.journals||{}).forEach(([d,t])=>add('یادداشت',String(t),d,'journal'));(db.specialDays||[]).forEach(x=>add('روز خاص',x.title,x.date+' '+(x.note||''),'calendar'));(db.readings||[]).forEach(x=>add('کتاب',x.book,x.date+' '+x.pages+' صفحه','reading'));(db.expenses||[]).forEach(x=>add('هزینه',x.title,x.date+' '+x.amount+' تومان','expenses'));Object.entries(db.moods||{}).forEach(([d,x])=>add('حال‌وهوا',x.mood,d+' '+(x.note||''),'mood'));read('pink_life_future_letters_v1',[]).forEach(x=>add('نامه آینده',x.title,x.text,'letters'));w.innerHTML=out.slice(0,40).map(x=>'<button class="item" type="button" style="text-align:right" data-search-page="'+x.page+'"><span class="pill">'+x.type+'</span><span class="grow"><b>'+esc(x.title)+'</b><small>'+esc(x.detail)+'</small></span></button>').join('')||'<div class="empty">چیزی پیدا نشد.</div>';w.querySelectorAll('[data-search-page]').forEach(b=>b.addEventListener('click',()=>window.go?.(b.dataset.searchPage)))}
$('globalSearchInput')?.addEventListener('input',renderSearch);
function weeklyReport(){const w=$('weeklyLifeReportContent');if(!w)return;const d=new Date();d.setDate(d.getDate()-6);const since=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),tasks=db.tasks.filter(x=>x.date>=since&&x.done).length,moods=Object.keys(db.moods||{}).filter(x=>x>=since).length,focus=read('pink_life_focus_history_v1',[]).filter(x=>x.date>=since).reduce((n,x)=>n+x.minutes,0),expenses=db.expenses.filter(x=>x.date>=since).reduce((n,x)=>n+(+x.amount||0),0);w.innerHTML='<div class="grid"><div class="card"><small>کارهای تکمیل‌شده</small><h2>'+fa(tasks)+'</h2></div><div class="card"><small>روزهای ثبت حال</small><h2>'+fa(moods)+'</h2></div><div class="card"><small>دقایق تمرکز</small><h2>'+fa(focus)+'</h2></div><div class="card"><small>هزینه‌ها</small><h2>'+fa(expenses)+' تومان</h2></div></div>'}
function applyTheme(name){
 const root=document.documentElement;
 const palettes={
  'premium-desert':['#f3e7d4','#fff8ed','#b77b3f','#493322','#684322'],
  'premium-forest':['#14251f','#20372e','#b7c98a','#edf0dc','#e4e9c9'],
  'premium-noir':['#171719','#252528','#d6b46a','#f2eee5','#f0d99f'],
  'premium-cyber':['#171329','#282044','#ed69c7','#f5edff','#9cecff'],
  'premium-ice':['#e8f4f8','#fbfeff','#4b91ad','#233d4a','#245a70'],
  'premium-academia':['#29221e','#39302a','#c59a70','#f0e4d3','#e2c29e'],
  'premium-terracotta':['#f1dfd4','#fff4ed','#b85e45','#4a3028','#713d30'],
  'premium-citrus':['#f2f0d8','#fffde9','#8b9b35','#39401f','#53631d'],
  'premium-orchid':['#eee5f2','#fff9ff','#9864a9','#392b40','#684477'],
  'premium-oceanic':['#101f32','#1a3048','#54b8c5','#e4f4f7','#9be2e8']
 };
 const p=palettes[name];if(p){root.dataset.theme=name;['--bg','--paper','--rose','--ink','--deep'].forEach((k,i)=>root.style.setProperty(k,p[i]));root.style.setProperty('--pink',p[2]);root.style.setProperty('--pink2',p[2]+'22');root.style.setProperty('--line',p[2]+'44');root.style.setProperty('--muted','#a9a2ad');root.style.setProperty('--shadow','0 12px 30px #0002')}
 else{root.removeAttribute('style');root.dataset.theme=name}
 localStorage.setItem('pink_life_theme',name);document.querySelectorAll('.theme-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===name));
}
document.querySelectorAll('.theme-choice[data-theme]').forEach(b=>b.addEventListener('click',()=>applyTheme(b.dataset.theme)));
const active=localStorage.getItem('pink_life_theme')||'signature';applyTheme(active);
document.getElementById('nav')?.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(!b)return;const p=b.dataset.page;if(p==='selfcare')renderSelfcare();if(p==='focus'){renderFocus();focusHistory()}if(p==='letters')renderLetters();if(p==='achievements')renderAchievements();if(p==='search')renderSearch();if(p==='reports')weeklyReport();if(p==='calendar')updateSpecialDayList()});
if(window.renderPremiumInsights)window.renderPremiumInsights();if(window.renderCalendar)window.renderCalendar();if(window.renderRoutines)window.renderRoutines();
window.PinkLifeRenderers={selfcare:renderSelfcare,focus:()=>{renderFocus();focusHistory()},letters:renderLetters,achievements:renderAchievements,search:renderSearch};
renderMission();weeklyReport();showBirthday();
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){showBirthday();renderMission()}});
})();
