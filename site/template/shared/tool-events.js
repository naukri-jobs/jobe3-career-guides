(()=>{
const $=s=>document.querySelector(s),widget=document.body.dataset.practice,result=$('[data-result]'),query=new URLSearchParams(location.search);
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('');
let visitor=id(),session=id(),domain='',embedded=parent!==window;
try{visitor=localStorage.getItem('jt.device')||visitor;localStorage.setItem('jt.device',visitor)}catch{}
try{domain=new URL(document.referrer).hostname}catch{}
const preview=embedded&&(()=>{try{return parent.location.origin===location.origin&&(parent.location.pathname==='/jobe3-career-guides/embed-tools/'||parent.location.pathname.startsWith('/jobe3-career-guides/settings/'))}catch{return false}})();
const source=result?'result':widget?(embedded?'embed':'direct'):$('#widget')?'studio':'gallery';
const send=async(event,tool=widget,extra={})=>{
 const response=await fetch('/jobe3-career-guides/_events/tools',{method:'POST',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json','X-Jobe-Tool':'1'},body:JSON.stringify({event,tool,source,visitor,session,domain:embedded?domain:'',...extra})});
 if(!response.ok)throw Error('Request failed');
 return response.json()
};
const log=(...a)=>{if(!preview)send(...a).catch(()=>{})};
window.toolLog=log;
const storage='jt.results';
function saved(){try{return JSON.parse(localStorage.getItem(storage)||'{}')||{}}catch{return {}}}
async function erase(key,secret){
 if(!confirm('Delete this public link? It will stop working immediately.'))return false;
 await send('delete',null,{id:key,secret});const all=saved();delete all[key];try{localStorage.setItem(storage,JSON.stringify(all))}catch{}return true
}
if(result){
 const url=location.origin+location.pathname+'?id='+result.dataset.result,tool=result.dataset.practice,key=result.dataset.result,secret=saved()[key]?.secret;
 const code=qrcode(0,'M');code.addData(url);code.make();$('#qr').innerHTML=code.createSvgTag(4,16);
 $('a[download]').onclick=()=>log('download',tool);$('#challenge').onclick=()=>log('challenge',tool);
 $('#copy-link').onclick=async()=>{try{await navigator.clipboard.writeText(url);log('share',tool);$('#copy-link').textContent='Copied'}catch{$('[role=status]').textContent=url}};
 $('#share-link').onclick=async()=>{if(!navigator.share)return $('#copy-link').click();try{await navigator.share({url,title:document.title});log('share',tool)}catch{}};
 if(!navigator.share)$('#share-link').hidden=true;
 const links=document.createElement('div');links.className='share-row';links.style.marginTop='12px';
 for(const [name,href] of [['WhatsApp','https://wa.me/?text='],['Telegram','https://t.me/share/url?url='],['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url=']]){
  const a=document.createElement('a');a.href=href+encodeURIComponent(url);a.textContent=name;a.target='_blank';a.rel='noopener noreferrer';a.onclick=()=>log('share',tool);links.append(a)
 }
 $('#copy-link').parentElement.after(links);
 if(secret){$('#revoke').hidden=false;$('#revoke').onclick=async()=>{try{if(await erase(key,secret))location.replace('/jobe3-career-guides/embed-tools/')}catch{$('[role=status]').textContent='Could not delete. Try again.'}}}
 return
}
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
const old=saved(),mine=Object.keys(old).filter(k=>old[k]?.tool===widget&&old[k]?.until>Date.now()&&/^[a-f0-9]{24}$/.test(k));
if(mine.length){
 const list=document.createElement('details');list.className='lab-options';list.innerHTML='<summary>Manage my public links</summary>';
 for(const k of mine){const a=document.createElement('a');a.href='/jobe3-career-guides/score.html?id='+k;a.textContent='View or delete · '+new Date(old[k].until).toLocaleDateString()+' expiry';a.style.display='block';list.append(a)}
 $('main').append(list)
}
window.addPublicScore=(root,record)=>{
 start();if(!record.completed)return;
 if(!finished){finished=true;log('finish')}
 if(beat>=0&&beat<=100)root.querySelector('h3').textContent+=record.score>beat?' · You beat '+beat+'%!':record.score===beat?' · Tie':' · Target '+beat+'%';
 const round={...window.lab.round};const panel=document.createElement('details');panel.className='public-score';
 panel.innerHTML='<summary>Create a public challenge</summary><p>Anyone with the link can see your tool, score, duration and settings. No answers or personal details are included. Keep this browser to delete the link early.</p><label>Expires in <select><option value="1">1 day</option><option value="7" selected>7 days</option><option value="30">30 days</option></select></label> <button type="button">Create public link</button><div role="status"></div>';
 root.append(panel);
 const create=panel.querySelector('button'),msg=panel.querySelector('div');
 create.onclick=async()=>{
  const days=+panel.querySelector('select').value;create.disabled=true;msg.textContent='Creating…';
  try{
   const params={...Object.fromEntries(new URL(record.activity).searchParams),...round};
   const r=await send('publish',widget,{days,params,score:record.score,seconds:record.seconds});
   const all=saved();all[r.id]={secret:r.secret,tool:widget,until:Date.now()+days*86400000};
   try{localStorage.setItem(storage,JSON.stringify(all))}catch{}
   create.hidden=true;panel.querySelector('label').hidden=true;
   msg.innerHTML='<p></p><div class="bar"><a target="_blank" rel="noopener">Open score & QR ↗</a><button type="button">Copy link</button><button type="button">Delete</button></div>';
   msg.querySelector('p').textContent=r.url;msg.querySelector('a').href=r.url;
   if(!saved()[r.id])msg.querySelector('p').prepend('Storage blocked. Delete before leaving or wait for expiry. ');
   const [copy,remove]=msg.querySelectorAll('button');
   copy.onclick=async()=>{try{await navigator.clipboard.writeText(r.url);log('share');copy.textContent='Copied'}catch{copy.textContent='Select URL above'}};
   remove.onclick=async()=>{try{if(await erase(r.id,r.secret))msg.textContent='Public link deleted.'}catch{remove.textContent='Retry deletion'}};
  }catch{msg.textContent='Could not create link. Try again later.';create.disabled=false}
 }
}
})();
