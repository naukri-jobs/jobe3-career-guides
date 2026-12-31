(() => {
'use strict';
const el = id => document.getElementById('dest-' + id);
const root = el('test'), source = el('source'), input = el('input'), clock = el('time');
const papers = JSON.parse(el('papers').textContent);
const modes = [el('full'), el('quick')], select = el('paper'), result = el('result');
const exam = root.dataset.exam, minutes = Number(root.dataset.minutes), goal = Number(root.dataset.goal);
const cpct = exam==='cpct-english', rrb = exam==='rrb-ntpc', chsl = exam==='ssc-chsl';
const wordExam = cpct || rrb;
const dialog = el('confirm'), historyKey = 'jobe3.'+exam+'.scores.1';
const number = (n, digits=0) => n.toLocaleString('en-IN', {maximumFractionDigits:digits});
const characters = n => number(n)+(n===1?' character':' characters');
const time = s => String(Math.floor(s/60)).padStart(2,'0') + ':' + String(s%60).padStart(2,'0');
const percent = n => wordExam ? number(n,2)+'%' : n === 100 ? '100%' : Math.min(99.9,n).toFixed(1)+'%';
const text = (id, str) => { if(el(id).textContent !== str) el(id).textContent = str };
function node(tag, value, css) {
  const n = document.createElement(tag);
  if (value != null) n.textContent = value;
  if (css) n.className = css;
  return n;
}
function button(caption, action, primary=false) {
  const n=node('button',caption,primary?'dest-primary':'');
  n.type='button'; n.dataset.action=action;
  return n;
}
let paper=0, warm=false, drill=-1, reference='', duration, target, start=null, tickId;
let last=null, stage='ready', doneAction=null, font=17, lastRemaining, timerOrigin;
let snapshot='', attempted=false;
const now=()=>Math.max(performance.now()-start,Date.now()-timerOrigin,0)/1000;
const active=()=>stage==='running';
const started=()=>stage==='running'||stage==='ready';
const currentPaper=()=>papers[paper];
const modeLabel=()=>warm?'Warm-up':'Mock';
const targetCount=()=>warm?Math.ceil(goal/minutes):goal;
let phase='', testOnly=false, passedAt=null, completedLap=0, wordScore, liveWords;
function prepareWordScore(){
  if(wordExam)wordScore=window.TypingWords.matcher(reference,phase==='test'?goal:0);
}
const rehearsal=()=>phase==='warm' || phase==='break';
const exercise=()=>drill>=0 && drill===last.sentences.length ? last.exercise : null;
const titleForPaper=()=>'Paper '+String(paper+1).padStart(2,'0')+' · ';
function phases(){
  if(!rrb)return;
  el('phases').hidden=testOnly||drill>=0;
  el('break').hidden=phase!=='break';
  for (const [i,step] of [...el('phases').children].entries()){
    if(i===['warm','break','test'].indexOf(phase))step.setAttribute('aria-current','step');
    else step.removeAttribute('aria-current');
  }
  text('time-label',phase==='warm'?'Warm-up':phase==='break'?'Break':phase==='test'?'Test left':'Time left');
}
function setPassage(){
  const base=currentPaper().text;
  reference=drill>=0?(exercise()||last.sentences[drill]).phrase:base;
  if(rrb && phase==='test')reference+=' '+base;
  prepareWordScore();
  if(exercise())duration=exercise().duration;
  else if(drill>=0)duration=Math.max(60,Math.ceil(reference.length*0.45/15)*15);
  else duration=warm||rehearsal()?60:minutes*60;
  target=drill>=0?(wordExam?window.TypingWords.tokens(reference).length:reference.length):rehearsal()?30:targetCount();
  const label=phase==='warm'?'1 min warm-up':phase==='break'?'1 min break':
    warm?'1 min warm-up':minutes+' min '+(rrb?'test':'mock');
  el('setup').dataset.paper=titleForPaper()+label;
  phases();
  text('count-label',wordExam?(cpct?'Correct':'Words'):'Characters');
  text('speed-label',wordExam&&cpct?'Net WPM':'Gross WPM');
  text('target',' / '+number(target));
  el('progress').max=target;
  el('progress').setAttribute('aria-label',wordExam?(cpct?'Correct words':'Words typed')+' towards target':'Characters towards target');
  input.value=''; input.readOnly=phase==='break'; input.scrollTop=0;
  input.placeholder=input.readOnly?'The test starts after the break…':'Start with “'+reference.split(' ').slice(0,4).join(' ')+'…”';
  input.maxLength=drill>=0?reference.length+100:wordExam?reference.length+500:2700;
  lastRemaining=duration;
  text('time',time(duration));
  clock.classList.remove('urgent');
  text('source-head',exercise()?exercise().label:drill>=0?'Retry '+(drill+1)+' of '+last.sentences.length:
    cpct?(warm?'Goal · 30 correct':'Goal · 450 correct'):rrb?'Passage · 300 words':
    warm?'Passage · '+number(target)+' char goal':'Passage · '+number(goal)+' chars');
  source.scrollTop=0;
}
const stateName={missing:'Missing',extra:'Extra',case:'Capitalisation',spacing:'Spacing',punctuation:'Punctuation',changed:'Changed'};
const alertUser = msg => text('alert',msg);

function reset(next=-1) {
  clearInterval(tickId);
  drill=next;
  const retry=drill>=0;
  stage='ready'; start=null; timerOrigin=null;snapshot='';attempted=false;
  phase=rrb&&!retry?(testOnly?'test':'warm'):'';
  passedAt=null;completedLap=0;
  setPassage();
  el('setup').hidden=retry;
  if(el('print'))el('print').hidden=retry;
  el('go').hidden=false;
  el('clear').disabled=false;
  el('drill').hidden=!retry;
  if(retry) text('drill-title',(exercise()?.label||'Retry '+(drill+1)+' of '+last.sentences.length)+' · '+duration+' seconds');
  result.hidden=true;
  el('work').hidden=el('running').hidden=false;
  root.classList.remove('in-test','is-result','small-view');
  select.disabled=false; select.value=paper;
  modes.forEach((n,i)=>{n.disabled=false;n.setAttribute('aria-pressed',String(i===Number(rrb?testOnly:warm)))});
  el('reset').hidden=true;
  text('go',retry?'Start retry →':warm?'Start typing →':chsl?'Start 10-minute test →':cpct?'Start English practice →':rrb?(testOnly?'Start 10-minute test →':'Start full simulation →'):'Start typing →');
  text('state','Ready');
  text('hint',exercise()?'Practise for '+duration+' seconds. Your original result stays separate.':
    retry?'Retype the sentence exactly. The timer starts on your first character.':
    cpct?'Net WPM = correct words ÷ minutes. Type to start. Space completes a word.':
    rrb&&!testOnly?'Type to start the warm-up. The break and test follow automatically.':
    warm?'Aim for '+number(target)+' characters in one minute. Start on your first character.':'The timer starts with your first character.');
  alertUser('');
  text('notice','');

  update();
  source.scrollTop=0;
}
function liveScore() {
  const cursor=document.activeElement===input?input.selectionStart:input.value.length;
  return window.SscScore.live(reference,input.value,cursor);
}
function renderSource(row) {
  const {states,extraAt,caret,focus:watching}=row;
  const lines=document.createDocumentFragment();
  let focus;
  const cuts=new Set(extraAt);
  // Coalesce contiguous matches so a 2,000-character paper stays cheap on phones.
  const lapWidth=currentPaper().text.length+1;
  const visibleEnd=phase==='test'?Math.min(reference.length,(Math.floor((caret+1)/lapWidth)+1)*lapWidth-1):reference.length;
  for(let i=0;i<visibleEnd;) {
    if(cuts.has(i)) lines.append(node('span','','dest-extra'));
    if(i===watching) {
      focus=node('span',reference[i],'dest-current');
      lines.append(focus);i++;continue;
    }
    if(i>=caret) {
      lines.append(document.createTextNode(reference.slice(i,visibleEnd)));break;
    }
    const mark=states[i];
    let j=i+1;
    while(j<caret&&j!==watching&&states[j]===mark&&!cuts.has(j)) j++;
    lines.append(node('span',reference.slice(i,j),'dest-'+mark));
    i=j;
  }
  if(cuts.has(reference.length))lines.append(node('span','','dest-extra'));
  source.replaceChildren(lines);
  if(!input.value){source.scrollTop=0;return}
  if(!focus){source.scrollTop=source.scrollHeight;return}
  const top=focus.offsetTop-source.scrollTop;
  if(top<8||top+focus.offsetHeight>source.clientHeight-10)
    source.scrollTop=focus.offsetTop-Math.floor(source.clientHeight*.32);
}
function metrics(elapsed) {
  const left=Math.max(0,Math.ceil(duration-elapsed));
  if(left!==lastRemaining){
    if(lastRemaining>10 && left>0 && left<=10)text('notice',left+' seconds left.');
    lastRemaining=left;
    text('time',time(left));clock.classList.toggle('urgent',left<=10);
  }
  const perMinute=wordExam?(cpct?liveWords.correct:liveWords.total):input.value.length/5;
  text('wpm',elapsed>=5&&phase!=='break'?(perMinute*60/elapsed).toFixed(1):'—');
}
function update() {
  const value=input.value;
  let row=liveScore();
  // Let fast typists continue beyond two copies instead of quietly truncating
  // the answer at 600 words. Only allocate another passage when it is needed.
  if(phase==='test'&&row.caret===reference.length){
    reference+=' '+currentPaper().text;
    prepareWordScore();
    input.maxLength=reference.length+500;
    row=liveScore();
  }
  renderSource(row);
  if(wordExam)liveWords=wordScore(value,cpct&&row.caret<reference.length);
  const count=wordExam?(cpct?liveWords.correct:liveWords.total):value.length;
  el('progress').value=Math.min(count,target);
  text('count',number(count));
  const accuracy=wordExam?liveWords:row;
  text('accuracy',(wordExam?liveWords.total:value.length)?percent(accuracy.accuracy):'—');
  metrics(active()?now():0);
  if(!active())return;
  if(rehearsal()){
    text('go','End simulation');
    text('hint',phase==='warm'?'Warm-up only. Your text clears before the break.':'The clock will start the test automatically.');
    return;
  }
  if(phase==='test'){
    const size=currentPaper().text.length;
    const lap=liveWords.passes.findIndex((pass,i)=>
      pass.skipped===0 && pass.matches>pass.changes && row.caret>=(i+1)*(size+1)-1) + 1;
    if(lap!==completedLap){
      completedLap=lap;
      passedAt=lap?now():null;
    }
    text('source-head',row.caret>=size?'Repeat · from the start':'Passage · 300 words');
    text('go','Finish early');
    text('hint',row.caret>=size?(passedAt===null?'Check for missing words. You can continue from the start after a space.':
      (completedLap===1?'First pass':'Copy '+completedLap)+' in '+time(Math.ceil(passedAt))+(row.caret===size?'. Press Space and start again.':'. Keep typing until time runs out.')):
      'Complete the whole passage. Extra words alone do not count as a full pass.');
    return;
  }
  const errors=row.extra+row.missed+row.changed;
  attempted=row.caret===reference.length;
  text('go',attempted&&((drill<0&&!warm)||value===reference)?'Finish now':'Finish early');
  text('hint',value===reference?'All characters match. Finish now to see your result.':
    (errors ? number(errors)+' character '+(errors===1?'error':'errors')+' · You can still edit your answer.' :
      value.length ? 'No errors so far. Keep going.' : 'The timer is still running.'));
}
function tick(){
  if(!active())return;
  // Advance from the scheduled deadline even when background tabs delay ticks.
  while(rehearsal() && now()>=duration){
    const keepFocus=document.activeElement===input||dialog.open;
    doneAction=null;
    if(dialog.open)dialog.close();
    start+=duration*1000;
    timerOrigin+=duration*1000;
    phase=phase==='warm'?'break':'test';
    snapshot='';attempted=false;
    setPassage();
    text('state',phase==='break'?'Break':'Typing');
    text('notice',phase==='break'?'One-minute break. The test starts automatically.':'Your 10-minute test has started.');
    alertUser('');
    update();
    if(keepFocus && phase==='test')focusInput();
  }
  const elapsed=now();
  if(elapsed>=duration){finish('time');return}
  metrics(elapsed);
}
function focusInput() {
  input.focus({preventScroll:true});
  align();
}
function align(){
  if(!started())return;
  const vh=window.visualViewport?.height||innerHeight;
  // A touch on Finish/Restart blurs the answer before click. Keep controls
  // in the same place until the visual viewport actually grows again.
  const short=vh<540 && (active() || drill>=0 || document.activeElement===input);
  root.classList.toggle('small-view',short);
  root.style.setProperty('--dest-viewport',Math.round(vh)+'px');
  if(document.activeElement!==input)return;
  const compact=innerWidth<=760||short;
  const top=(compact?el('metrics'):root).getBoundingClientRect().top;
  const bottom=input.getBoundingClientRect().bottom;
  const y=window.visualViewport?.offsetTop||0;
  const offset=compact||root.getBoundingClientRect().right+85>innerWidth?58:6;
  if(bottom>y+vh-10||top<y+offset||compact)
    window.scrollBy({top:Math.max(top-y-offset,bottom-y-vh+10),behavior:'instant'});
}
function begin(){
  stage='running';start=performance.now();timerOrigin=Date.now();
  root.classList.add('in-test');
  select.disabled=true; modes.forEach(n=>n.disabled=true);
  el('clear').disabled=true;
  if(el('print'))el('print').hidden=true;
  text('state','Typing');el('reset').hidden=false;
  align();
  tickId=setInterval(tick,200);
}
function confirmStep(title,note,yes,action,back='Keep typing'){
  doneAction=action;
  text('question',title);text('warning',note);
  text('yes',yes);text('stay',back);
  dialog.showModal();
  el('stay').focus();
}
function cancel(){
  doneAction=null;
  dialog.close();
  if(active())focusInput();
}
el('stay').onclick=cancel;
dialog.addEventListener('cancel',e=>{e.preventDefault();cancel()});
el('yes').onclick=()=>{
  if(active()&&now()>=duration){tick();return}
  const fn=doneAction;
  doneAction=null;dialog.close();fn?.();
};
function backToResult(){
  clearInterval(tickId);
  drill=-1;
  reference=last.reference;
  if(el('print'))el('print').hidden=false;
  showResult(last);
}
function requestBack(){
  if(!active())return backToResult();
  confirmStep('Leave this retry?','Your original result will stay available. This retry will be discarded.','Leave retry',backToResult);
}
el('go').onclick=()=>{
  if(!active())return focusInput();
  if(now()>=duration)return tick();
  if(rehearsal()){
    confirmStep('End this simulation?','No score will be saved. This stops the warm-up and the scheduled test.','End simulation',()=>reset(),'Continue');
    return;
  }
  if(input.value===reference && phase!=='test')return finish('complete');
  if(attempted&&drill<0&&!warm){
    confirmStep('Hand in this paper?','You reached the end with errors. You can still correct them while the timer runs.','Finish now',()=>finish('complete'));
    return;
  }
  confirmStep('Finish early?','The timer keeps running. A partial attempt shows your mistakes but does not enter your history.','Finish early',()=>finish('early'));
};
el('reset').onclick=()=>confirmStep('Restart this '+(exercise()?'drill':drill>=0?'sentence':'paper')+'?',
  'Your current answer will be cleared. The clock keeps running until you confirm.','Restart',()=>{reset(drill);focusInput()});
modes.forEach((n,i)=>n.onclick=()=>{
  if(stage!=='ready'||(rrb?testOnly:warm)===!!i)return;
  if(rrb)testOnly=!!i;else warm=!!i;
  reset();
});
select.onchange=()=>{if(stage==='ready'){paper=select.selectedIndex;reset()}};
for(const [id,delta] of [['smaller',-1],['larger',1]])el(id).onclick=()=>{
  font=Math.min(23,Math.max(15,font+delta));
  root.style.setProperty('--dest-size',font+'px');
  el('smaller').disabled=font<=15;el('larger').disabled=font>=23;
  if(active()&&phase!=='break')focusInput();
  if(started())update();
};
function refuse(e){
  e.preventDefault();
  alertUser('Type the text yourself. Pasting and dropping text are off.');
}
input.addEventListener('paste',refuse);
input.addEventListener('drop',refuse);
input.addEventListener('beforeinput',e=>{
  if(!started()||phase==='break'||active()&&now()>=duration){e.preventDefault();tick();return}
  if(/Paste|Drop/.test(e.inputType))return refuse(e);
  if(/LineBreak|Paragraph/.test(e.inputType)){
    e.preventDefault();alertUser('No Enter needed. Lines wrap automatically.');
  }
});
input.addEventListener('input',()=>{
  if(!started())return;
  if(!active()&&input.value)begin();
  if(active()&&now()>=duration)return tick();
  snapshot=input.value;
  alertUser('');
  update();
});
input.addEventListener('selectionchange',()=>{
  if(active()&&document.activeElement===input)renderSource(liveScore());
});
input.addEventListener('focus',()=>{align();setTimeout(align,250)});
input.addEventListener('blur',e=>{
  // A blank retry also has a Back button. Keeping its layout stable lets
  // the release of a tap reach the same control that received pointerdown.
  if(!active()&&drill<0&&e.relatedTarget!==el('go'))root.classList.remove('small-view');
});
window.visualViewport?.addEventListener('resize',align);
window.addEventListener('resize',align);
document.addEventListener('visibilitychange',tick);
window.addEventListener('pageshow',tick);
window.addEventListener('beforeunload',e=>{if(active()&&input.value){e.preventDefault();e.returnValue=''}});

function groupMistakes(ref,errors) {
  // Group by sentence and keep spaces between sentences in the comparison.
  const rows=[];
  let start=0;
  for(const m of ref.matchAll(/[.!?](?=\s|$)/g)){
    const end=m.index+1;
    const issues=errors.filter(e=>(e.start>=start&&e.start<end)||(end===ref.length&&e.start===end));
    if(issues.length){
      let a=start, b=Math.max(end,...issues.map(e=>e.end));
      // Keep the word before a missing or doubled inter-sentence space.
      if(a&&(issues[0].start===a||(issues[0].start===a+1&&issues[0].type==='spacing')))
        a=ref.lastIndexOf(' ',a-1)+1;
      if(b> end&&b<ref.length){const space=ref.indexOf(' ',b);b=space===-1?ref.length:space}
      rows.push({phrase:ref.slice(a,b).trim(),issues,start:a,end:b,cleared:false});
    }
    start=end;
  }
  return rows;
}
function finish(kind){
  if(!active())return;
  const elapsed=Math.min(now(),duration);
  if(elapsed>=duration)kind='time';
  clearInterval(tickId);
  stage='finished';doneAction=null;
  text('notice','');
  if(dialog.open)dialog.close();
  const answer=snapshot;
  input.value=answer;
  input.readOnly=true;input.blur();
  root.classList.remove('small-view','in-test');
  const score=window.SscScore.compare(reference,answer);
  const record={kind,elapsed,score,reference,count:answer.length,
    pace:elapsed>=5?answer.length*12/elapsed:null,
    sentences:groupMistakes(reference,score.errors)};
  if(wordExam){
    record.words=wordScore(answer);
    const {correct,total}=record.words;
    record.pace=elapsed>=5?(cpct?correct:total)*60/elapsed:null;
    record.gross=elapsed>=5?total*60/elapsed:null;
  }
  if(wordExam && drill<0){
    record.passedAt=passedAt;
    record.completedLap=completedLap;
    const {review,total}=record.words;
    if(cpct && review.length){
      const block=review.slice(0,60);
      const phrase=Array.from({length:60},(_,i)=>block[i%block.length]).join(' ');
      record.exercise={label:'Missed words',duration:60,phrase};
    }
    if(rrb)record.exercise={label:'Final 60 words',duration:120,phrase:currentPaper().text.split(' ').slice(-60).join(' ')};
    el('use').hidden=!total||(cpct&&elapsed<6);
  }
  if(drill<0){
    last=record;
    if(kind!=='early'&&answer.trim().length&&elapsed>=5){
      if(!(cpct&&warm))saveAttempt(record);
      root.dispatchEvent(new Event('practice-finish'));
    }
  } else if(!exercise()&&reference===answer)last.sentences[drill].cleared=true;
  showResult(record);
}
function wordSummary(r) {
  const {words:w,pace,gross,elapsed,kind,passedAt:first}=r;
  const partial=kind==='early';
  const gap=Math.max(0,targetCount()-(cpct?w.correct:w.total));
  const title=partial?'Partial attempt':cpct?(gap?'Practice complete':'Correct word target reached'):
    first===null?'First passage unfinished':r.completedLap!==1?'Full copy completed':
    w.passes[0].changes?'First pass · review changes':'First passage completed';
  const h=node('h2',title); h.id='dest-result-title';
  result.append(h);
  const stats=node('div',null,'dest-metrics');
  const items=[['Time used',time(Math.ceil(elapsed))],
    [cpct?'Correct':'Words',number(cpct?w.correct:w.total)],
    [cpct?'Net WPM':'Gross WPM',pace===null?'—':pace.toFixed(1)],
    ['Accuracy',w.total?number(w.accuracy,2)+'%':'—']];
  for(const [label,value] of items){
    const box=node('div');box.append(node('span',label),node('b',value));stats.append(box);
  }
  result.append(stats);
  if(cpct){
    result.append(node('p',number(w.correct)+' correct out of '+number(w.total)+' words typed'+
      (gross===null?'.':' · '+gross.toFixed(1)+' gross WPM.')+
      (gap?' Another '+number(gap)+' correct '+(gap===1?'word':'words')+' would reach '+targetCount()+'.':'')));
    if(w.review.length)result.append(node('p','Practise these words · '+w.review.slice(0,10).join(' · ')+(w.review.length>10?' …':''),'dest-review-words'));
    if(warm)result.append(node('p','Only full mocks enter your net speed history.'));
  }else{
    const missing=w.passes[0]?.skipped||0;
    const unverified=w.passes.length && w.passes[0].matches<=w.passes[0].changes;
    const status=first!==null?(r.completedLap===1?'First pass':'Copy '+r.completedLap)+' in '+time(Math.ceil(first))+'.':
      missing?'First copy skipped '+missing+(missing===1?' word.':' words.'):
      unverified?'Too few words match the passage to confirm a full copy.':'Finish every line at least once.';
    result.append(node('p',status+
      (gap?' You were '+gap+(gap===1?' word':' words')+' short of 300.':' You typed at least 300 words.')+
      (r.score.errors.length?' Review the edits below.':'')+' Use your own full and half error counts in the calculator.'));
  }
  if(partial)result.append(node('p','This partial score is not saved.'));
  if(pace===null)result.append(node('p','Type for at least five seconds to measure speed.'));
}
function showResult(r) {
  const retry=drill>=0;
  stage='finished';
  el('clear').disabled=false;
  el('setup').hidden=el('running').hidden=el('work').hidden=true;
  root.classList.add('is-result');
  root.classList.remove('small-view','in-test');
  result.hidden=false;result.replaceChildren();
  const {score:s,count,pace,elapsed,kind}=r;
  const errors=s.missed+s.changed+s.extra;
  const gap=Math.max(0,targetCount()-count);
  const exact=errors===0&&!s.remaining;
  if(el('print'))el('print').hidden=retry;
  result.append(node('p',(exercise()?.label||(retry?'Sentence '+(drill+1):modeLabel()))+' · '+currentPaper().title,'dest-eyebrow'));
  if(r.words&&!retry)wordSummary(r);
  else {
    const heading=exercise()?(exact?'Drill complete':'Drill result'):retry?(exact?'Sentence corrected':'Retry result'):
      kind==='early'?'Partial attempt':exact?'All '+number(goal)+' characters match':
      kind==='complete'?'Paper submitted':count>=targetCount()?'Pace target reached':'Time is up';
    result.append(node('h2',heading));
    result.querySelector('h2').id='dest-result-title';
    const stats=node('div',null,'dest-metrics');
    const unit=r.words?(cpct?'Correct':'Words'):'Characters';
    const amount=r.words?(cpct?r.words.correct:r.words.total):count;
    const accuracy=r.words?(r.words.total?number(r.words.accuracy,2)+'%':'—'):(count?percent(s.accuracy):'—');
    for(const [label,n] of [['Time used',time(Math.ceil(elapsed))],[unit,number(amount)],[cpct?'Net WPM':'Gross WPM',pace===null?'—':pace.toFixed(1)],['Accuracy',accuracy]]){
      const box=node('div');box.append(node('span',label),node('b',n));stats.append(box);
    }
    result.append(stats);
    if(pace===null)result.append(node('p','Type for at least five seconds to measure speed.'));
    let summary=exercise()?'This drill leaves your original score unchanged.':retry?(exact?'Your answer matches the original sentence.':'Read the source once more before your next try.'):
       (gap?characters(gap)+' short of the '+number(targetCount())+'-character pace target.':
        'You typed '+characters(count)+' against a target of '+number(targetCount())+'.');
    if(r.words)summary+=' '+number(r.words.correct)+' correct out of '+number(r.words.total)+' words typed.';
    else if((!warm||retry) && !(chsl && gap===s.remaining && !retry))summary+=' '+characters(s.remaining)+' unattempted.';
    if(kind==='early')summary+=' This partial score is not saved.';
    result.append(node('p',summary));
  }
  result.append(node('p',(r.words?'Character feedback · ':'')+number(s.correct)+' correct · '+number(s.missed)+' missing · '+number(s.extra)+' extra · '+number(s.changed)+' changed','dest-breakdown'));
  const actions=node('div',null,'dest-buttons');
  if(retry){
    const next=last.sentences.findIndex((g,i)=>i!==drill&&!g.cleared);
    if(!exact||exercise())actions.append(button(exercise()?'Repeat drill':'Retry sentence','again',true));
    if(next>=0)actions.append(button('Next mistake','drill-'+next,exact));
    actions.append(button('Back to result','return',exact&&next<0));
    result.append(actions,node('h3',exercise()?'Practice text':'Original sentence'),node('p',reference,'dest-quoted'),node('h3','Your answer'),node('p',input.value||'No text entered','dest-quoted'));
    if(errors)result.append(issueList(s.errors));
  }else{
    const first=r.sentences.findIndex(g=>!g.cleared);
    if(r.exercise)actions.append(button(cpct?'Practise missed words · 60s':'Retry final 60 words · 2 min','drill-'+r.sentences.length,true));
    if(first>=0)actions.append(button('Retry missed sentence','drill-'+first,!r.exercise));
    actions.append(button('Try same paper','again',!r.exercise&&first<0));
    if(warm)actions.append(button('Take '+minutes+' min mock','mock'));
    else actions.append(button('Next paper','next'));
    result.append(actions);
    if(r.words&&!el('use').hidden){
      const calc=node('a',cpct?'Check my net WPM calculation':'Try my word count in the error calculator');
      calc.href='#dest-converter';calc.onclick=()=>el('use').click();
      result.append(calc);
    }
    if(errors){
      const solved=r.sentences.filter(g=>g.cleared).length;
      result.append(node('h3','Mistake review · '+solved+' of '+r.sentences.length+(r.sentences.length===1?' sentence':' sentences')+' corrected'));
      result.append(node('p','Compare each highlight with your answer. A dot · marks a space and ∅ means no character. Each retry allows at least one minute.'));
      r.sentences.forEach((g,i)=>{
        const card=node('details',null,'dest-error');
        card.open=i===first;
        card.append(node('summary','Sentence '+(i+1)+' · '+(g.cleared?'Corrected':g.issues.length+(g.issues.length===1?' edit':' edits'))+' · '+g.phrase.slice(0,36)+(g.phrase.length>36?'…':'')));
        const sample=node('p',null,'dest-quoted');
        let pos=g.start;
        for(const e of g.issues){
          sample.append(reference.slice(pos,e.start),node('mark',e.expected.replaceAll(' ','·')||'▴'));
          pos=e.end;
        }
        sample.append(reference.slice(pos,g.end));
        card.append(sample,issueList(g.issues),button('Retry this sentence','drill-'+i));
        result.append(card);
      });
    }else if(r.words && r.words.correct<r.words.total){
      result.append(node('p','The last word is incomplete. Finish the word before submitting to earn credit.'));
    }else if(count)result.append(node('p','No errors in the text you attempted.'));
  }
  result.focus({preventScroll:true});
  root.scrollIntoView({block:'start',behavior:'instant'});
}
function issueList(errors) {
  const list=node('ul',null,'dest-issues');
  for(const item of errors){
    const itemRow=node('li');
    itemRow.append(node('strong',stateName[item.type]||'Edit'),
      'You typed ',node('code',item.actual.replaceAll(' ','·')||'∅'),
      ' Correct text ',node('code',item.expected.replaceAll(' ','·')||'∅'));
    list.append(itemRow);
  }
  return list;
}
root.addEventListener('click',e=>{
  const action=e.target.closest('button')?.dataset.action;
  if(!action)return;
  if(action==='return')return requestBack();
  if(stage!=='finished')return;
  if(action==='next')paper=(paper+1)%papers.length;
  if(action==='mock')warm=false;
  reset(action.startsWith('drill-')?Number(action.slice(6)):action==='again'?drill:-1);
  focusInput();
});
let attempts=[];
let persistent=true;
function readAttempts(){
  if(!persistent)return;
  let value;
  try{value=localStorage.getItem(historyKey)}catch{persistent=false;return}
  let saved;
  try{saved=JSON.parse(value||'[]')}catch{saved=[]}
  attempts=Array.isArray(saved)?saved.filter(a=>
    a&&Number.isInteger(a.paper)&&a.paper>=0&&a.paper<papers.length&&typeof a.warm==='boolean'&&
    Number.isFinite(a.pace)&&a.pace>=0&&a.pace<=6480&&
    Number.isFinite(a.accuracy)&&a.accuracy>=0&&a.accuracy<=100&&
    Number.isSafeInteger(a.at)&&a.at>0&&Number.isFinite(new Date(a.at).valueOf())
  ).slice(0,5):[];
}
function refreshHistory(){readAttempts();history()}
window.addEventListener('pageshow',e=>{if(e.persisted)refreshHistory()});
window.addEventListener('storage',e=>{if(e.key===historyKey||e.key===null)refreshHistory()});
function history(){
  const list=el('list');
  list.replaceChildren();
  if(!attempts.length){
    list.append(node('p',wordExam?'Complete a timed test to compare your scores here.':'Complete a mock or warm-up to compare your scores here.','dest-empty'));
  }
  if(wordExam&&attempts.length>=2){
    const change=attempts[0].pace-attempts[1].pace;
    list.append(node('p',(change>0?'+':'')+change.toFixed(1)+(cpct?' net':' gross')+' WPM since your previous mock','dest-review-words'));
  }
  for(const a of attempts){
    const row=node('div',null,'dest-row');
    const left=node('div');
    left.append(node('strong',(a.warm?'Warm-up':'Mock')+' · Paper '+(a.paper+1)),
      node('small',new Date(a.at).toLocaleString('en-IN',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})));
    row.append(left,node('b',a.pace.toFixed(1)+(cpct?' NWPM':' WPM')),node('span',percent(a.accuracy)));
    list.append(row);
  }
  el('clear').hidden=attempts.length===0;
  if(!persistent)list.append(node('small','Storage unavailable. New attempts are visible only until you leave this page.'));
}
function saveAttempt(r){
  readAttempts();
  attempts=[{at:Date.now(),paper,warm,pace:r.pace,accuracy:r.words?.accuracy??r.score.accuracy},...attempts].slice(0,5);
  try{localStorage.setItem(historyKey,JSON.stringify(attempts))}catch{persistent=false}
  history();
}
el('clear').onclick=()=>{
  if(active())return;
  confirmStep('Clear my attempts?','Remove the saved '+root.getAttribute('aria-label')+' scores from this browser.','Clear scores',()=>{
    try{localStorage.removeItem(historyKey)}catch{persistent=false}
    attempts=[];history();
  },'Cancel');
};
function wordCalculator(){
  const fields=['value','valid','third'].map(el), out=el('converted');
  const [total,amount,third]=fields.map(f=>f.valueAsNumber);
  if(fields.some(f=>!f.validity.valid||!Number.isFinite(f.valueAsNumber))){
    out.textContent=cpct?'Enter whole word counts and a duration of 0.1 to 180 minutes.':'Enter a positive word count and whole, non-negative error counts.';
    return;
  }
  if(cpct){
    if(amount>total){out.textContent='Correct words cannot exceed words typed.';return}
    out.replaceChildren(node('b',number(amount/third,2)+' net WPM'),node('b',number(total/third,2)+' gross WPM'),
      node('span',number(amount)+' ÷ '+number(third,4)+' minutes · '+number(100*amount/total,2)+'% accuracy'));
  }else{
    const {allowance,errors,speed}=window.TypingWords.penalty(total,amount,third);
    out.replaceChildren(node('b',number(speed,2)+' adjusted WPM'),node('b',number(total/10,2)+' gross WPM'),
      node('span',number(amount+third/2,2)+' weighted errors · '+number(allowance,2)+' allowed · '+number(errors,2)+' counted'),
      node('span','('+number(total)+' − '+number(errors*10,2)+') ÷ 10'+(total<errors*10?' · practice display stops at zero':'')));
    if(total<300)out.append(node('span','Below 300 words. A full passage is also required.'));
  }
}
function convert(){
  if(wordExam)return wordCalculator();
  const amount=el('value'), minutes=el('min'), unit=el('unit').value;
  const n=amount.valueAsNumber, m=minutes.valueAsNumber, out=el('converted');
  if(!Number.isFinite(n)||!amount.validity.valid||unit==='chars'&&!Number.isInteger(n)||
     !Number.isFinite(m)||!minutes.validity.valid){
    const badTime=!Number.isFinite(m)||!minutes.validity.valid;
    out.textContent=badTime?'Enter a duration between 0.1 and 180 minutes.':
      unit==='chars'?'Enter 1 to 10,00,000 whole characters.':'Enter a positive speed up to 10,00,000.';
    return;
  }
  const wpm=unit==='kdph'?n/300:unit==='chars'?n/(m*5):n;
  const fmt=n=>n>0&&n<.01?'<0.01':number(n,2);
  out.replaceChildren();
  out.append(node('b',fmt(wpm)+' WPM'),node('b',fmt(wpm*300)+' KDPH'),
    node('span',characters(Math.ceil(Number((wpm*m*5).toFixed(8))))+' in '+number(m,3)+(m===1?' minute':' minutes')));
}
for(const k of wordExam?['value','valid','third']:['value','unit','min'])el(k).addEventListener('input',convert);
if(wordExam){
  el('example').onclick=()=>{
    for(const k of ['value','valid','third'])el(k).value=el(k).defaultValue;
    convert();
  };
  el('use').onclick=()=>{
    if(!last?.words)return;
    el('value').value=last.words.total;
    el('valid').value=cpct?last.words.correct:0;
    el('third').value=cpct?Number((last.elapsed/60).toFixed(4)):0;
    convert();
    if(rrb)el('converted').append(node('span','Your word count is filled in. Set the full and half errors yourself.'));
  };
}
if(el('print')){
  el('print').onclick=()=>{
    if(active()||drill>=0)return;
    const sheet=node('article',null,'dest-print-sheet');
    sheet.append(node('h1',root.getAttribute('aria-label')+' · Paper '+(paper+1)),
      node('h2',currentPaper().title),
      node('p',minutes+' minutes · '+(cpct?'600 words · Aim for 30 net WPM':rrb?'300 words · Repeat from the beginning if time remains':'1,750 characters · Aim for 35 WPM')),
      node('p',currentPaper().text,'dest-print-text'),
      node('p',cpct?'Date __________     Gross ______ WPM     Net ______ WPM     Accuracy ______ %':
        'Date __________________     Speed __________ WPM     Accuracy __________ %'),
      node('small','Original practice material · BIG WINNER · jobe3.com'+location.pathname));
    document.querySelector('.dest-print-sheet')?.remove();
    document.body.append(sheet);
    window.addEventListener('afterprint',()=>sheet.remove(),{once:true});
    window.print();
  };
}
for(const btn of el('converter').querySelectorAll('[data-unit]'))btn.onclick=()=>{
  el('value').value=btn.dataset.value;el('unit').value=btn.dataset.unit;
  if(btn.dataset.unit==='chars')el('min').value=minutes;
  convert();
};
// Keep both contact links available above the typing area on small screens.
const contacts=document.querySelector('.jobe-float'), lab=document.querySelector('.dest-lab');
function placeContacts(){
  if(!contacts)return;
  const top=window.visualViewport?.offsetTop||0;
  const bounds=lab.getBoundingClientRect();
  const rightEdge=bounds.right+85>innerWidth;
  const dock=rightEdge&&bounds.bottom>top&&bounds.top<top+(window.visualViewport?.height||innerHeight);
  contacts.classList.toggle('dest-dock',dock);
  if(dock){
    const crumb=document.querySelector('.dest-page .jobe-breadcrumb');
    const y=crumb.getBoundingClientRect().top;
    contacts.style.setProperty('--dest-dock-y',Math.max(top+4,y-4)+'px');
  }
}
window.addEventListener('scroll',placeContacts,{passive:true});
window.addEventListener('resize',placeContacts);
window.visualViewport?.addEventListener('resize',placeContacts);
window.visualViewport?.addEventListener('scroll',placeContacts);
reset();convert();refreshHistory();
input.disabled=false;
root.dataset.ready='true';
placeContacts();
})();
