(()=>{
'use strict';
window.createTypingRace=({root,get,modes,active,reset,focusInput,path,track,entry})=>{
 const {el,pct,showRewards,reward,mount}=window.typingSocial;
 const visitorKey='jobe3.typing.player.v1',savedKey='jobe3.typing.invites.v1';
 const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10);
 const controls=['solo','video','daily','ranks','accept','ready'];
 const text=(name,value)=>get(name).textContent=value;
 const hidden=(name,value)=>get(name).hidden=value;
 const go=()=>requestAnimationFrame(()=>{if(!active())root.scrollIntoView({block:'start',behavior:'instant'})});
 const names={speed:'English speed',words:'Fix a typo',codes:'Number codes'};
 const score=r=>r.wpm.toFixed(1)+' WPM · '+pct(r.accuracy)+'%';
 const preview=(()=>{try{return window.parent!==window&&/^\/embed-tools\/?$/.test(parent.location.pathname)}catch{return false}})();
 const privateMode=!!modes&&window.lab.config.card==='Off';
 const localOnly=true;
 // Opt-in readiness and server acknowledgements for the isolated partner check.
 // Never forward a score, visitor, session, ticket or typed text to the parent.
 const partner=modes && document.body.dataset.partnerOrigin;
 let reviewing=false;
 function notifyReview(event){
  if(reviewing)parent.postMessage({type:'jobe3:challenge:1',event},partner);
 }
 if(partner && parent!==window) addEventListener('message',e=>{
  if(e.source!==parent || e.origin!==partner || e.data!=='jobe3:challenge-check:1')return;
  reviewing=true;
  const styles=[...document.querySelectorAll('link[rel="stylesheet"]')];
  const ready=!localOnly && !modes.hidden && typeof get('challenge')?.onclick==='function'
   && typeof window.jobeTypingCore?.scorer==='function' && typeof window.finishTool==='function'
   && ['typing-embed.css','typing-challenge.css'].every(name=>styles.some(link=>new URL(link.href).pathname.endsWith('/'+name)))
   && styles.every(link=>{
    // A failed request can still leave a CSSStyleSheet whose rules are unreadable.
    try{return link.sheet?.cssRules.length>0}catch{return false}
   });
  notifyReview(ready?'ready':'unavailable');
 });
 let visitor,turn,boardVersion=0,temporary=false;
 const management=()=>temporary?' Storage blocked. Manage it before closing this page.':'';
 function identify(){
  if(visitor){
   // Permission can change after the first impression, especially inside a frame.
   // Keep this round's ID stable without overwriting a different browser's invites.
   if(!temporary)try{temporary=localStorage.getItem(visitorKey)!==visitor}catch{temporary=true}
   return visitor;
  }
  try{const id=localStorage.getItem(visitorKey);if(/^[a-f0-9]{32}$/.test(id))return visitor=id}catch{}
  visitor=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  try{localStorage.setItem(visitorKey,visitor);temporary=localStorage.getItem(visitorKey)!==visitor}catch{temporary=true}
  return visitor;
 }
 async function api(action,params={}){
  if(localOnly)throw new Error('Preview');
  const controller=new AbortController(),timer=window.JobeApi ? null : setTimeout(()=>controller.abort(),6500);
  try{
   const response=await fetch('/_events/typing-race',{method:'POST',credentials:'omit',referrerPolicy:'strict-origin',
    headers:{'Content-Type':'application/json','X-Jobe-Typing':'1'},signal:controller.signal,keepalive:true,
    body:JSON.stringify({action,visitor:identify(),source:modes?'embed':'site',...params})});
   const result=await response.json();
   if(!response.ok||!result.ok)throw Object.assign(new Error(result.error||'Service unavailable'),{status:response.status});
   return result;
  }finally{clearTimeout(timer)}
 }
 const boardName=()=>turn.settings.day?'Daily top 10':'Weekly top 10';
 function closeBoard(){
  ++boardVersion;
  hidden('board',true);get('ranks').setAttribute('aria-expanded','false');
 }
 async function leaderboard(action){
  if(active()||localOnly)return;
  const t=turn,version=++boardVersion,settings=t.settings;
  const join=action==='join',button=get(join?'join':'leave');
  if(action!=='board')button.disabled=true;
  hidden('board',false);get('ranks').setAttribute('aria-expanded','true');
  text('board-title',boardName()+' · '+names[settings.drill]+' · '+settings.seconds+'s');
  text('board-info','Loading scores…');get('places').replaceChildren();hidden('leave',true);
  if(join)go();
  try{
   const data=await api(action,join?{ticket:t.ticket}:settings);
   if(version!==boardVersion)return;
   const when=settings.day?settings.day+' IST':'Week of '+data.week+' · IST';
   const rank=data.leaders.findIndex(r=>r.me);
   const line=data.joined?(rank<0?'Your entry is outside the top 10.':'You are #'+(rank+1)+'.'):
      !data.leaders.length?'No scores yet.':'';
   text('board-info',when+' · Best speed per browser at 95%+ accuracy. '+line);
   for(const entry of data.leaders){
    const item=el('li',entry.me?'tr-me':'');
    item.append(el('span','',entry.name+(entry.me?' (you)':'')),el('strong','',score(entry)));
    get('places').append(item);
   }
   hidden('leave',!data.joined);
   if(t.eligible){
    // An older entry can exist even if the player has not submitted this round.
    t.posted=data.joined&&(join||t.posted===true);
    text('join',t.posted?'View my ranking':data.joined?'Submit this score':'Join '+(settings.day?'daily':'weekly')+' leaderboard');
    text('rank-note',(t.posted?'Your best is listed anonymously. Open the board to remove it.':
     data.joined?'You have an earlier entry. Only your best score will count.':'Show your best score under a generated name.')+management());
   }
  }catch{
   if(version===boardVersion)text('board-info','Could not load scores. Close and reopen the board to try again.');
  }finally{if(t===turn)button.disabled=false}
 }
 get('ranks').onclick=()=>get('board').hidden?leaderboard('board'):closeBoard();
 get('close-board').onclick=()=>{closeBoard();get('ranks').focus()};
 get('leave').onclick=()=>leaderboard('leave');
 get('join').onclick=()=>{if(turn.posted)go();leaderboard(turn.posted?'board':'join')};
 function message(title,info,accept=false){
  hidden('match',false);text('rival',title);text('match-info',info);hidden('accept',!accept);
 }
 const hashPrefix='#typing-challenge/',videoSlug='video/two-keys';
 let visited=false;
 function landing(){
  if(visited||localOnly||!turn||turn.loading||turn.context.invite||turn.warning||document.hidden||
     location.hash.startsWith(hashPrefix+'duel/'))return;
  visited=true;
  api('landing',{entry}).catch(()=>{visited=false});
 }
 // A standalone widget can be bookmarked. Embedded widgets must not touch parent navigation.
 const updateHash=hash=>{
  if(window!==window.top||location.hash===hash)return;
  try{history.replaceState(history.state,'',location.pathname+location.search+hash)}catch{}
 };
 function syncAddress(practice=false){
  if(practice){updateHash('#typing-practice');return}
  const {context,settings:{drill,seconds,goal}}=turn;
  if(context.invite)return;
  if(context.video)updateHash(hashPrefix+videoSlug);
  else if(context.day)updateHash(hashPrefix+'daily/'+context.day);
  // Keep the old filmed QR, which ends in /speed/15/40, distinct from deliberate solo play.
  else if(drill==='speed'&&seconds===15&&goal===40)updateHash('#typing-challenge');
  else updateHash(hashPrefix+drill+'/'+seconds+'/'+goal);
 }
 function selectDay(day){
  updateHash(hashPrefix+'daily/'+day);
  reset('speed',15,40,{day});
 }
 get('solo').onclick=()=>{
  if(active()||!turn.fixed&&!turn.warning&&!turn.loading)return;
  reset(turn.settings.drill,turn.settings.seconds,turn.settings.goal===48?40:turn.settings.goal);
  syncAddress();
 };
 function video(){
  updateHash(hashPrefix+videoSlug);
  reset('speed',15,48,{video:true});
 }
 get('ready').onclick=()=>{if(!active())focusInput()};
 get('video').onclick=()=>{
  if(!active()&&!turn.context.video)video();
 };
 get('accept').onclick=()=>{if(!active())focusInput()};
 get('daily').onclick=async()=>{
  if(active())return;
  const t=turn;get('daily').disabled=true;
  const day=await api('info').then(d=>d.daily.day,()=>today());
  if(t!==turn||active())return;
  get('daily').disabled=false;
  if(t.context.day!==day||t.context.friend||t.expired)selectDay(day);
 };
 function fromHash(){
  const match=/^#typing-challenge\/duel\/([a-f0-9]{24})(?:\/(whatsapp|telegram|copy|native|poster|direct))?$/.exec(location.hash);
  const day=/^#typing-challenge\/daily\/(\d{4}-\d{2}-\d{2})$/.exec(location.hash);
  if(active())return true;
  if(location.hash===hashPrefix+videoSlug){
   if(!turn?.context.video)video();
   go();return true;
  }
  if(!match&&!day){
   if(turn?.loading||turn?.fixed&&location.hash==='#typing-challenge')reset('speed',15,40);
   return false;
  }
  const invite=match?.[1],channel=match?.[2]||'direct',hash=location.hash;
  reset('speed',15,40);const t=turn;t.loading=true;
  message('Opening challenge…','Loading the task and time limit.');
  // Never replace a round in progress with an asynchronous invitation.
  get('input').readOnly=true;go();
  const current=()=>turn===t&&!active()&&hash===location.hash;
  api('info',{invite,channel}).then(data=>{
   if(!current())return;
   const friend=data.friend;
   if(day){
    selectDay(data.daily.day);
    if(data.daily.day!==day[1])text('rival','That sprint ended. Try today’s text.');
   }else if(friend){
    reset(friend.drill,friend.seconds,friend.goal,{friend,invite,channel,day:friend.day});
   }else{
    t.warning=true;message('This invite has expired or was disabled.','Play a solo round or choose the daily sprint.');
   }
   go();
  }).catch(()=>{
   if(!current())return;
   if(day)selectDay(today());
   else{t.warning=true;message('Friend score unavailable','Reload to retry, or practise solo below.')}
  }).finally(()=>{t.loading=false;if(turn===t)get('input').readOnly=false});
  return true;
 }
 function configure(settings,context){
  closeBoard();
  const {friend,day=''}=context;
  const fixed=!!(friend||day||context.video);
  turn={context,settings:{...settings,day},fixed,keys:0,blocked:false};
  root.classList.toggle('tr-fixed',fixed);
  hidden('race-nav',false);hidden('ranks',localOnly||!!day&&day!==today());
  get('solo').setAttribute('aria-pressed',String(!fixed));
  get('daily').setAttribute('aria-pressed',String(!!day&&!friend));
  get('video').setAttribute('aria-pressed',String(!!context.video));
  hidden('wa-invite',true);hidden('no-invite',true);
  get('wa-invite').disabled=get('no-invite').disabled=false;
  text('ranks',boardName());
  hidden('match',true);
  if(friend)message('Friend to beat · '+score(friend),names[settings.drill]+' · '+settings.seconds+'s · '+(day?'Daily sprint '+day+'. ':'')+'Reach 95% accuracy. Speed wins, then accuracy.',true);
  else if(day)message('Daily sprint · '+day+' IST','A new text at midnight in India. Type 50 characters in 15s at 95% accuracy.',true);
  for(const name of ['rewards','duel','rank-action','revoke','share-row'])hidden(name,true);
  for(const name of ['invite','revoke','join','leave',...controls])get(name).disabled=false;
  hidden('next',fixed);hidden('invite',true);
  get('share-tools').replaceChildren();
 }
 function lock(value){
  for(const name of controls)get(name).disabled=value;
  if(value)closeBoard();
  // Keep the input still when the first keystroke starts the clock.
  if(turn.fixed){
   text('accept',value?'In progress':'Start challenge');
   if(!value&&turn.ready)hidden('accept',true);
  }
 }
 function start(){
  const t=turn,{invite,channel}=t.context;
  t.ready=api('start',{...t.settings,invite,channel,entry}).then(session=>{
   // The first request can queue on a cold connection. Use its acknowledgement
   // as an upper bound for when the server actually started this round.
   t.acknowledged=performance.now();
   if(t===turn && session.run && t.settings.seconds===15)notifyReview('start');
   return session;
  }).catch(e=>{
   if(t===turn && t.settings.seconds===15)notifyReview('unconfirmed');
   if(e.status===409||e.status===400&&t.settings.day)t.expired=true;
   return null;
  });
 }
 function retry(){
  const {context,settings,expired}=turn;
  if(expired&&context.day&&!context.invite){
   selectDay(today());
   const pending=turn;
   api('info').then(({daily})=>{
    if(turn===pending&&!pending.ready&&pending.context.day!==daily.day)selectDay(daily.day);
   }).catch(()=>{});
  }
  else if(context.day&&!context.invite&&context.day!==today())selectDay(today());
  else if(expired){reset(settings.drill,settings.seconds,settings.goal===48?40:settings.goal);syncAddress()}
  else reset(settings.drill,settings.seconds,settings.goal,context);
  focusInput();
 }
 function duel(t,mine){
  const other=t.context.friend;
  if(!other||t.expired)return '';
  const valid=mine.accuracy>=95,second=other.accuracy>=95;
  // SQLite and JSON can round the last decimal of the same edit ratio differently.
  const diff=valid!==second?(valid?1:-1):mine.wpm-other.wpm||Math.round((mine.accuracy-other.accuracy)*1e9);
  const verdict=!valid&&!second?'Neither reached 95%. Try again.':diff===0?'It’s a tie!':diff>0?'You won!':'Your friend won this round.';
  hidden('duel',false);
  text('duel',verdict+' You · '+score(mine)+' / Friend · '+score(other));
  return valid&&diff>0?'Beat a friend':'';
 }
 // Persist only the tickets needed to let a player revoke an invite after a replay.
 const savedPanel=el('details','tr-saved'),savedSummary=el('summary'),savedList=el('div');
 savedPanel.append(savedSummary,savedList);
 root.querySelector('.tc-review').append(savedPanel);
 let memory=[],expiryTimer;
 const readSaved=()=>{
  if(visitor)identify();
  try{if(!temporary)memory=JSON.parse(localStorage.getItem(savedKey)||'[]')}catch{temporary=true}
  if(!Array.isArray(memory))memory=[];
  const rows=memory.filter(r=>r&&Number.isFinite(r.until)&&r.until>Date.now()&&/^[a-f0-9]{32}$/.test(r.ticket));
  if(rows.length!==memory.length){
   memory=rows;
   try{if(!temporary)localStorage.setItem(savedKey,JSON.stringify(rows))}catch{temporary=true}
  }
  return rows;
 };
 function savedChange(add,remove){
  memory=readSaved().filter(r=>r.ticket!==remove);
  if(add)memory.unshift({...add,until:Date.now()+7*86400000,source:modes?'embed':'site'});
  try{if(!temporary)localStorage.setItem(savedKey,JSON.stringify(memory))}catch{temporary=true}
  savedView();
 }
 function savedView(){
  const records=localOnly?[]:readSaved().filter(r=>r.source===(modes?'embed':'site'));
  clearTimeout(expiryTimer);
  if(records.length){
   const first=records.reduce((until,r)=>Math.min(until,r.until),Infinity);
   expiryTimer=setTimeout(savedView,Math.min(7*86400000,Math.max(1,first-Date.now()+1)));
  }
  if(turn?.code&&!records.some(r=>r.ticket===turn.ticket)){
   turn.code=null;turn.revoked=true;turn.panel.refresh();
   hidden('revoke',true);hidden('invite',true);hidden('wa-invite',true);
   text('invite-note','Invite disabled or expired. These links now open the exercise without your score.');
  }
  savedPanel.hidden=!records.length;
  savedList.replaceChildren();savedSummary.textContent='Manage invites ('+records.length+')';
  for(const r of records){
   const line=el('p'),button=el('button','','Disable invite');button.type='button';
   line.append(el('span','',r.label+' · '+new Date(r.until-7*86400000).toLocaleString('en-IN')+' '),button);
   button.onclick=()=>disableInvite(r.ticket,button);
   savedList.append(line);
  }
 }
 savedView();
 window.addEventListener('storage',e=>{if(e.key===savedKey||e.key===null)savedView()});
 window.addEventListener('pageshow',e=>{if(e.persisted)savedView()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)savedView()});
 async function disableInvite(ticket,button){
  button.disabled=true;
  try{
   await api('revoke',{ticket});
   savedChange(null,ticket);
  }catch{button.disabled=false;button.textContent='Retry disabling'}
 }
 get('revoke').onclick=()=>disableInvite(turn.ticket,get('revoke'));
 get('no-invite').onclick=()=>{
  hidden('wa-invite',true);hidden('no-invite',true);
  text('invite-note','Sharing the exercise only. Choose Challenge friends to include a comparison.');
  get('whatsapp').focus();
 };
 get('invite').onclick=()=>createInvite(false);
 get('wa-invite').onclick=()=>createInvite(true);
 async function createInvite(whatsApp){
  const t=turn;
  if(!t.ticket||t.code||t.revoked||get('invite').disabled)return;
  // Keep the original round open. A blocked window still leaves the prepared link available.
  let chat;
  if(whatsApp)try{chat=window.open('about:blank','_blank');if(chat)chat.opener=null}catch{chat=null}
  get('invite').disabled=get('wa-invite').disabled=get('no-invite').disabled=true;
  text('invite-note','Creating your link…');
  try{
   const {invite}=await api('invite',{ticket:t.ticket});
   savedChange({ticket:t.ticket,label:t.label});
   if(t!==turn){chat?.close();return}
   t.code=invite;t.panel.refresh();
   hidden('wa-invite',true);hidden('no-invite',true);
   hidden('invite',true);hidden('revoke',false);
   text('invite-note','Invite ready for 7 days. The links and QR now include your score.'+management());
   if(whatsApp){
    try{
     if(chat&&!chat.closed){
      chat.location.replace(get('whatsapp').href);
      track('share');api('event',{ticket:t.ticket,event:'share',channel:'whatsapp'}).catch(()=>{});
      return;
     }
    }catch{chat?.close()}
    text('invite-note','Your 7-day invite is ready. Tap WhatsApp below to open it.');
   }
  }catch{
   chat?.close();
   if(t!==turn)return;
   get('invite').disabled=get('wa-invite').disabled=get('no-invite').disabled=false;
   text('invite-note','Invite unavailable. Retry or share the exercise without a comparison.');
  }
 };
 function url(t,channel){
  const {day,seconds,goal,drill}=t.settings;
  const slug=t.code?'duel/'+t.code+'/'+channel:day?'daily/'+day:goal===48?videoSlug:drill+'/'+seconds+'/'+goal;
  return location.origin+path+hashPrefix+slug;
 }
 function finish({wpm,accuracy,passed,title,previous,chars,span,errors,elapsedMs}){
  const t=turn,stats={wpm,accuracy,passed,title,...t.settings};
  const awards=reward(wpm,accuracy,previous,t.context.video&&passed?'Beat the video':duel(t,stats));
  showRewards(get('rewards'),awards);
  if(privateMode)return;
  t.label=title+' · '+t.settings.seconds+'s · '+score(stats);
  text('invite-note',preview?'Open the live tool for friend comparisons and rankings.':'Checking your score…');
  // Reserve the invitation actions while the server confirms the round.
  // A generic link shared during this interval would silently omit the result.
  const pending=t.context.video&&!preview;
  if(pending){
   hidden('invite',false);hidden('wa-invite',false);
   get('invite').disabled=get('wa-invite').disabled=true;
  }
  const counts={chars,span,errors,keys:t.keys,elapsedMs,blocked:t.blocked};
  t.result=t.ready.then(async session=>{
   if(!session)return null;
   // Keep the original keystrokes, elapsed time and immediate local result.
   // Only defer the request when it may arrive before the server's 2s tolerance.
   const wait=t.settings.seconds*1000-1800-(performance.now()-t.acknowledged);
   if(wait>0)await new Promise(resolve=>setTimeout(resolve,Math.min(wait,5000)));
   return api('finish',{run:session.run,...counts});
  }).catch(()=>null);
  t.panel=mount(get('share-tools'),{...stats,...awards},{
   track,url:channel=>url(t,channel),
   record:(event,channel)=>t.result.then(r=>r&&api('event',{ticket:r.ticket,event,channel})).catch(()=>{})
  });
  t.result.then(result=>{
   if(t!==turn||preview)return;
   if(t.settings.seconds===15)notifyReview(result?.ticket?'finish':'unconfirmed');
   if(pending)get('invite').disabled=get('wa-invite').disabled=false;
   if(!result?.ticket){
    hidden('invite',true);hidden('wa-invite',true);
    if(t.expired){
     if(t.context.invite){
      hidden('duel',true);
      text('verdict','Solo practice result');
      text('nudge','This invite closed before the round began. Your score is saved on this device.');
     }
     const reason=t.context.invite?'Invite closed. Try again for a solo round.':'That daily sprint ended. Try again for today’s text.';
     message('Practice score',reason);
     text('invite-note',reason);
    }else text('invite-note','Live challenges unavailable. Your scorecard and practice link still work.');
    return;
   }
   t.ticket=result.ticket;t.eligible=result.eligible;
   hidden('invite',false);
   hidden('wa-invite',!t.context.video);hidden('no-invite',!t.context.video);
   text('invite-note',(t.context.video?'Both buttons create a 7-day link with your score. You choose who to send it to.':'Create a 7-day link so friends can compare your score on this exact test.')+management());
   hidden('rank-action',false);
   text('join',t.settings.day?'Join daily leaderboard':'Join weekly leaderboard');
   hidden('join',!t.eligible);
   text('rank-note',t.eligible?'Optional · List your best score under a generated name.'+management():
    t.settings.day&&t.settings.day!==today()?'This daily board has closed.':
    accuracy<95?'For the leaderboard, aim for 95% accuracy.':
    'Practice only. Ranking requires a full timed round with at least five characters typed individually.');
  });
 }
 return {reset:configure,start,finish,lock,fromHash,retry,landing,video,syncAddress,
  get expired(){return !!turn?.expired},
  get fixed(){return turn?.fixed},get context(){return turn.context},
  blocked(){turn.blocked=true},
  input(trusted,added){if(trusted)turn.keys++;if(!trusted||added>2)turn.blocked=true}
 };
};
})();
