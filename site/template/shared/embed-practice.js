(()=>{
const $=s=>document.querySelector(s);
function button(title,fn){
 const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;return b
}
const proof=$('#proof-lab');
if(proof){
 const form=proof.querySelector('form'),sets=[...form.querySelectorAll('fieldset')],nav=document.createElement('div');
 nav.className='bar';form.prepend(nav);
 const submit=form.querySelector('[type=submit]');
 const show=i=>{
  sets.forEach((f,n)=>{f.hidden=n!==i;nav.children[n].setAttribute('aria-pressed',String(i===n))});
  submit.hidden=i!==sets.length-1;
 };
 sets.forEach((f,i)=>{
  nav.append(button('Brief '+(i+1),()=>show(i)));
  const check=button('Check brief',()=>{
   const items=[...f.querySelectorAll('.item')];
   const blank=items.find(q=>!q.querySelector('input').value.trim());
   if(blank){blank.querySelector('small').textContent='Replace the text, keep it or query the client.';blank.querySelector('input').focus();return}
   const count=items.filter(q=>q.scoreItem()).length;
   if(window.lab?.daily&&i===lab.seed%sets.length)lab.score(count,items.length,'Daily brief '+(i+1));f.querySelector('.subtotal').textContent=count+' / 4 correct';
   (items.find(q=>q.querySelector('.miss'))||items[0]).scrollIntoView({block:'start'})
  });
  check.className='check-brief';f.append(check);
  if(i<2)f.append(button('Next brief →',()=>{show(i+1);nav.scrollIntoView({block:'start'})}));
  f.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('input')){e.preventDefault();check.click()}})
 });
 submit.textContent='Score all 12';
 form.addEventListener('reset',()=>show(0));
 form.addEventListener('submit',()=>{const i=sets.findIndex(f=>[...f.querySelectorAll('input')].some(e=>!e.value.trim()));if(i>=0)show(i)},true);
 form.querySelector('.retry').addEventListener('click',()=>{const i=sets.findIndex(f=>f.querySelector('.miss'));if(i>=0)show(i)},true);
 show(window.lab?.daily?lab.seed%sets.length:0)
}
const xl=$('.xltrain');
if(xl && xl.querySelector('.controls')){
 const source=xl.querySelector('.source'),fold=document.createElement('details');
 const summary=document.createElement('summary');summary.textContent='Source data · 8 orders';
 fold.append(summary);source.before(fold);fold.append(source);fold.open=innerWidth>520;
 const answers=xl.querySelector('.wg-inline');
 const label=()=>answers.querySelectorAll('.wg-copy').forEach(b=>b.textContent='Select formula');
 answers.addEventListener('click',e=>{
  if(!e.target.matches('.wg-copy'))return;
  const code=e.target.previousElementSibling,range=document.createRange();
  range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range)
 });
 new MutationObserver(label).observe(answers,{childList:true});label();
 const tasks=xl.querySelector('.pick'),controls=xl.querySelector('.controls');
 xl.querySelector('button').className='primary';
 controls.addEventListener('change',()=>answers.open=false);
 const next=button('Next report →',()=>{
  tasks.selectedIndex=(tasks.selectedIndex+1)%tasks.length;
  tasks.dispatchEvent(new Event('change'));tasks.focus();tasks.scrollIntoView({block:'start'})
 });
 xl.querySelector('.progress-xl').after(next);
 const syncNext=()=>next.textContent=tasks.selectedIndex===tasks.length-1?'First report ↻':'Next report →';
 tasks.addEventListener('change',syncNext);xl.querySelectorAll('button')[2].addEventListener('click',syncNext)
}
if(xl && xl.querySelector('input')){
 xl.querySelector('button').className='primary';
 const field=xl.querySelector('input');
 xl.querySelector('.wg-inline').addEventListener('click',e=>{
  if(e.target.matches('.wg-copy')){
   field.value=e.target.previousElementSibling.textContent;field.dispatchEvent(new Event('input'));field.focus()
  }
 });
 const label=()=>xl.querySelectorAll('.wg-copy').forEach(b=>b.textContent='Try this formula');
 xl.querySelector('.pick').addEventListener('change',label);
 xl.querySelectorAll('button')[2].addEventListener('click',label);label()
}
const keys=$('#key-sheet');
if(keys){
 const scroller=keys.closest('.key-scroll');
 const reveal=()=>{
  const cell=keys.querySelector('.selected,.result')||scroller.querySelector('thead th[style*="background"]');
  if(!cell)return;
  const delta=cell.getBoundingClientRect().left-scroller.getBoundingClientRect().left;
  if(delta<0||delta+cell.offsetWidth>scroller.clientWidth)scroller.scrollLeft+=delta-24
 };
 new MutationObserver(reveal).observe(keys,{childList:true});reveal()
}
const cv=$('#resume-builder');
if(cv){
 const advice=document.createElement('p');advice.className='lesson-tip';
 cv.querySelector('.cv-choice').after(advice);
 const tips=['Harbour puts experience first. Lead with one project that demonstrates the skill the employer requested.','Editorial puts education first. Include your course, institution and graduation year, then a relevant assignment.','Indigo separates details into two columns. Keep skill names short and check the PDF for wrapped lines.'];
 tips.push('Slate · Put job-specific skills first.','Rose · Give examples of your skills.','Forest · Keep both columns concise.','Copper · State your available hours and days.','Ink · Include your time zone for remote shifts.','Plum · Check line breaks in both columns.','Ledger · Keep entries to one or two lines.','Studio · Keep your centred contact line short.','Ocean · Preview both columns before exporting.');
 const advise=()=>advice.textContent=tips[cv.querySelector('input:checked').value];
 cv.querySelector('.cv-choice').addEventListener('change',advise);advise();
 const clear=cv.querySelector('.cv-action:last-of-type');
 clear.addEventListener('click',e=>{
  if([...cv.querySelectorAll('input:not([type=radio]),textarea')].some(el=>el.value)&&!confirm('Clear all CV fields and the application email?'))e.stopImmediatePropagation()
 },true)
}
const entry=$('#entry-drill');
if(entry){
 entry.querySelector('form').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||!e.target.matches('input'))return;
  e.preventDefault();const inputs=[...entry.querySelectorAll('input')];
  (inputs[inputs.indexOf(e.target)+1]||entry.querySelector('[type=submit]')).focus()
 });
}
})();
