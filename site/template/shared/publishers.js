// Jobe3 publisher application
(()=>{
 const form=document.getElementById('pub-apply');
 if(!form)return;
 const $=s=>form.querySelector(s), field=name=>form.elements.namedItem(name);
 const steps=[...form.querySelectorAll('fieldset')], labels=[...form.querySelectorAll('.pf-steps li')];
 const next=$('#pf-next'),back=$('#pf-back'),submit=$('[type=submit]'),review=$('#pf-review');
 const web=()=>field('channel').value==='website';
 const embed=()=>web()&&field('format').value==='embed';
 const host=value=>{try{return new URL(value).hostname.replace(/^www\./,'')}catch{return ''}};
 function sync(){
   const frame=field('iframe'),page=field('placement'),file=field('proof').files[0];
   const website=web(), embedded=embed();
   function toggle(name,active,required=true){
     const input=field(name);
     (input.closest('.pf-field')||$('#confirm-'+name)).hidden=!active;
     input.disabled=!active;
     input.required=active&&required;
   }
   for(const name of ['website','placement','format','dofollow'])toggle(name,website);
   for(const name of ['channel_name','clickable'])toggle(name,!website);
   toggle('public_url',!website,false);
   toggle('tool',embedded);
   toggle('iframe',embedded);
   field('india_confirm').required=true;
   const channel=field('channel').value;
   const metric={website:'Monthly visitors',whatsapp:'Members',telegram:'Members',social:'Followers',newsletter:'Subscribers'}[channel]||'Audience size';
   const label=field('visitors').labels[0];
   if(label.textContent!==metric)label.textContent=metric;
   frame.setCustomValidity(embed()&&frame.value==='no'?'Please pick a placement that does not require an iframe.':'');
   page.setCustomValidity(website&&page.value&&host(page.value)!==host(field('website').value)?'Enter a page on the same website as in step 1.':'');
   field('proof').setCustomValidity(file&&(file.size>819200||!['image/jpeg','image/png'].includes(file.type))?'Select a PNG or JPG up to 800 KB.':'');
   const phone=field('whatsapp').value.replace(/[ ()-]/g,'');
   field('whatsapp').setCustomValidity(phone&&!/^\+[1-9]\d{6,14}$/.test(phone)?'Include the country code starting with +.':'');
 }
 let current=0;
 function show(i,move=true){
   current=i;
   steps.forEach((s,j)=>{
     s.hidden=i!==j;
     if(i===j)labels[j].setAttribute('aria-current','step');
     else labels[j].removeAttribute('aria-current');
     labels[j].classList.toggle('passed',j<i);
   });
   back.hidden=i===0;next.hidden=i===2;submit.hidden=i!==2;
   if(i===2){
     review.hidden=false;
     review.textContent=[web()?host(field('website').value):field('channel_name').value,
       field(web()?'format':'channel').selectedOptions[0]?.text,web()?'Dofollow':'Clickable link',
       field('target').value||(embed()?'':'https://jobe3.com/'),
       embed()?field('tool').selectedOptions[0]?.text:'','₹'+Number(field('quote').value).toLocaleString('en-IN')+' / month'].filter(Boolean).join(' · ');
   }
   if(move){
     const title=steps[i].querySelector('legend');
     title.tabIndex=-1;title.focus({preventScroll:true});form.scrollIntoView({block:'start'});
   }
 }
 function proceed(){
   sync();
   const bad=steps[current].querySelector(':invalid');
   if(bad){bad.reportValidity();return}
   if(current<2)show(current+1);
 }
 next.onclick=proceed;back.onclick=()=>show(current-1);
 form.addEventListener('input',e=>{
   sync();
   if(e.target.checked)e.target.closest('[id^=confirm-]')?.querySelector('.pf-error')?.remove();
   if(e.target.hasAttribute('aria-invalid')){
     e.target.removeAttribute('aria-invalid');
     e.target.closest('.pf-field')?.querySelector('strong')?.remove();
   }
 });
 form.addEventListener('change',sync);
 form.noValidate=true;
 form.addEventListener('submit',e=>{
   sync();
   if(current<2){e.preventDefault();proceed();return}
   const bad=form.querySelector(':invalid');
   if(bad){
     e.preventDefault();show(steps.indexOf(bad.closest('fieldset')));bad.reportValidity();return;
   }
   submit.disabled=true;submit.textContent='Submitting…';
 });
 window.addEventListener('pageshow',()=>{submit.disabled=false;submit.textContent='Submit proposal →';sync()});
 sync();
 show(Math.max(0,steps.findIndex(s=>s.querySelector('[aria-invalid],.pf-error'))),false);
 const answers=document.querySelectorAll('.pf-answers button');
 answers.forEach(a=>a.onclick=()=>{
   answers.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===a)));
   document.getElementById('sample-hint').textContent=a.hasAttribute('data-right')
     ?'Correct! 12 × ₹35 = ₹420. The * operator multiplies.'
     :'Try again. Multiply the units by the price per notebook.';
 });
})();