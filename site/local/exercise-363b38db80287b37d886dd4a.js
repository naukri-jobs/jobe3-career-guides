
document.addEventListener('DOMContentLoaded',()=>{
 const root=document.querySelector('#data-entry-tour'),frame=root.querySelector('iframe'),form=document.querySelector('#settings'),widget=document.querySelector('#widget'),key='data-entry',params=new URLSearchParams(location.search);
 const yt=params.get('utm_source')==='youtube',medium=params.get('utm_medium'),campaign=yt&&params.get('utm_campaign')==='embed_data_entry_test';
 const channel=campaign&&['video','comment'].includes(medium)?medium:yt||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)?'other':'site';
 const seen=new Set(),track=name=>{if(!root.hidden&&!seen.has(name)){seen.add(name);window.toolLog?.('et_'+channel+'_'+name,key)}};
 function sync(){root.hidden=!!widget&&widget.value!==key;if(root.hidden){root.open=false;frame.removeAttribute('src')}else track('visit')}
 sync();
 if(location.hash==='#data-entry-tour')root.open=true;
 root.addEventListener('toggle',()=>{if(root.open){if(!frame.hasAttribute('src'))frame.src='https://www.youtube-nocookie.com/embed/5KgOnBNH5TE';track('expand')}else frame.removeAttribute('src')});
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
  frame.src='https://www.youtube-nocookie.com/embed/5KgOnBNH5TE?autoplay=1&start='+a.dataset.sec;
  root.querySelector('.et-hint').textContent=   +a.dataset.sec>=195?'Save the first Excel or CSV report before retrying if you need both scores.':
   +a.dataset.sec>=183?'Choose Retry errors and correct the last date to 2026-09-06. Check your answers again.':
   +a.dataset.sec>=166?'14 of 15 fields gives 93.3% accuracy, but only four complete invoices. Check the last date.':
   +a.dataset.sec>=121?'In Preview, start the timer and press Tab between fields. Keep the leading zeros in each vendor code.':
   +a.dataset.sec>=103?'Paste the complete snippet into a custom HTML block. Keep the resize script and credit link.':
   +a.dataset.sec>=75?'Choose Invoices, 60 seconds, 5 records and Beginner. Turn daily mode off, set 90% and enable result tools. Apply before copying.':
   'Try Light and Teal with responsive width and automatic height. Compare Full and Mobile before adding a public class title.';
    frame.scrollIntoView({block:'center'})
 })
});
