// Shared by all embeds on a host page. The widget retains its own credit until verified.
(()=>{
 const origin=new URL(document.currentScript.src).origin;
 const key=Symbol.for('jobe3.fit.standard:'+origin);
 if(window[key]){window[key]();return}
 const frames=()=>[...document.querySelectorAll('iframe[data-jobe3-fit],iframe[data-jobe3-credit]')].filter(f=>{
  try{return new URL(f.src).origin===origin}catch{return false}
 });
 const measured=new WeakSet();const sessions=new WeakMap(),quarantined=new WeakSet();
 function start(f){
  if(f.hasAttribute('data-jobe3-fit'))f.contentWindow?.postMessage('jobe3:measure:1',origin);
  f.contentWindow?.postMessage('jobe3:check-credit',origin)
 }
 function visible(a){
  if(a.hidden)return false;
  const box=a.getBoundingClientRect(),css=getComputedStyle(a);
  if(box.width<60||box.height<10||box.right<=0||box.left>=document.documentElement.clientWidth||
     parseFloat(css.fontSize)<10||css.visibility!=='visible'||css.pointerEvents==='none'||
     css.color==='rgba(0, 0, 0, 0)'||a.closest('[inert],[aria-hidden="true"]'))return false;
  const range=document.createRange();range.selectNodeContents(a);
  const text=range.getBoundingClientRect();
  if(text.width<55||text.height<9||text.right<=0||text.left>=innerWidth)return false;
  let opacity=1;
  for(let n=a;n;n=n.parentElement){
   const style=getComputedStyle(n);
   opacity*=Number(style.opacity);
   if(opacity<.1||style.contentVisibility==='hidden'||style.clipPath==='inset(100%)')return false;
   if(n===document.body)break;
   if(style.overflowY!=='visible'||style.overflowX!=='visible'){
    const r=n.getBoundingClientRect();
    if((style.overflowY!=='visible'&&(text.bottom<=r.top||text.top>=r.bottom))||
       (style.overflowX!=='visible'&&(text.left>=r.right||text.right<=r.left)))return false
   }
  }
  return true
 }
 function inspect(f,force=false){
  const s=sessions.get(f);if(!s)return;
  const a=f.nextElementSibling;
  let status='missing';
  if(a?.matches('a[data-jobe-credit]')){
   const valid=a.dataset.jobeCredit===s.tool&&a.href===s.href&&a.textContent.trim()==='Powered by Jobe3 ↗';
   if(!valid&&a.dataset.jobeCredit===s.tool&&!a.hidden){
    quarantined.add(a);a.hidden=true
   }
   if(valid&&(a.hasAttribute('data-jobe-pending')||quarantined.has(a))){
    quarantined.delete(a);
    a.removeAttribute('data-jobe-pending');a.hidden=false
   }
   status=!valid?'modified':visible(a)?'external':'hidden';
  }
  if(force||status!==s.status){
   f.contentWindow?.postMessage({type:'jobe3:credit-status',status,nonce:s.nonce},origin);
   s.status=status
  }
 }
 addEventListener('message',e=>{
  const d=e.data;
  if(e.origin!==origin||!['jobe3:height:1','jobe3:credit-ready'].includes(d?.type))return;
  const f=frames().find(f=>f.contentWindow===e.source);if(!f)return;
  if(d.type==='jobe3:credit-ready'){
   sessions.set(f,d);inspect(f,true);return
  }
  if(f.hasAttribute('data-jobe3-fit')&&Number.isInteger(d.height)&&d.height>=100&&d.height<=30000){measured.add(f);if(f.height!==String(d.height))f.height=d.height}
 });
 document.addEventListener('load',e=>{if(e.target.tagName==='IFRAME'&&frames().includes(e.target)){measured.delete(e.target);start(e.target)}},true);
 let pending=false;
 function schedule(){
  if(pending)return;pending=true;
  requestAnimationFrame(()=>{pending=false;frames().forEach(f=>inspect(f))})
 }
 addEventListener('resize',schedule);
 const observer=new MutationObserver(changes=>{
  if(changes.some(c=>c.target.parentElement?.closest('a[data-jobe-credit]')||
     c.target.nodeType===1&&(c.target.matches('a,iframe')||c.target.querySelector('iframe[data-jobe3-credit],iframe[data-jobe3-fit]'))))schedule()
 });
 observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,characterData:true,attributeFilter:['style','class','hidden','href','aria-hidden','inert','data-jobe-credit']});
 setInterval(()=>{if(!document.hidden)frames().forEach(f=>{
  inspect(f,true);
  if(!measured.has(f)&&f.hasAttribute('data-jobe3-fit'))f.contentWindow?.postMessage('jobe3:measure:1',origin)
 })},3000);
 window[key]=()=>frames().forEach(start);window[key]()
})();