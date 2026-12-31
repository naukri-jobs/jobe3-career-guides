// Keep a rolling edit-distance table. A missed space should not spoil every later word.
(()=>{
'use strict';
const root=document.querySelector('.et[data-mode]');
const timed=root.dataset.mode==='timed', by=id=>document.getElementById('et-'+id);
const passages=JSON.parse(by('passages').textContent);
const input=by('input'),source=by('source'),chooser=by('select'),level=by('level');
const clock=by('clock'),notice=by('notice'),finishButton=by('finish'),output=by('out');
const lab=window.lab,format=lab?.config.paper;
const preset={
 'SSC CHSL':[600,35,'SSC English typing · 35 WPM','https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_chsl_2025.pdf#page=19'],
 'SSC CGL DEST':[900,2000/75,'SSC data entry · about 2,000 keystrokes','https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/Notice_of_adv_cgl_2025.pdf#page=29'],
 Railway:[600,30,'Railway typing · 300 English words','https://www.rrbcdg.gov.in/uploads/2019/01-NTPC/Notice_CBTST_Special%20Instructions_30_07_22.pdf'],
 Bank:[300,35,'Bank desk · 35 WPM',null,'Check the deposit slip against the daily register. Record the branch code and the receipt number. Refer any mismatch to the branch manager before closing the batch.'],
 Court:[600,40,'Court desk · 40 WPM',null,'The registry received a certified copy of the order. Counsel requested a revised hearing date. Enter the filing reference and attach the signed notice to the case file.'],
 Operator:[300,30,'Operator desk · 30 WPM',null,'Match the dispatch code with the stock ledger. Verify the quantity, unit price and invoice total. Mark duplicate entries for review before the afternoon collection.']
}[format];
const duration=preset?.[0]||Number(lab?.config.time||root.dataset.seconds),ten=root.dataset.id==='ten-minute'||root.id==='ten-minute';
const durationName=duration<60?duration+'-second':duration/60+'-minute';
const durationText=duration<60?duration+' seconds':duration/60+' min';
const curve=[],badKeys=new Map();
const missedWords=new Set();
let keyPaint=()=>{};
if(lab){
 const keyboard=document.createElement('div'),keys=new Map(),settings=document.createElement('div');
 keyboard.className='lab-keys';settings.className='bar';
 settings.innerHTML='<button type="button" aria-pressed="true">Keyboard</button><button type="button" aria-pressed="false">Key sound</button><small>After scoring, press Tab then Enter to retry.</small>';
 input.after(keyboard,settings);
 for(const line of ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM',' ']){
  const row=document.createElement('div');keyboard.append(row);
  for(const letter of line){const tile=document.createElement('kbd');tile.textContent=letter===' '?'Space':letter;keys.set(letter,tile);row.append(tile)}
 }
 const [toggle,sound]=settings.children;
 toggle.onclick=()=>{keyboard.hidden=!keyboard.hidden;toggle.setAttribute('aria-pressed',String(!keyboard.hidden));if(!ended)input.focus({preventScroll:true})};
 let audio,on=false;
 sound.onclick=()=>{try{audio??=new AudioContext();audio.resume();on=!on;sound.setAttribute('aria-pressed',String(on));if(!ended)input.focus({preventScroll:true})}catch{sound.textContent='Sound unavailable'}};
 keyPaint=letter=>{for(const [key,tile] of keys){const n=badKeys.get(key)||0;tile.style.background=n?'rgba(214,89,43,'+Math.min(.68,n*.16)+')':'';tile.classList.toggle('next',letter?.toUpperCase()===key);tile.title=n+' misses'}};
 input.addEventListener('keydown',e=>{
  if(!on||ended||e.key.length!==1||e.isComposing)return;
  const oscillator=audio.createOscillator(),volume=audio.createGain();volume.gain.value=.024;oscillator.frequency.value=580;oscillator.connect(volume).connect(audio.destination);oscillator.start();volume.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+.038);oscillator.stop(audio.currentTime+.04)
 });
 output.addEventListener('keydown',e=>{if(e.target===output&&e.key==='Tab'&&!e.shiftKey&&!output.hidden){const retry=output.querySelector('button');if(retry){e.preventDefault();retry.focus()}}})
}
let plot;
if(lab){
 root.querySelector('.et-head strong').textContent=durationName+' test';
 plot=document.createElement('canvas');plot.width=620;plot.height=82;plot.className='lab-plot';plot.hidden=true;
 plot.setAttribute('aria-label','Live speed in words per minute');input.after(plot);
}
function graph(seconds){
 if(!plot||seconds<1||drill)return;
 plot.hidden=false;curve[Math.floor(seconds)-1]=previous.length*12/seconds;
 const ctx=plot.getContext('2d'),max=Math.max(50,...curve.filter(Number.isFinite));
 ctx.clearRect(0,0,620,82);ctx.strokeStyle=getComputedStyle(root).color;ctx.lineWidth=3;ctx.beginPath();
 curve.forEach((v,j)=>ctx.lineTo(8+604*j/Math.max(10,curve.length-1),76-65*v/max));ctx.stroke()
}
const goal=by('goal'),lengths=root.querySelectorAll('[data-length]');
let wholeMode=false, stamps=[];
if(!ten){
 const stories=JSON.parse(by('stories').textContent);
 const sets=[];
 for(const size of [1,2,3,5,10]){
  for(let i=0;i<20;i+=(size===10?2:1)){
   const parts=Array.from({length:size},(_,j)=>stories[(i+j)%20]);
   const item={id:'W'+size+'x'+(i+1),level:size*100+' words',name:stories[i].name,focus:i<10?'Everyday English':'Office figures and codes',text:parts.map(p=>p.text).join(' ')};
   passages.push(item);sets.push(item);
  }
  level.add(new Option(size*100+' words'));
 }
 if(!timed){
  const wb=k=>document.getElementById('wb-'+k),pick=wb('story'),size=wb('size');
  let current;
  function preview(){
   current=sets.find(p=>p.id===pick.value);
   wb('preview').textContent=current.text.split(' ').map((s,i)=>i&&i%100===0?'\n\n'+s:s).join(' ');
   wb('note').textContent=current.name+' · '+current.level+' · '+current.text.length+' characters · '+Math.ceil(current.text.length*12/35)+' seconds at 35 WPM';
   wb('five').href='/jobe3-career-guides/online-jobs/5-minute-typing-test/#five-minute-'+current.id;
   wb('message').textContent='';
  }
  size.onchange=()=>{
   pick.replaceChildren();
   sets.filter(p=>p.level===size.value+' words').forEach(p=>pick.add(new Option(p.name,p.id)));
   preview();
  };
  pick.onchange=preview;size.onchange();
  wb('start').onclick=()=>{if(abandon()){wholeMode=true;choose(current)}};
  wb('copy').onclick=async()=>{try{await navigator.clipboard.writeText(current.text);wb('message').textContent='Copied to clipboard.'}catch{wb('message').textContent='Select the passage above and copy it manually.'}};
  wb('print').onclick=()=>{wb('preview').parentElement.open=true;document.body.classList.add('wb-printing');window.print();document.body.classList.remove('wb-printing')};
 }
}
if(lab){
 const cfg=lab.config,lv=cfg.level==='Intermediate'?'Workplace':cfg.level;
 const pool=passages.filter(x=>x.id.startsWith('P')&&(lv==='All'||x.level===lv));
 if(pool.length&&(lv!=='All'||lab.daily||cfg.text!=='Passages')){
  passages.splice(0,passages.length,...pool);
  level.replaceChildren(...[...new Set(pool.map(x=>x.level))].map(v=>new Option(v)));
 }
 if(!preset&&cfg.text!=='Passages'){
  const savedSeed=Number(new URLSearchParams(location.search).get('seed'));
  const n=lab.daily?lab.seed:(Number.isInteger(savedSeed)&&savedSeed>0&&savedSeed<2147483647?savedSeed:Math.floor(Math.random()*2147483646)+1);
  lab.randomSeed=n;
  window.jobeTypingCore.generate(passages,cfg.text,n);
  if(cfg.text==='Numbers')input.inputMode='text'
 }
}
if(preset){
 const [limit,wpm,title,url,story]=preset;
 const summary=document.createElement('p');summary.className='exam-summary';
 summary.textContent=title+' · '+limit/60+' min. '+(url?'Independent pace drill based on a past notice. No official score. ':'Custom practice target. ');
 if(url){const link=document.createElement('a');link.href=url;link.textContent='View notice';link.target='_blank';link.rel='noopener noreferrer';summary.append(link)}
 root.prepend(summary);
 goal.replaceChildren(new Option(Number(wpm.toFixed(2)),wpm));
 if(story)passages.forEach((item,n)=>{
  const records=Array.from({length:6},(_,j)=>{
   const seq=n*6+j+1;
   return [story,format==='Bank'?'At counter '+(j+1)+', receipt BR-'+(3100+seq)+' shows a deposit of Rs. '+(seq*215)+' on '+(j+2)+' May.':format==='Court'?'Case CR/'+(810+seq)+'/2025 was listed in Room '+(j+3)+' at 10:'+String(j*5).padStart(2,'0')+' am.':'Batch OP-'+(2600+seq)+' includes '+(j+3)+' packs at Rs. '+(seq+20)+' each. Expected total: Rs. '+((j+3)*(seq+20))+'.'].join(' ')
  });
  item.text=records.join(' ');item.name=format+' practice '+(n+1);item.focus=title
 })
}
function controls(lock){
 level.disabled=chooser.disabled=lock;
 for(const btn of [...lengths,goal,by('free'),by('whole')])if(btn)btn.disabled=lock;
}
function target(){
 if(!goal)return;
 if(preset){set('budget',preset[2]+' · '+duration/60+' min');return}
 const w=Number(goal.value);
 const chars=chosen.text.length;
 set('budget',timed?Math.ceil(w*duration/12).toLocaleString('en-IN')+' characters in '+durationText:fmt(Math.ceil(12*chars/w))+' for '+chars+' characters');
}
if(goal)goal.onchange=target;
// Assign surviving characters to their actual minute, even after a correction in the middle.
function record(value,seconds){
 let start=0,old=previous.length,end=value.length;
 while(start<old&&start<end&&previous[start]===value[start])start++;
 while(old>start&&end>start&&previous[old-1]===value[end-1]){old--;end--}
 stamps.splice(start,old-start,...Array(end-start).fill(Math.min(Math.ceil(duration/60)-1,Math.floor(seconds/60))));
}
let sequence,chosen,reference,started=null,interval,ended,previous,score,panel,retryText,drill,minute;
const set=(id,value)=>by(id).textContent=value;
const fmt=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
const elapsed=()=>started===null?0:Math.max(0,(performance.now()-started)/1000);
const active=()=>started!==null&&!ended;
function node(type,value){
 const n=document.createElement(type);n.textContent=value;return n;
}
function align(value,whole=false,exact=false){
 return score(reference,previous,value,whole,exact);
}
function draw({end,edits}){
 const first=Math.max(0,end-230),last=Math.min(reference.length,end+600);
 const fragment=document.createDocumentFragment();
 let from=first;
 for(const e of edits){
   if(e.at<from||e.at>=last)continue;
   fragment.append(reference.slice(from,e.at));
   const err=node('span',e.expected||'⁺');
   err.className='et-error';if(lab){err.dataset.type=!e.expected?'extra':!e.actual?'missing':'wrong';err.title=err.dataset.type+' character'}fragment.append(err);
   from=e.at+(e.expected?1:0);
 }
 keyPaint(reference[end]);const mark=node('mark',reference[end]||'');
 fragment.append(reference.slice(from,end),mark,reference.slice(end+1,last));
 if(lab&&reference[end]&&!/\s/.test(reference[end])){
 const tail=fragment.lastChild;
 const word=document.createElement('span');word.className='typing-word';
 const n=tail.textContent.match(/^\S*/)[0].length;tail.textContent=tail.textContent.slice(n);word.append(mark,reference.slice(end+1,end+1+n));fragment.insertBefore(word,tail)
 }
 source.replaceChildren(fragment);
 source.scrollTop+=mark.getBoundingClientRect().top-source.getBoundingClientRect().top-source.clientHeight*.31;
}
function running(seconds){
 const n=previous.length;
 set('count',timed&&!drill?n.toLocaleString('en-IN')+' characters typed':n.toLocaleString('en-IN')+' / '+reference.length.toLocaleString('en-IN')+' characters');
 const remaining=Math.max(0,Math.ceil(duration-seconds));
 clock.textContent=timed&&!drill?fmt(remaining):fmt(Math.floor(seconds));
 set('speed',n&&seconds>=1?(n*12/seconds).toFixed(1):'–');
 by('progress').value=timed&&!drill?100*seconds/duration:100*Math.min(1,n/reference.length);
}
function render(result){
 set('accuracy',previous.length?result.accuracy.toFixed(1)+'%':'–');
 set('errors',result.edits.length);
 draw(result);
}
function startup(item,practice=''){
 clearInterval(interval);
 if(plot){root.classList.remove('finished');plot.hidden=true;curve.length=0;badKeys.clear();missedWords.clear()}
 started=null;ended=false;drill=!!practice;stamps=[];
 by('analysis').replaceChildren();by('card').hidden=true;by('card').onclick=null;
 by('longer').hidden=true;previous='';retryText='';minute=-1;
 score=window.jobeTypingCore.scorer();
 chosen=item;level.value=item.level;
 chooser.replaceChildren();
 for(const p of passages.filter(p=>p.level===item.level))chooser.add(new Option(p.id+' · '+p.name,p.id));
 chooser.value=item.id;

 const pool=item.id.startsWith('W')?[item,...passages.filter(p=>p.id.startsWith('P'))]:passages.filter(p=>!p.id.startsWith('W'));
 const offset=pool.indexOf(item);
 sequence=pool.slice(offset).concat(pool.slice(0,offset)).map(p=>p.text).join(' ');
 reference=practice||(timed?sequence:item.text);
 const long=item.id.startsWith('L');
 const switchLink=by('switch');
 if(timed){
   switchLink.href='/jobe3-career-guides/online-jobs/typing-practice-paragraph/#paragraph-practice-'+item.id;
 }else{
   switchLink.href=long?'/jobe3-career-guides/online-jobs/10-minute-typing-test/#ten-minute-'+item.id:'/jobe3-career-guides/online-jobs/5-minute-typing-test/#five-minute-'+item.id;
   switchLink.textContent=long?'Take a 10-minute test →':'Take a 5-minute test →';
   by('free').setAttribute('aria-pressed',String(!wholeMode));
   by('whole').setAttribute('aria-pressed',String(wholeMode));
   set('method',wholeMode?'Copy to the end. Compare your time against the target.':'Practise at your own pace with live corrections.');
 }
 root.querySelector('.et-choose').hidden=long;
 if(by('title')){
   by('title').hidden=!long;
   set('title',item.name);
 }
 if(!ten)by('ten-link').hidden=long;
 for(const btn of lengths)btn.setAttribute('aria-pressed',String(btn.dataset.length===(long?item.id:item.id.startsWith('W')?'':'P01')));
 target();
 if(goal)goal.closest('.et-target').hidden=drill||(!timed&&!wholeMode);
 input.value='';input.readOnly=false;source.scrollTop=0;input.maxLength=timed&&!drill?12000:reference.length+80;
 controls(drill);
 finishButton.disabled=true;
 finishButton.textContent=drill?'Finish retry':timed?'End early':wholeMode?'Finish text':'Finish paragraph';
 set('reset',drill?'Back to original':'Restart');
 set('focus',drill?'Missed sentences':(timed?'Starts with ':'')+item.text.split(' ').length+' words · '+item.focus);
 set('tip',drill?'Retype the highlighted passage. This practice will not change your history.':timed?'Start typing to begin. Continue with one space between passages.':wholeMode?'Type to start. At the end, choose Finish text if errors remain.':'Copy this paragraph at your own pace, then finish.');
 notice.textContent='';output.hidden=true;
 by('history').replaceChildren();
 by('time-label').textContent=timed&&!drill?'Time left':'Elapsed';
 if(!drill)panel=window.jobeTypingPanel(by('history'),(lab?duration+'-'+format+'-'+lab.config.text+'-':'')+(ten?'ten-':timed?'five-':wholeMode?'full-':'paragraph-')+item.id,null,
     item.id+(lab?' · '+durationName:ten?' · 10 minutes':timed?' · 5 minutes':wholeMode?' · Full text':' · Paragraph'));
 running(0);render(align(''));
}
function choose(item,focus=true){
 startup(item);
 history.replaceState(null,'','#'+root.id+(wholeMode?'-test-':'-')+item.id);
 if(focus)bringIntoView();
}
function bringIntoView(){
 input.focus({preventScroll:true});
 source.scrollIntoView({block:'center'});
}
function describe(char){
 return char===' '?'space':char==='\n'?'line break':char;
}
function sentences(edits){
 const mistakes=new Set();
 let i=0;
 for(const match of reference.matchAll(/(?:\b[A-Z]\.\s|.)*?(?:[.!?]"?(?=\s|$)|$)/g)){
   const end=match.index+match[0].length;
   while(i<edits.length&&(edits[i].at<end||end===reference.length)){
     if(match[0].trim())mistakes.add(match[0].trim());
     i++;
   }
   if(i===edits.length||mistakes.size>=5)break;
 }
 return [...mistakes].join(' ');
}
function review(edits){
 const list=by('review');
 list.replaceChildren();
 by('retry').hidden=edits.length===0;
 if(!edits.length)return;
 const samples=node('ol','');
 for(const e of edits.slice(0,8)){
   const action=!e.actual?'Missing '+describe(e.expected):!e.expected?'Extra '+describe(e.actual):
     'Expected '+describe(e.expected)+', typed '+describe(e.actual);
   const line=node('li','Character '+(e.at+1)+'. '+action);
   const context=node('samp','');
   context.append(reference.slice(Math.max(0,e.at-11),e.at),
     node('mark',e.expected===' '?'␣':e.expected||'⁺'),
     reference.slice(e.at+(e.expected?1:0),e.at+12));
   line.append(context);
   samples.append(line);
 }
 retryText=sentences(edits);
 by('retry').hidden=!retryText;
 list.append(node('b',edits.length>8?'First 8 corrections':edits.length===1?'One correction':'Corrections'),samples);
 if(retryText)list.append(node('p','Retry up to five affected sentences. Your original result stays in history.'));
}
function finish(expired=false){
 if(!active())return;
 const seconds=expired?duration:elapsed();
 if(!timed&&wholeMode&&!drill&&previous.length<reference.length&&!(previous.length>=reference.length*.95&&previous.endsWith(reference.slice(-12)))){
   notice.textContent='Finish the last line or correct any skipped characters first. Restart discards this attempt.';
   input.focus({preventScroll:true});return;
 }
 clearInterval(interval);ended=true;input.readOnly=true;finishButton.disabled=true;
 controls(drill);
 if(goal)goal.disabled=true;
 const isTest=timed&&!drill;
 const result=align(previous,!isTest,true);
 const full=!drill&&previous.length>0&&seconds>=5&&(isTest?expired:previous.length>=reference.length*.95);
 const speed=previous.length*12/Math.max(seconds,1);
 running(seconds);render(result);
 if(!isTest&&full)by('progress').value=100;
 output.hidden=false;
 set('verdict',drill?'Sentence review':full?(ten?'Ten minutes complete':isTest?durationName+' test complete':wholeMode?'Full text complete':'Paragraph complete'):'Practice only');
 const detail=previous.length+' characters in '+seconds.toFixed(1)+' s. '+result.edits.length+(result.edits.length===1?' edit needed.':' edits needed.');
 let tip='';
 if(!full&&!drill){
   if(isTest)tip=expired?' Time is up. The box was empty, so no score was saved.':
     ' Ended early. Finish the full '+durationName+' test with text in the box to save a score.';
   else tip=seconds<5?' Type for at least five seconds for a saved score.':' Type at least 95% of the passage length to save a score.';
 }
 set('details',detail+tip);
 let shareStats;
 if(full){
   panel.finish(seconds,speed,result.accuracy,true);
   by('longer').hidden=duration!==300;
   if(duration===300)by('ten-link').hidden=true;
   const stats={id:chosen.id,title:chosen.name,label:lab?durationName+' test':ten?'10-minute test':timed?'5-minute test':wholeMode?'Full text test':'Paragraph practice',
     speed,seconds,timed:isTest,count:previous.length,accuracy:result.accuracy,errors:result.edits.length,
     goal:timed||wholeMode?Number(goal.value):null,format,length:chosen.text.length};
   if(isTest)shareStats={...stats,history:panel.history?.().slice(1)??[]};
   window.jobeTypingResults(stats,timed&&[300,600].includes(duration)?stamps:null,result.edits,missed=>{
      const minuteRetry=sentences(missed);
      if(minuteRetry){startup(chosen,minuteRetry);bringIntoView()}
   });
 }
 notice.textContent='';
 review(result.edits);
 if(preset&&!drill){
  const words=previous.trim().split(/\s+/).filter(Boolean).length;
  const actual=format==='Railway'?words:previous.length,need=format==='Railway'?300:Math.round(duration*preset[1]/12);
  const note=document.createElement('p');note.textContent=format+' · '+actual+' / '+need+(format==='Railway'?' words':' characters')+' · '+(!full?'Partial attempt':actual>=need?'Pace reached':'Below pace')+'. Accuracy is scored separately.';
  by('analysis').prepend(note)
 }
 if(lab&&!drill&&previous.length){
  const wrong=[...badKeys].sort((a,b)=>b[1]-a[1]);
  if(wrong.length){
   const map=document.createElement('div');map.className='bar';map.textContent='Missed keys (including corrections)';
   for(const [k,n] of wrong){const tile=document.createElement('kbd');tile.textContent=(k===' '?'Space':k)+' × '+n;tile.style.cssText='border:1px solid currentColor;padding:5px;border-radius:5px;background:rgba(238,113,25,'+Math.min(.7,n*.14)+')';map.append(tile)}
   by('analysis').append(map);
   if(missedWords.size){const words=[...missedWords].slice(0,20).join(' '),practice=document.createElement('button');practice.type='button';practice.textContent='Practise missed words · '+words;practice.onclick=()=>{startup(chosen,words);bringIntoView()};map.append(practice)}
  }
  lab.round={task:String(passages.indexOf(chosen)),...(lab.randomSeed?{seed:String(lab.randomSeed)}:{})};lab.score(result.accuracy,100,(preset?format+' · ':'')+(seconds<5?'Under 5s · speed unavailable':speed.toFixed(1)+' WPM')+' · '+previous.length+' characters',seconds,wrong.map(([k,n])=>'Expected '+(k===' '?'space':k)+' · '+n),full)
 }
 if(shareStats)document.dispatchEvent(new CustomEvent('typing-practice-complete',{detail:shareStats}));
 score=null;
 output.focus({preventScroll:true});
 output.scrollIntoView({block:'start'});
}
function tick(){
 if(!active())return;
 const s=elapsed();
 if(timed&&!drill&&s>=duration){finish(true);return}
 if(Math.floor(s)!==minute){minute=Math.floor(s);running(s);graph(s)}
}
function refuse(event){
 event.preventDefault();
 notice.textContent='Please type the text yourself. Pasting and dropping text are disabled.';
}
for(const name of ['paste','drop'])input.addEventListener(name,refuse);
input.addEventListener('beforeinput',e=>{
 if(/paste|drop|yank/i.test(e.inputType))refuse(e);
});
input.addEventListener('input',event=>{
 if(ended)return;
 if(active()&&timed&&!drill&&elapsed()>=duration){input.value=previous;finish(true);return}
 const value=input.value;
 if(/paste|drop|yank/i.test(event.inputType)){
   input.value=previous;refuse(event);return;
 }
 if(started===null){
   if(!value)return;
   started=performance.now();interval=setInterval(tick,200);
   controls(true);finishButton.disabled=false;
   if(timed&&!drill)set('tip','Timer running. Changing tabs does not pause it.');
 }
 notice.textContent='';
 if(timed&&!drill&&reference.length-value.length<900)reference+=' '+sequence;
 if(timed&&!drill)record(value,elapsed());
 const result=align(value);
 if(lab&&value.length===previous.length+1&&value.startsWith(previous)&&reference[previous.length]!==value.at(-1)){
  const k=reference[previous.length]?.toUpperCase()||'?';const pos=previous.length;const word=reference.slice(reference.lastIndexOf(' ',pos-1)+1,pos)+reference.slice(pos).split(/\s/)[0];if(word)missedWords.add(word);
   badKeys.set(k,(badKeys.get(k)||0)+1)
 }
 previous=value;render(result);running(elapsed());
 if((!timed||drill)&&value===reference)finish();
 else if(wholeMode&&!drill&&value.length>=reference.length)
   notice.textContent='At the end? Choose Finish text to see your corrections.';
});
const abandon=()=>!active()||confirm('Discard this attempt and start again?');
finishButton.onclick=()=>{if(timed&&!drill&&elapsed()>=duration)finish(true);else finish()};
function changeRun(fn){
 if(active()&&window.confirmWidgetReset)window.confirmWidgetReset(fn);
 else if(abandon())fn();
}
by('reset').onclick=()=>changeRun(()=>choose(chosen));
by('retry').onclick=()=>{startup(chosen,retryText);bringIntoView()};
by('next').onclick=()=>changeRun(()=>choose(passages[(passages.indexOf(chosen)+1)%passages.length]));
by('font').onclick=e=>{
 e.currentTarget.setAttribute('aria-pressed',String(source.classList.toggle('et-large')));
 if(!ended)draw(align(previous));
};
level.onchange=()=>choose(passages.find(p=>p.level===level.value),false);
chooser.onchange=()=>choose(passages.find(p=>p.id===chooser.value),false);
for(const a of document.querySelectorAll('[data-practise]'))a.onclick=e=>{
 e.preventDefault();if(abandon()){wholeMode=false;choose(passages.find(p=>p.id===a.dataset.practise))}
};
document.addEventListener('visibilitychange',tick);
for(const b of lengths)b.onclick=()=>choose(passages.find(p=>p.id===b.dataset.length),false);
if(!timed){
 for(const btn of [by('free'),by('whole')])btn.onclick=()=>{
   wholeMode=btn===by('whole');choose(chosen,false);
 };
 for(const a of root.parentNode.querySelectorAll('[data-full]'))a.onclick=e=>{
   e.preventDefault();if(abandon()){wholeMode=true;choose(passages.find(p=>p.id===a.dataset.full))}
 };
}
const linked=()=>passages.find(p=>location.hash==='#'+root.id+'-'+p.id||(!timed&&location.hash==='#'+root.id+'-test-'+p.id));
function openLinked(){
 const item=linked();
 if(item&&!active()){
   wholeMode=!timed&&location.hash.startsWith('#'+root.id+'-test-');
   startup(item);
   requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));
 }
}
window.addEventListener('hashchange',openLinked);
const replay=lab?new URLSearchParams(location.search).get('task'):null;
if(linked())openLinked();else startup((replay!==null&&/^\d+$/.test(replay)&&passages[Number(replay)])||passages[lab?.daily?lab.seed%passages.length:0]);
source.addEventListener('click',()=>{if(!ended&&window.getSelection().isCollapsed)input.focus()});
})();

