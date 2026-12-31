
(()=>{
const root=document.getElementById('accuracy-test'),panel=root.querySelector('#ac-panel'),landing=panel.innerHTML
const heading=root.querySelector('#acc-heading'),status=root.querySelector('#ac-status'),live=root.querySelector('#ac-live')
const bank=JSON.parse(root.querySelector('#ac-bank').textContent)
const times=[18,60,102,148,197];
const markStage=detail=>root.dispatchEvent(new CustomEvent('accuracy-stage',{detail}))
const replay=i=>'<a class="ac-link" href="/jobe3-career-guides/watch/data-entry-accuracy-test/?t='+times[i]+'" data-av="'+times[i]+'">Replay round '+(i+1)+' · '+bank[i].title+' ↑</a>'
const key=i=>'ABCDEF'[i],btn=(act,label)=>'<button type="button" data-act="'+act+'">'+label+'</button>'
let round=0,timed=false,selections=new Set(),history=[],stage='intro',timer,deadline
const isError=pair=>pair[0]!==pair[1]
function focusPanel(){
 root.focus({preventScroll:true})
 root.scrollIntoView({block:'start',behavior:'instant'})
}
function report(msg){live.textContent=msg}
function rows(q,selection=null){
 const review=selection!==null
 return '<div class="ac-cols ac-hd"><div>ID</div><div>SOURCE</div><div>TYPED</div></div>'+
 q.rows.map((pair,i)=>{
  const wrong=isError(pair),picked=review&&selection.has(i)
  const style='ac-row ac-cols '+(q.tag==='Names'?'names ':'')+(review&&wrong!==picked?'ac-wrong':'')
  const row='<b>'+key(i)+'</b><span>'+pair[0]+'</span><span>'+pair[1]+'</span>'
  if(!review)return '<button type="button" class="'+style+'" data-row="'+i+'" aria-pressed="false">'+row+'</button>'
  let mark=wrong?(picked?'Found':'Missed')+' · '+pair[2]:(picked?'False alarm · Both entries match.':'Match')
  return '<div class="'+style+'">'+row+'<div class="ac-why">'+mark+'</div></div>'
 }).join('')
}
function play(){
 clearInterval(timer)
 stage='play';selections=new Set()
 const q=bank[round]
 status.textContent='Round '+(round+1)+' of 5'
 heading.textContent=q.title
 panel.innerHTML='<div class="ac-line"><strong>Pick 4 wrong rows</strong><span id="ac-time">'+(timed?'18s':'Untimed')+'</span></div><p>'+q.cue+'</p>'+rows(q)+
 '<div class="ac-actions"><span id="ac-count" role="status">0 / 4 selected</span><button type="button" data-act="submit" disabled>Reveal answers</button></div>'+
 '<small id="ac-hint">'+(timed?'Your picks will be scored when time runs out.':'Select a row again to undo your pick.')+'</small>'
 focusPanel()
 report(heading.textContent+'. Select four incorrect rows.')
 if(timed){
  deadline=Date.now()+18000
  timer=setInterval(()=>{
   const left=Math.max(0,Math.ceil((deadline-Date.now())/1000))
   const el=panel.querySelector('#ac-time')
   el.textContent=left+'s';el.classList.toggle('ac-low',left<=5)
   if(!left)score(true)
  },100)
 }
}
function score(expired){
 if(stage!=='play'||(!expired&&selections.size!==4))return
 stage='review';clearInterval(timer)
 const q=bank[round],correct=q.rows.map((p,i)=>isError(p)?i:-1).filter(i=>i!==-1)
 const pts=correct.filter(i=>selections.has(i)).length
 history.push({pts,selection:selections})
 markStage('round'+(round+1))
 if(expired)markStage('timeout')
 if(history.length===5){
  markStage('finish')
  if(history.every(h=>h.pts===4))markStage('perfect')
  root.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}))
 }
 heading.textContent=(expired?'Time up · ':'')+pts+' / 4 found'
 panel.innerHTML='<div class="ac-line"><strong>Errors in '+correct.map(key).join(', ')+'</strong>'+btn('next',round===4?'See total score':'Next round')+'</div><p>'+q.tip+'</p>'+rows(q,selections)+'<div class="ac-buttons">'+btn('next',round===4?'See total score':'Next round')+'</div>'
 panel.insertAdjacentHTML('beforeend',replay(round))
 if(!expired || root.contains(document.activeElement)||root.getBoundingClientRect().top>=-200&&root.getBoundingClientRect().top<innerHeight)focusPanel()
 report(heading.textContent+'. '+q.tip)
}
function finish(){
 stage='result'
 const total=history.reduce((v,h)=>v+h.pts,0)
 status.textContent=timed?'Timed':'Untimed'
 heading.textContent='Your accuracy test result'
 const advice=total===20?'All 20 mistakes found.':total>=18?'Try another timed run.':total>=14?'Replay your weakest round.':'Try the untimed round and compare one group at a time.'
 panel.innerHTML='<div class="ac-result"><b>'+total+' / 20</b><span>'+advice+'</span></div><p>Open a round to review your picks.</p>'+
 history.map((h,i)=>'<details><summary>'+bank[i].title+' · '+h.pts+' / 4</summary>'+rows(bank[i],h.selection)+'<p>'+bank[i].tip+'</p>'+replay(i)+'</details>').join('')+
 '<div class="ac-buttons">'+btn('again','Try again')+btn('mode','Change mode')+'</div>'
 markStage('result')
 report('Your score is '+total+' out of 20.')
 focusPanel()
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b||b.disabled)return
 if(stage==='play'&&timed&&Date.now()>=deadline){score(true);return}
 if(b.hasAttribute('data-row')&&stage==='play'){
  const i=Number(b.dataset.row)
  if(selections.has(i))selections.delete(i)
  else if(selections.size<4)selections.add(i)
  else{panel.querySelector('#ac-hint').textContent='Four selected. Deselect one before choosing another.';report('Deselect a row first.');return}
  b.setAttribute('aria-pressed',String(selections.has(i)))
  panel.querySelector('#ac-count').textContent=selections.size+' / 4 selected'
  panel.querySelector('[data-act=submit]').disabled=selections.size!==4
  panel.querySelector('#ac-hint').textContent=selections.size===4?'Reveal the answers or deselect a row to change your picks.':'Select a row again to undo your pick.'
  return
 }
 switch(b.dataset.act){
 case 'timed':case 'start':case 'again':
  if(b.dataset.act!=='again')timed=b.dataset.act==='timed'
  if(history.length)markStage('retry')
  markStage('start');markStage(timed?'timed':'untimed')
  history=[];round=0;play();break
 case 'submit':score(false);break
 case 'next':if(stage==='review'){if(round===4)finish();else{round++;play()}}break
 case 'mode':stage='intro';status.textContent='5 rounds';heading.textContent='Data entry accuracy test';panel.innerHTML=landing;report('');focusPanel();break
 }
})
})()
