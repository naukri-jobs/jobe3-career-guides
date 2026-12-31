
document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('#typing-tour'),frame=root.querySelector('iframe'),form=document.querySelector('#settings'),widget=document.querySelector('#widget'),key='typing-test',params=new URLSearchParams(location.search);
 const yt=params.get('utm_source')==='youtube',medium=params.get('utm_medium'),campaign=yt&&params.get('utm_campaign')==='embed_typing_speed_test';
 const channel=campaign&&['video','comment'].includes(medium)?medium:yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 const seen=new Set(),track=name=>{if(!root.hidden&&!seen.has(name)){seen.add(name);window.toolLog?.('et_'+channel+'_'+name,key)}};
 function sync(){root.hidden=!!widget&&widget.value!==key;if(root.hidden){root.open=false;frame.removeAttribute('src')}else track('visit')}
 sync();
 if(location.hash==='#typing-tour')root.open=true;
 root.addEventListener('toggle',()=>{if(root.open){if(!frame.hasAttribute('src'))frame.src='https://www.youtube-nocookie.com/embed/CCOCknCzNYE';track('expand')}else frame.removeAttribute('src')});
 const targets=new Set([...root.querySelectorAll('[data-jump]')].map(a=>a.dataset.jump));
 let current;
 function jump(id){
  if(!targets.has(id)||root.hidden||!form)return;
  let el=document.getElementById(id)||form.querySelector('[name="'+id+'"]');
  if(!el)return;
  const details=el.closest('details');if(details)details.open=true;
  if(key==='typing-test'&&el.closest('[hidden]')){
   const mode=form.querySelector('[name="challengeMode"]'),paper=form.querySelector('[name="paper"]');
   const challenge=mode&&mode.value!=='Off';
   el=challenge?mode:paper;
   const cls=challenge?'tour-challenge-note':'tour-paper-note';
   let note=form.querySelector('.'+cls);
   if(!note){
    note=document.createElement('small');note.className=cls;note.setAttribute('role','status');
    el.after(note);el.addEventListener('change',()=>note.hidden=true)
   }
   note.textContent=challenge?'Set Typing challenge to Off to edit practice settings.':'Choose Custom to edit duration and content. Then apply your changes.';
   if(challenge&&id==='text'&&paper.value!=='Custom')note.textContent+=' Then choose Custom under Practice format.';
   note.hidden=false
  }
  const target=el.type==='radio'?el.closest('fieldset'):el;
  current?.classList.remove('et-focus');current=target;target.classList.add('et-focus');
  setTimeout(()=>target.classList.remove('et-focus'),3500);
  if(target===el&&el.matches('button,select,input'))el.focus({preventScroll:true});
  target.scrollIntoView({block:id==='stage'?'start':'center'});
  if(id==='stage')scrollBy(0,-105);
 }
 if(form){
  widget.addEventListener('change',sync);form.addEventListener('reset',()=>setTimeout(sync,5));
  form.addEventListener('change',e=>{if(e.target!==widget)track('edit')});
  document.getElementById('lab-apply').addEventListener('click',()=>{if(document.getElementById('lab-state').textContent==='Preview and code updated.')track('apply')});
  if(location.hash.startsWith('#tour-'))jump(location.hash.slice(6));
 } root.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(a.dataset.jump){track('guide');if(form){e.preventDefault();jump(a.dataset.jump)}return}
  if(!a.dataset.sec)return;
  e.preventDefault();track('chapter');
  root.querySelector('[aria-current]')?.removeAttribute('aria-current');a.setAttribute('aria-current','true');
  frame.src='https://www.youtube-nocookie.com/embed/CCOCknCzNYE?autoplay=1&start='+a.dataset.sec;
  root.querySelector('.et-hint').textContent=+a.dataset.sec>=274?'In the preview, type to start. Finish the timer to review accuracy and practise missed sentences.':+a.dataset.sec>=245?'Paste the full snippet, including the credit, into a custom HTML block.':+a.dataset.sec>=132?'Choose Custom, 60 seconds, Passages and Beginner. Set the accuracy target to 90% and enable result tools. Apply to restart.':+a.dataset.sec>=250?'Try Practice mode with all job tracks. In E2 compare =SUM(D2:D5) with =SUM(D2:D6). The five orders total 3,000.':+a.dataset.sec>=225?'Copy the complete snippet after applying your changes. Preview it on a draft page before publishing.':+a.dataset.sec>=112?'Class fields are public. Apply & restart updates the preview and resets the current exercise.':'Try Light, Teal and Responsive. Compare Full and Mobile before copying.';
    frame.scrollIntoView({block:'center'})
 })
});
