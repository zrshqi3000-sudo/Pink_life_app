(function(){
'use strict';
const KEY='pink_life_diagnostic_log_v1', MAX=120;
let logs=[];
function stamp(){try{return new Date().toISOString()}catch(_){return ''}}
function clean(v){try{if(v instanceof Error)return (v.stack||v.message||String(v)).slice(0,1800);if(typeof v==='string')return v.slice(0,1800);return JSON.stringify(v).slice(0,1800)}catch(_){return String(v).slice(0,1800)}}
function add(type,detail){const row={time:stamp(),type,detail:clean(detail)};logs.push(row);if(logs.length>MAX)logs=logs.slice(-MAX);try{localStorage.setItem(KEY,JSON.stringify(logs))}catch(_){}}
try{const old=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(old))logs=old.slice(-MAX)}catch(_){}
add('diagnostic','گزارش‌گیر تشخیصی فعال شد؛ نسخه '+(document.title||'Pink Life'));
window.addEventListener('error',e=>add('window.error',{message:e.message,source:e.filename,line:e.lineno,column:e.colno,error:e.error}));
window.addEventListener('unhandledrejection',e=>add('unhandledrejection',e.reason));
const oldError=console.error.bind(console);
console.error=function(){add('console.error',Array.from(arguments).map(clean).join(' | '));oldError.apply(console,arguments)};
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('[data-page]');if(b)add('navigation.tap',b.getAttribute('data-page'))},true);
if(typeof window.go==='function'){
 const originalGo=window.go;
 window.go=async function(page){add('navigation.start',page);try{const result=await originalGo.apply(this,arguments);add('navigation.end',page);return result}catch(err){add('navigation.throw',{page,error:err});throw err}};
}
function report(){return 'گزارش خطای Pink Life\n'+logs.map(x=>'['+x.time+'] '+x.type+'\n'+x.detail).join('\n\n')}
const style=document.createElement('style');style.textContent='#plDiagBtn{position:fixed;z-index:2147483646;left:10px;bottom:100px;border:0;border-radius:12px;padding:11px 14px;background:#8b2947;color:#fff;font: bold 13px Tahoma;box-shadow:0 3px 14px #0004}#plDiagPanel{position:fixed;z-index:2147483647;inset:8% 4%;background:#fff;color:#222;border:2px solid #8b2947;border-radius:16px;padding:12px;display:none;direction:rtl;font-family:Tahoma;box-shadow:0 8px 40px #0008}#plDiagPanel textarea{width:100%;height:72%;margin:8px 0;direction:ltr;text-align:left;font:11px monospace}#plDiagPanel button{border:0;border-radius:9px;padding:10px;margin:3px;background:#8b2947;color:#fff;font:13px Tahoma}';document.head.appendChild(style);
const btn=document.createElement('button');btn.id='plDiagBtn';btn.type='button';btn.textContent='گزارش خطا';btn.onclick=()=>{area.value=report();panel.style.display='block'};document.body.appendChild(btn);
const panel=document.createElement('div');panel.id='plDiagPanel';panel.innerHTML='<strong>گزارش تشخیصی Pink Life</strong><div>بعد از بازتولید صفحه سفید، «کپی گزارش» را بزن و متن را همین‌جا بفرست.</div><textarea readonly></textarea><button type="button" id="plDiagCopy">کپی گزارش</button><button type="button" id="plDiagClose">بستن</button>';document.body.appendChild(panel);
const area=panel.querySelector('textarea');panel.querySelector('#plDiagClose').onclick=()=>panel.style.display='none';
panel.querySelector('#plDiagCopy').onclick=async()=>{area.value=report();try{await navigator.clipboard.writeText(area.value);panel.querySelector('#plDiagCopy').textContent='کپی شد'}catch(_){area.focus();area.select();try{document.execCommand('copy');panel.querySelector('#plDiagCopy').textContent='کپی شد'}catch(__){panel.querySelector('#plDiagCopy').textContent='متن را انتخاب و کپی کن'}}};
window.PinkLifeDiagnostics={add,report};
})();