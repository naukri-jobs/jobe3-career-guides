(()=>{
'use strict';
const root=document.getElementById('typing-challenge');
const get=id=>document.getElementById('tc-'+id);
const modes=get('modes');
const input=get('input'),source=get('source'),goal=get('goal'),notice=get('notice');
const path='/jobe3-career-guides/remote-work/typing-test-for-data-entry/';
const drills={
 speed:{title:'Beat 40 WPM',video:'68Nk_i80vm8',target:40,length:58,
   hint:'Capital A, spaces and full stop count. Keep typing until time runs out.',
   bonus:'First sentence matched'},
 words:{title:'Fix a typo',video:'8OOFzeZHoP8',target:45,length:58,type:'Words',seed:82133880,
   hint:'Type “waz” in “warehouse”. Delete the z, type r and finish the word.',
   bonus:'Typo corrected'},
 codes:{title:'Eight number codes',video:'TrSZI0Avios',target:35,length:47,type:'Numbers',seed:1791158967,
   hint:'Enter eight groups of five digits. Use one space between codes.',
   bonus:'Eight codes matched'}
};
// The embedded five-minute test already carries the same, unmodified passage bank.
const bank=JSON.parse((get('bank')||document.getElementById('et-passages')).textContent);
const query=new URLSearchParams(location.search);
const ref=document.referrer?new URL(document.referrer):null;
const fromYT=query.get('utm_source')==='youtube';
const campaign=query.get('utm_campaign'),medium=query.get('utm_medium'),content=query.get('utm_content');
const videoHash='#typing-challenge/video/two-keys';
const linkedDrills=new Map([['04-beat-40-wpm','speed'],['05-perfect-accuracy','words'],['06-eight-codes','codes']]);
const legacyDrill=fromYT&&linkedDrills.get(campaign);
function entryPoint(){
 if(fromYT){
  if(campaign==='two_keys'){
   if(medium==='qr')return 'yt_pk_qr';
   if(['comment','pinned','pinned_comment'].includes(medium)||['comment','pinned','pinned_comment'].includes(content))return 'yt_pk_comment';
   if(content==='description'||medium==='shorts')return 'yt_pk_desc';
  }
  if(['typing_pk_profile','pk_profile','two_keys_profile'].includes(campaign)||medium==='profile')return 'yt_profile';
  if(['typing_pk_long','pk_1min','1_minute_typing_test'].includes(campaign))return 'yt_long';
  if(legacyDrill)return {speed:'yt_40',words:'yt_typo',codes:'yt_codes'}[legacyDrill];
  return 'yt_other';
 }
 if(query.get('utm_source')==='telegram')return 'telegram';
 if(modes)return 'embed';
 if(ref?.origin===location.origin&&ref.pathname==='/jobe3-career-guides/watch/one-minute-typing-test/')return 'lesson';
 return /(^|\.)(youtube\.com|youtu\.be)$/.test(ref?.hostname||'')?'yt_other':'site';
}
const entry=entryPoint();
// Keep the published QR and first description working, without changing other 40 WPM links.
const videoCampaign=(fromYT&&['two_keys','typing_pk_profile','typing_pk_long','two_keys_profile','pk_profile','pk_1min','typing_pk'].includes(campaign))||
 (entry==='telegram'&&['typing_pk_tg','two_keys_tg'].includes(campaign));
const videoLanding=location.hash===videoHash||videoCampaign&&['','#typing-challenge/speed/15/40'].includes(location.hash);
const origin=entry==='yt_long'?(medium==='comment'?'comment':'video'):entry==='yt_other'?'other':entry;
const guide=root.querySelector('.tc-guide'),guideUrl=guide.getAttribute('href'),guideLabel=guide.textContent;
const clip='https://www.youtube.com/shorts/oS6U6nAQkhs';
const sent=new Set();
function track(event){
 if(modes){
  if(event==='start')root.dispatchEvent(new CustomEvent('practice-start',{bubbles:true}));
  if(event==='finish')window.finishTool?.();
  if(event==='card')window.toolLog?.('download');
  if(event==='link'||event==='share')window.toolLog?.('share');
  return;
 }
 const action='tc_'+origin+'_'+event;
 if(sent.has(action)||!window.sendSiteEvent)return;
 sent.add(action);
 window.sendSiteEvent({event:'practice',tool:path+'#typing-challenge',action,automated:!!navigator.webdriver});
}

const timeButtons=[...root.querySelectorAll('[data-seconds]')];
const drillButtons=[...root.querySelectorAll('[data-drill]')];
const allControls=[...timeButtons,...drillButtons,goal];
const fmt=n=>n.toFixed(1);
// Never round a near miss up to the pass mark on the meter, card or history.
const accuracy=n=>n<95&&n>=94.95?String(parseFloat(n.toFixed(3))):fmt(n);
const label=c=>c===' '?'space':c==='\n'?'line break':c;
const date=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const make=(tag,text,cls='')=>{const node=document.createElement(tag);node.className=cls;node.textContent=text;return node};
let drill,limit,target,required,reference,score,previous,result,start=null,done,timer,card,records,edited,typo;
const active=()=>start!==null&&!done;
const title=()=>race.context.friend?'Friend challenge':race.context.video?'Beat 48 WPM':race.context.day?'Daily sprint':drill==='speed'?'Beat '+target+' WPM':drills[drill].title;
const key=()=>'jobe3.short.v1.'+drill+'.'+limit+(race.context.day?'.daily':'');
const race=window.createTypingRace({root,get,modes,track,active,reset,focusInput,path,entry});
// A visit means the challenge came into view. Hidden widgets and ordinary article reads don't count.
function observePlay(){
 const visible=new Set();
 const check=()=>{
  if(document.hidden||root.hidden)return;
  if(visible.size)race.landing();
  if(!modes&&visible.has(input))track('view');
 };
 if(window.IntersectionObserver){
  const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(e.isIntersecting&&e.intersectionRatio>=.5)visible.add(e.target);else visible.delete(e.target);
   }
   check();
  },{threshold:[0,.5]});
  observer.observe(input);observer.observe(get('meters'));
  document.addEventListener('visibilitychange',check);
 }else{
  const fallback=()=>{
   const r=input.getBoundingClientRect();
   if(r.height&&Math.min(innerHeight,r.bottom)-Math.max(0,r.top)>=r.height*.5)visible.add(input);else visible.clear();
   check();
  };
  window.addEventListener('scroll',fallback,{passive:true});
  document.addEventListener('visibilitychange',fallback);
  requestAnimationFrame(fallback);
 }
}
function chase(){
 const n=previous.length,remaining=required-n;
 get('distance').style.transform='scaleX('+Math.min(1,n/required)+')';
 get('gap').textContent=remaining>1?remaining+' characters to win':result.accuracy<95?
  'Fix errors to reach 95%':remaining===1?'Tied! 1 more to lead':'Ahead! Keep typing';
 get('gap').classList.toggle('tv-ahead',remaining<=0&&result.accuracy>=95);
}
const memory=new Map();
let local=true;
function load(){
 if(!local)return memory.get(key())||[];
 try{
  const rows=JSON.parse(localStorage.getItem(key())||'[]');
  if(!Array.isArray(rows))return [];
  return rows.filter(r=>r&&[r.w,r.a,r.t].every(Number.isFinite)&&r.w>=0&&r.a>=0&&r.a<=100).slice(0,20);
 }catch{local=false;return memory.get(key())||[]}
}
function save(){
 memory.set(key(),records);
 if(local)try{localStorage.setItem(key(),JSON.stringify(records))}catch{local=false}
}
function showHistory(){
 const list=get('history').querySelector('ol');
 list.replaceChildren();
 const best=window.typingSocial.bestRound(records);
 get('best').textContent=best?fmt(best.w)+' WPM · '+accuracy(best.a)+'%':
  records.length?'Need 95% · Last '+accuracy(records[0].a)+'%':'No score yet';
 get('history-info').textContent=(drill==='speed'?'English speed':drills[drill].title)+' · '+limit+'s. '+(local?'Last 20 full rounds on this browser.':'Storage unavailable. Session only.')+' Best scores need 95% accuracy. Higher accuracy wins a speed tie.';
 for(const r of records)list.append(make('li',date(r.t)+' · '+fmt(r.w)+' WPM · '+accuracy(r.a)+'%'));
 get('clear').hidden=!records.length;
 get('clear-check').hidden=true;
}
window.addEventListener('storage',e=>{
 if(local&&drill&&(e.key===null||e.key===key())){records=load();showHistory()}
});
get('clear').onclick=()=>{
 get('clear').hidden=true;get('clear-check').hidden=false;get('keep').focus();
};
get('keep').onclick=()=>{
 get('clear-check').hidden=true;get('clear').hidden=false;get('clear').focus();
};
get('delete').onclick=()=>{
 records=[];save();showHistory();get('history').querySelector('summary').focus();
};
const keys=new Map();
for(const letters of ['1234567890','QWERTYUIOP','ASDFGHJKL','ZXCVBNM,.',' ']){
 const row=make('div','');
 for(const c of letters){
  const tile=make('kbd',c===' '?'Space':c);
  keys.set(c,tile);row.append(tile);
 }
 get('keyboard').append(row);
}
let currentKey;
function paint(){
 const {edits,end}=result;
 const from=Math.max(0,end-170),to=Math.min(reference.length,end+440);
 const frag=document.createDocumentFragment();
 let cursor=from;
 for(const e of edits){
  if(e.at<from||e.at>=to)continue;
  if(e.at>cursor)frag.append(make('span',reference.slice(cursor,e.at),'tc-good'));
  const err=make('span',e.expected===' '?'␣':e.expected||'⁺','tc-error');
  err.title=e.expected?'Expected '+label(e.expected):'Extra character';frag.append(err);
  cursor=e.at+Number(!!e.expected);
 }
 if(end>cursor)frag.append(make('span',reference.slice(cursor,end),'tc-good'));
 const c=reference[end],mark=make('mark',c===' '?'␣':c);
 frag.append(mark,reference.slice(end+1,to));
 source.replaceChildren(frag);
 source.scrollTop+=mark.getBoundingClientRect().top-source.getBoundingClientRect().top-source.clientHeight*.3;
 currentKey?.classList.remove('tc-lit');
 currentKey=keys.get(c?.toUpperCase());currentKey?.classList.add('tc-lit');
 const percent=previous.length?accuracy(result.accuracy)+'%':'–';
 get('accuracy').textContent=percent;
 get('accuracy').classList.toggle('tc-precise',percent.length>6);
 get('errors').textContent=edits.length;
 get('count').textContent=previous.length+(race.context.friend?'':' / '+required)+' characters';
 if(race.context.video)chase();
}
function lock(value){
 for(const field of allControls)field.disabled=value||race.fixed;
 race.lock(value);
 if(modes)get('practice').disabled=value;
}
function meter(seconds){
 const remain=Math.max(0,Math.ceil(limit-seconds));
 get('clock').textContent=Math.floor(remain/60)+':'+String(remain%60).padStart(2,'0');
 get('wpm').textContent=seconds>=1?fmt(previous.length*12/seconds):'–';
 get('progress').value=seconds;
 if(race.context.video)get('pace').style.transform='scaleX('+Math.min(1,seconds/limit*60/required)+')';
}
function reset(id,time,wpm,context={}){
 race.reset({drill:id,seconds:time,goal:wpm},context);
 clearInterval(timer);
 drill=id;limit=time;target=wpm;
 const video=!!context.video;
 required=Math.ceil(limit*target/12)+(video?1:0);
 root.classList.toggle('tc-video',video);
 root.classList.remove('tv-won','tv-compact');
 get('title').textContent=video?'Can you beat 48 WPM?':'Typing challenge';
 guide.href=video?clip:guideUrl;
 guide.textContent=video?'Watch the Short ↗':guideLabel;
 if(!modes){
  if(video){guide.target='_blank';guide.rel='noopener noreferrer'}
  else{guide.removeAttribute('target');guide.removeAttribute('rel')}
 }
 get('chase').hidden=get('video-brief').hidden=!video;
 input.setAttribute('aria-describedby',video?'tc-count tc-gap tc-rule tc-notice':'tc-count tc-hint tc-notice');
 get('ready').textContent='Start typing';
 const d=drills[id],texts=bank.map(item=>({...item}));
 // The filmed run and any invitation it generates must always begin with the same text.
 if(wpm===48){
  const first=texts.findIndex(item=>item.id==='P01');
  if(first>0)texts.unshift(...texts.splice(first,1));
 }
 if(context.day){
  const offset=Math.floor(Date.parse(context.day+'T00:00:00Z')/86400000)%texts.length;
  texts.push(...texts.splice(0,offset));
 }
 if(d.type)window.jobeTypingCore.generate(texts,d.type,d.seed);
 reference=texts.map(t=>t.text).join(' ');
 score=window.jobeTypingCore.scorer();
 start=null;done=false;card=null;typo=false;edited=false;
 previous=input.value='';input.readOnly=false;source.scrollTop=0;
 result=score(reference,'','');
 lock(false);
 root.classList.remove('tc-running','tc-done','tc-social');
 for(const b of timeButtons)b.setAttribute('aria-pressed',String(+b.dataset.seconds===limit));
 for(const b of drillButtons)b.setAttribute('aria-pressed',String(b.dataset.drill===drill));
 get('task').textContent=title();
 input.inputMode=id==='codes'?'numeric':'text';
 get('space').hidden=id!=='codes';
 get('hint').textContent=d.hint;
 get('hint').hidden=video;
 get('short').href='https://www.youtube.com/shorts/'+d.video;
 goal.value=String(target);
 get('progress').max=limit;
 get('result').hidden=get('confirm').hidden=true;
 get('run').hidden=false;
 get('reset').disabled=true;
 notice.textContent='';
 get('history').open=false;
 get('mistakes').open=false;
 records=load();showHistory();paint();meter(0);
}
function review(){
 const items=get('mistakes').querySelector('ol');
 items.replaceChildren();get('mistakes').hidden=!result.edits.length;
 get('mistakes').querySelector('summary').textContent=result.edits.length>8?'First 8 errors':'Review errors';
 for(const e of result.edits.slice(0,8)){
  const message=!e.expected?'Extra '+label(e.actual):!e.actual?'Missing '+label(e.expected):'Expected '+label(e.expected)+', typed '+label(e.actual);
  const li=make('li','Character '+(e.at+1)+' · '+message);
  const context=make('samp',reference.slice(Math.max(0,e.at-10),e.at));
  context.append(make('mark',e.expected===' '?'␣':e.expected||'⁺'),reference.slice(e.at+(e.expected?1:0),e.at+12));
  li.append(context);items.append(li);
 }
}
function finish(){
 if(!active())return;
 clearInterval(timer);done=true;
 get('confirm').hidden=true;
 input.readOnly=true;lock(false);
 root.classList.remove('tc-running','tv-compact');root.classList.add('tc-done');
 result=score(reference,previous,previous,false,true);
 score=null;
 meter(limit);paint();
 const n=previous.length,d=drills[drill],speed=n*12/limit,passed=n>=required&&result.accuracy>=95;
 const bonus=race.context.day?false:drill==='words'?edited&&previous.startsWith(reference.slice(0,26)):previous.startsWith(reference.slice(0,d.length));
 get('run').hidden=true;get('result').hidden=false;
 get('chase').hidden=get('video-brief').hidden=true;
 notice.textContent='';get('share-row').hidden=!n||!!modes&&window.lab.config.card==='Off';
 root.classList.toggle('tc-social',!get('share-row').hidden);
 get('next').textContent=limit===60?'Next drill':'Try '+(limit*2)+' seconds';
 get('verdict').textContent=!n?'No text left to score':passed?'Challenge cleared!':n>=required?'Speed reached. Now aim for accuracy.':'Time’s up. Try another round.';
 if(n){
  records=load();
  const last=records[0];
  card={w:speed,a:result.accuracy,t:Date.now()};
  race.finish({wpm:speed,accuracy:result.accuracy,passed,title:title(),previous:records,
   chars:n,span:Math.max(n,result.end),errors:result.edits.length,elapsedMs:Math.round(elapsed()*1000)});
  records=[card,...records].slice(0,20);save();showHistory();
  const delta=last?speed-last.w:0;
  get('stats').textContent=n+' characters in '+limit+'s · '+(bonus?d.bonus+' · ':'')+(last?(delta>0?'+':'')+fmt(delta)+' WPM vs last round':'First full round');
  const pace=d.length*12/15;
  const diff=speed-pace;
  get('compare').textContent='Shorts demo · '+fmt(pace)+' WPM at 100% in 15s. '+(Math.abs(diff)<0.05?'You matched the pace.':'Your pace was '+fmt(Math.abs(diff))+' WPM '+(diff>0?'faster.':'slower.'));
  get('nudge').textContent=!passed?(n<required?(required-n)+' more characters for '+target+' WPM. ':'')+(result.accuracy<95?'Check the highlighted errors and aim for 95% accuracy.':'Keep your accuracy above 95% as you build speed.'):
    (limit===60?'Try another drill with the same accuracy.':'Hold this pace for '+limit*2+' seconds next.');
  root.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
  track('finish');track(drill+'finish');track('time'+limit);
  if(passed)track('pass');
 }else{
  get('stats').textContent='No score saved.';
  get('nudge').textContent='Leave some text in the box until the timer ends.';
 }
 get('compare').hidden=!n||race.fixed;
 if(passed&&race.fixed)get('nudge').textContent='Try again to improve your score on the same text.';
 if(n&&race.context.friend&&!race.expired){
  const friend=race.context.friend;
  get('verdict').textContent='Your head-to-head result';
  get('nudge').textContent=result.accuracy<95?'Check your errors and try for 95% accuracy.':
   friend.accuracy<95||speed>friend.wpm?'Try again or invite the next player.':
   speed===friend.wpm?'At the same speed, the higher accuracy wins.':'Type '+(Math.round((friend.wpm-speed)*limit/12)+1)+' more characters at 95% accuracy to take the lead.';
 }
 if(n&&race.context.video){
  const accurate=result.accuracy>=95,tied=n===60&&accurate;
  get('verdict').textContent=passed?'You beat the video!':!accurate?'Aim for 95% accuracy':tied?'A tie at 48 WPM!':'The video won this round';
  get('compare').hidden=false;
  get('compare').replaceChildren(make('strong','You  '+fmt(speed)+' WPM'),make('span','Video  48 WPM'));
  const diff=Math.abs(n-60);
  get('nudge').textContent=passed?'You finished '+diff+' character'+(diff===1?'':'s')+' ahead. Challenge a friend on the same text.':
    (n<required?(required-n)+' more character'+(required-n===1?'':'s')+' to beat the video. ':'You have the speed. ')+
    (!accurate?'Review your errors and reach at least 95% accuracy.':tied?'Keep typing after the capital S.':'Keep the spaces and punctuation.');
  root.classList.toggle('tv-won',passed);
 }
 review();
 get('result').focus({preventScroll:true});
 showMeters();
}
const elapsed=()=>(performance.now()-start)/1000;
function tick(){
 if(!active())return;
 const t=elapsed();
 if(t>=limit)finish();else meter(t);
}
function block(e){
 race.blocked();
 e.preventDefault();notice.textContent='Type the text yourself. Paste and drop are disabled.';
}
input.onpaste=input.ondrop=block;
get('space').onpointerdown=e=>e.preventDefault();
let spaceTap=false;
get('space').onclick=e=>{
 if(done||input.value.length>=input.maxLength)return;
 input.focus({preventScroll:true});
 input.setRangeText(' ',input.selectionStart,input.selectionEnd,'end');
 spaceTap=e.isTrusted;
 input.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:' '}));
 spaceTap=false;
 input.scrollTop=input.scrollHeight;
};
input.onbeforeinput=e=>{if(/paste|drop|yank/i.test(e.inputType))block(e)};
input.oninput=e=>{
 if(done)return;
 if(active()&&elapsed()>=limit){input.value=previous;finish();return}
 if(/paste|drop|yank/i.test(e.inputType)){input.value=previous;block(e);return}
 const next=input.value;
 if(start===null){
  if(!next)return;
  start=performance.now();race.start();timer=setInterval(tick,100);
  if(race.context.video)get('ready').textContent='In progress…';
  get('reset').disabled=false;
  lock(true);root.classList.add('tc-running');
  track('view');track('start');track(drill+'start');
 }
 notice.textContent='';
 race.input(e.isTrusted||spaceTap,next.length-previous.length);
 if(drill==='words'){
  if(next===reference.slice(0,19)+'z')typo=true;
  if(typo&&next.startsWith(reference.slice(0,20)))edited=true;
 }
 result=score(reference,previous,next);previous=next;
 paint();meter(elapsed());
};
document.addEventListener('visibilitychange',tick);
window.addEventListener('pageshow',tick);
function showMeters(){
 const anchor=race.context.video&&!done&&!modes&&innerWidth>610&&innerHeight>=600?'chase':'meters';
 get(anchor).scrollIntoView({block:modes?'nearest':'start',behavior:'instant'});
}
function focusInput(){
 input.focus({preventScroll:true});
 showMeters();
}
source.onclick=()=>{if(window.getSelection().isCollapsed)focusInput()};
source.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();focusInput()}};
input.onfocus=()=>{
 const area=get('meters').getBoundingClientRect();
 if(area.top<65||input.getBoundingClientRect().bottom>innerHeight-10)showMeters();
 requestAnimationFrame(fitKeyboard);
};
function fitKeyboard(){
 if(!window.visualViewport)return;
 const compact=document.activeElement===input&&!done&&visualViewport.height<540;
 root.classList.toggle('tv-compact',compact&&!!race.context?.video);
 if(compact){
  const top=source.getBoundingClientRect().top;
  const space=visualViewport.height-input.getBoundingClientRect().bottom+top;
  const start=race.context.video?get('chase').getBoundingClientRect().top:get('meters').getBoundingClientRect().top;
  const y=top-visualViewport.offsetTop;
  const clearDock=!modes&&race.context.video&&innerWidth<760?55:8;
  window.scrollBy({top:y-Math.max(6,Math.min(top-start+clearDock,space-14)),behavior:'instant'});
 }
}
window.visualViewport?.addEventListener('resize',fitKeyboard);
get('size').onclick=e=>{
 const large=source.classList.toggle('tc-large');
 e.currentTarget.textContent=large?'Normal text':'Larger text';
 e.currentTarget.setAttribute('aria-pressed',String(large));paint();if(active())focusInput();
};
get('reset').onclick=()=>{tick();if(active()){get('confirm').hidden=false;get('back').focus()}};
get('back').onclick=()=>{get('confirm').hidden=true;focusInput()};
get('discard').onclick=()=>{tick();if(active())race.retry()};
root.addEventListener('keydown',e=>{if(e.key==='Escape'&&!get('confirm').hidden)get('back').click()});
get('again').onclick=()=>{track('retry');race.retry()};
get('next').onclick=()=>{
 track('retry');
 if(limit<60)choose(drill,limit*2,target);
 else{const ids=Object.keys(drills),id=ids[(ids.indexOf(drill)+1)%ids.length];choose(id,15,drills[id].target)}
 focusInput();
};
function choose(id,time,wpm){
 if(active()||race.fixed)return;
 reset(id,time,wpm);
 race.syncAddress();
}
for(const b of drillButtons)b.onclick=()=>{
 const id=b.dataset.drill;
 if(id!==drill)choose(id,limit,drills[id].target);
};
for(const b of timeButtons)b.onclick=()=>{if(+b.dataset.seconds!==limit)choose(drill,+b.dataset.seconds,target)};
goal.onchange=()=>choose(drill,limit,+goal.value);
get('short').onclick=()=>track('short');
guide.onclick=()=>track(race.context.video?'short':'lesson');
function download(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
if(get('json'))get('json').onclick=()=>{
 if(!card||get('share-row').hidden)return;
 const record={type:'practice-v1',widget:'typing-test',completed:true,seconds:limit,
  drill,score:Number(card.a.toFixed(3)),mark:95,wpm:card.w,targetWpm:target};
 download(new Blob([JSON.stringify(record)],{type:'application/json'}),'typing-'+drill+'-'+limit+'s.json');
 notice.textContent='Class result saved. Only your scores and drill settings are included.';
 window.toolLog?.('download');
};
function linked(){
 if(race.fromHash())return true;
 const match=/^#typing-challenge\/(speed|words|codes)\/(15|30|60)\/(30|35|40|45|50|60)$/.exec(location.hash);
 if(!match)return false;
 if(!active()){
  reset(match[1],+match[2],+match[3]);
  requestAnimationFrame(()=>root.scrollIntoView({block:'start'}));
 }
 return true;
}
if(modes){
 // Stay inside the original frame so referrer, credit handshake, custom settings
 // and the two result panels survive switching between completed rounds.
 const practice=document.getElementById('five-minute'),end=document.getElementById('et-finish');
 const openPractice=get('practice'),openChallenge=get('challenge');
 const options=document.querySelector('div.lab-options');
 const initial=window.lab.typingChallenge;
 if(window.lab.hindi){
  openPractice.textContent='अभ्यास';openChallenge.textContent='चुनौती';
 }
 if(options)options.before(modes);
 const syncLock=()=>{openChallenge.disabled=!end.disabled};
 new MutationObserver(syncLock).observe(end,{attributes:true,attributeFilter:['disabled']});
 syncLock();
 const soloHash=location.hash==='#typing-challenge';
 const customRound=/^#typing-challenge\/(?:speed|words|codes|daily)\//.test(location.hash);
 function switchMode(challenge,clicked=false){
  if(active()||!end.disabled)return;
  openChallenge.setAttribute('aria-pressed',String(challenge));
  openPractice.setAttribute('aria-pressed',String(!challenge));
  practice.hidden=challenge;root.hidden=!challenge;
  document.body.classList.toggle('tc-active',challenge);
  if(challenge&&!drill){
   if(videoLanding)race.video();
   else if(soloHash)reset('speed',15,40);
   else if(customRound){if(!linked())reset('speed',15,40)}
   else if(legacyDrill)reset(legacyDrill,15,drills[legacyDrill].target);
   else if(initial)reset(initial.mode.toLowerCase(),Number(initial.time),Number(initial.goal));
   else reset('speed',15,40);
  }
  if(clicked)race.syncAddress(!challenge);
 }
 openChallenge.onclick=()=>switchMode(true,true);
 openPractice.onclick=()=>switchMode(false,true);
 modes.hidden=false;
 switchMode(location.hash!=='#typing-practice'&&(!!initial||videoLanding||!!legacyDrill||soloHash||customRound));
}else{
 if(videoLanding){
  race.video();
  requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'instant'}));
 }else if(!location.hash&&legacyDrill){
  // Some mobile apps drop the URL fragment but keep the campaign.
  reset(legacyDrill,15,drills[legacyDrill].target);
  requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'instant'}));
 }else if(!linked())reset('speed',15,40);
 window.addEventListener('hashchange',linked);
 // A fragment with slashes has no native element target when it is clicked a second time.
 document.querySelectorAll('a[href="'+videoHash+'"]').forEach(a=>a.addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(location.hash===videoHash||active()){
   e.preventDefault();
   if(active())focusInput();else linked();
  }
 }));
}
observePlay();
// Keep contact shortcuts on the right and clear of the current line.
const dock=document.querySelector('.jobe-float');
if(dock){
 const syncDock=()=>{
  const box=get('meters').getBoundingClientRect();
  const h=window.visualViewport?.height||innerHeight, top=window.visualViewport?.offsetTop||0;
  const inUse=innerWidth<760&&box.top<top+h*.67&&get('run').parentElement.getBoundingClientRect().bottom>top+h*.34;
  dock.classList.toggle('tc-docked',inUse);
  if(inUse)dock.style.setProperty('--tc-top',top+'px');
 };
 window.addEventListener('scroll',syncDock,{passive:true});
 window.addEventListener('resize',syncDock);
 window.visualViewport?.addEventListener('scroll',syncDock);
 window.visualViewport?.addEventListener('resize',syncDock);
 syncDock();
}
})();
