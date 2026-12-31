window.jobeTypingPanel=function scorePanel(host,kind,modeLabel,englishLabel){
 const card=document.createElement('div'),key='jobe3.typing.v1.'+kind;
 card.className='round-card';
 card.innerHTML='<div class="round-result" aria-live="polite"></div><details><summary>Score history</summary><div class="round-list"></div><small>Last 20 complete rounds per test on this browser. Typed text is never saved.</small><br><button type="button">Clear this history</button></details>';
 host.append(card);
 const result=card.firstChild,list=card.querySelector('.round-list'),btn=card.querySelector('button');
 let records=[],local=true;
 function load(){
  if(!local)return;
  try{const a=JSON.parse(localStorage.getItem(key)||'[]');records=a.filter(x=>x&&[x.w,x.a,x.t].every(Number.isFinite)).slice(0,20)}catch{local=false}
 }
 load();
 const label=englishLabel||modeLabel||(kind==='rows'?'Order entry · 60 s':'English · '+kind+' s');
 const speed=w=>modeLabel?Math.round(w*300).toLocaleString('en-IN')+' KPH':w+' WPM';
 const clean=x=>Number(x.toFixed(1)),diff=n=>(n>0?'+':'')+n.toFixed(1);
 function save(){try{localStorage.setItem(key,JSON.stringify(records))}catch{local=false}}
 function history(){
  list.replaceChildren();btn.disabled=!records.length;
  const title=document.createElement('strong');title.textContent=label+(local?'':' · session only');list.append(title);
  if(!records.length){list.append(document.createTextNode(' · No full rounds yet.'));return}
  const best=records.reduce((x,y)=>y.w>x.w?y:x);
  const p=document.createElement('p');p.textContent='Best speed · '+speed(best.w)+' at '+best.a+'% accuracy';list.append(p);
  if(englishLabel){
   const avg=k=>clean(records.reduce((sum,row)=>sum+row[k],0)/records.length);
   const line=document.createElement('p');
   line.textContent='Average of '+records.length+' · '+speed(avg('w'))+' at '+avg('a')+'% accuracy';
   list.append(line);
  }
  for(const row of records){
   const div=document.createElement('div');div.textContent=new Date(row.t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+' · '+speed(row.w)+' · '+row.a+'%';list.append(div);
  }
 }
 const clear=()=>{records=[];save();history();result.replaceChildren()};
 const details=card.querySelector('details');
 details.addEventListener('toggle',()=>{if(details.open){load();history()}});
 if(window.lab?.widget==='typing-test'){
  // Browser confirm dialogs can be blocked in a cross-origin iframe.
  const check=document.createElement('div');check.hidden=true;
  check.innerHTML='<p>Clear the saved scores for this test?</p><div class="pair"><button type="button">Keep scores</button><button type="button" class="primary">Clear scores</button></div>';
  btn.after(check);
  const [keep,remove]=check.querySelectorAll('button');
  const close=()=>{check.hidden=true;btn.hidden=false};
  btn.onclick=()=>{btn.hidden=true;check.hidden=false;keep.focus()};
  keep.onclick=()=>{close();btn.focus()};
  remove.onclick=()=>{close();clear();details.querySelector('summary').focus()};
  details.addEventListener('toggle',()=>{if(!details.open)close()});
 }else btn.onclick=()=>{if(confirm('Clear saved scores for '+label+'?'))clear()};
 history();
 return {card,history:()=>records.slice(),reset(){result.replaceChildren()},finish(seconds,wpm,accuracy,full){
  load();
  const w=modeLabel?wpm:clean(wpm),a=clean(accuracy),prior=records[0];
  result.innerHTML='<strong></strong><div class="metric"><b></b><b></b></div><small></small>';
  result.querySelector('strong').textContent=label+(full?' · Completed':' · Practice only')+' · '+seconds.toFixed(1)+' s used';
  const metrics=result.querySelectorAll('b');metrics[0].textContent=speed(w);metrics[1].textContent=a+'% accuracy';
  const note=result.querySelector('small');
  if(!full){note.textContent='Ended early. Finish the full timer to compare scores.';return}
  host.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
  note.textContent=prior?'Since your previous round: '+(modeLabel?diff((w-prior.w)*300)+' KPH':diff(w-prior.w)+' WPM')+' and '+diff(a-prior.a)+' percentage points of accuracy.':'First completed round. Finish another to compare.';
  records.unshift({w,a,t:Date.now()});records=records.slice(0,20);save();history();
 }};
};
