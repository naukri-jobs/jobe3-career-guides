(()=>{
const $=s=>document.querySelector(s),widget=document.body.dataset.practice,result=$('[data-result]'),query=new URLSearchParams(location.search);
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
let visitor=id(),session=id(),domain='',embedded=parent!==window;
try{visitor=localStorage.getItem('jt.device')||visitor;localStorage.setItem('jt.device',visitor)}catch{}
try{domain=new URL(document.referrer).hostname}catch{}
const preview=embedded&&(()=>{try{return parent.location.origin===location.origin&&parent.location.pathname==='/jobe3-career-guides/embed-tools/'}catch{return false}})();
const source=result?'result':widget?(embedded?'embed':'direct'):$('#widget')?'studio':'gallery';
const partnerOrigin=document.body.dataset.partnerOrigin;
const log=(...a)=>{window.labTool?.(a[0]);
 if(preview)return;
 // Only partner-labelled frames notify their verified parent. Never pass the event payload.
 if(embedded&&partnerOrigin&&['view','start','finish'].includes(a[0])){
  parent.postMessage({type:'jobe3:practice:1',event:a[0]},partnerOrigin);
 }

};
window.toolLog=log;
if(!widget){
 const ref=query.get('jobe3_widget');
 if(ref)log('credit',ref,{source:'embed',domain});
 return
}
if(embedded&&!preview){
 const footer=document.querySelector('footer'),nonce=id();
 const expected=new URL(footer.querySelector('a').href);
 expected.searchParams.set('jobe3_widget',widget);
 let parentOrigin='*';
 try{parentOrigin=new URL(document.referrer).origin}catch{}
 const ready=()=>parent.postMessage({type:'jobe3:credit-ready',nonce,tool:widget,href:expected.href},parentOrigin);
 let state='',timeout,reportTimer,lastReport='';
 function setCredit(next){
  if(state===next)return;
  state=next;footer.hidden=next==='external';
  clearTimeout(reportTimer);
  reportTimer=setTimeout(()=>{if(state!==lastReport){log('credit_'+state);lastReport=state}},350);
 }
 function fallback(){
  clearTimeout(timeout);
  timeout=setTimeout(()=>{if(!document.hidden)setCredit('unknown')},10500)
 }
 addEventListener('message',e=>{
  if(e.source!==parent||!/^https?:\/\//.test(e.origin)||(parentOrigin!=='*'&&e.origin!==parentOrigin))return;
  if(e.data==='jobe3:check-credit'){ready();return}
  const d=e.data;
  if(d?.type!=='jobe3:credit-status'||d.nonce!==nonce||!['external','missing','hidden','modified'].includes(d.status))return;
  if(!domain)domain=new URL(e.origin).hostname;
  setCredit(d.status);fallback()
 });
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){ready();fallback()}});
 setTimeout(()=>{if(!state)setCredit('unknown')},2200);
 ready()
}
log('view');
let started=false,finished=false;
function start(){if(started)return;started=true;log('start')}
document.addEventListener('input',e=>{if(e.isTrusted&&(!e.target.closest('.lab-options,.lab-report,#typing-challenge')||e.target.matches('[aria-label="Chat reply"]')))start()},true);
if(widget==='typing-test')document.addEventListener('practice-start',start);
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');if(!el)return;
 if(el.closest('footer'))log('credit');
 if(el.matches('[download]')||el.matches('button')&&/^(Scorecard PNG|Save result|CSV report|Source PDF)$/.test(el.textContent))log('download');
 if(el.matches('#start,#begin-round,[data-run],#days button,#key-choices button,[data-task],#download,#grade,.xltrain .primary'))start();
 if(el.closest('.lab-report details')&&el.matches('a'))log('share')
},true);
addEventListener('error',()=>log('error'),{once:true});
addEventListener('unhandledrejection',()=>log('error'),{once:true});
window.finishTool=()=>{start();if(!finished){finished=true;log('finish')}};
if(widget==='resume-builder')document.addEventListener('practice-finish',()=>{log('download');window.finishTool()});
const beat=query.has('beat')?Number(query.get('beat')):NaN;
if(beat>=0&&beat<=100){
 const message=document.createElement('p');message.className='score-target';message.textContent='Friend challenge · Beat '+beat+'%';$('main').prepend(message)
}
window.addPublicScore=(root,record)=>{
 start();if(!record.completed)return;
 if(!finished){finished=true;log('finish')}
 if(beat>=0&&beat<=100)root.querySelector('h3').textContent+=record.score>beat?' · You beat '+beat+'%!':record.score===beat?' · Tie':' · Target '+beat+'%';
}
})();
