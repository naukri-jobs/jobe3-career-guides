(()=>{
 const $=id=>document.getElementById(id);
 const form=$('settings'),tool=$('widget'),height=$('high'),sample=$('sample'),code=$('html-code'),copy=$('copy-code'),status=$('copy-status');
 let applied=new URLSearchParams(),currentId;
 const fields=$('lab-fields');
 const pending=$('pending-settings'),startLabel=$('embed-start');
 let snippet='';
 function syncCode(){
  const logo=fields.querySelector('[name=logo]'),values=practiceConfig.collect(fields);
  const invalid=logo.value&&!values.has('logo');
  const changed=!!invalid||String(values)!==String(applied);
  pending.hidden=!changed;
  startLabel.hidden=changed||tool.value!=='typing-test';
  code.hidden=changed;copy.hidden=changed;
  code.value=changed?'':snippet;
  copy.disabled=!code.value;
  status.textContent=changed||snippet?'':'Use a whole number from 320 to 1800.';
  const save=$('class-tools')?.querySelector('button');
  if(save)save.disabled=changed;
  if(changed)$('lab-state').textContent=invalid?'Choose a valid HTTPS logo URL.':'Apply to update the preview and code.';
  else $('lab-state').textContent='';
 }
 $('apply-from-code').onclick=()=>{
  $('lab-apply').click();
  if(!pending.hidden){
   $('lab-advanced').open=true;
   const logo=fields.querySelector('[name=logo]');logo.focus();logo.scrollIntoView({block:'center'});
  }else if(copy.disabled)$('high').focus();
  else copy.focus({preventScroll:true});
 };
 const challengeKeys=['challengeMode','time','goal','card'];
 const summary=$('lab-advanced').querySelector('summary'),defaultSummary=summary.textContent;
 $('lab-apply').onclick=()=>{
  const logo=fields.querySelector('[name=logo]');
  const next=practiceConfig.collect(fields);
  if(logo.value&&!next.has('logo')){$('lab-state').textContent='Choose a valid HTTPS logo URL.';return}
  applied=next;sample.removeAttribute('src');update();$('lab-state').textContent='Preview and code updated.'
 };
 function update(){
  const current=new URL(location.href),params=current.searchParams;
  if(currentId!==tool.value){
   const typing=tool.value==='typing-test',initial=currentId===undefined&&typing&&params.has('challengeMode');
   currentId=tool.value;
   const values=new URLSearchParams();
   if(initial)for(const k of challengeKeys)if(params.has(k))values.set(k,params.get(k));
   practiceConfig.form(fields,currentId,values);
   applied=practiceConfig.collect(fields);
   summary.textContent=typing?'Typing challenge & class settings':defaultSummary;
   $('lab-state').textContent=''
  }
  const choice=tool.selectedOptions[0],theme=form.elements.theme.value,color=form.elements.color.value;
  const url=new URL('/jobe3-career-guides/embed/'+tool.value+'/',location.origin);
  url.search=new URLSearchParams({theme,color});
  if(form.elements.density.value==='compact')url.searchParams.set('layout','compact');
  applied.forEach((v,k)=>url.searchParams.set(k,v));
  const auto=$('fit').value==='auto';
  $('height-label').hidden=height.disabled=auto;
  $('fit-note').textContent=auto?'The frame follows the exercise as it expands. The helper also checks the credit link.':'Fixed height with a credit check. Without the script, the credit stays inside.';
  const valid=auto||height.validity.valid;
  const frame=document.createElement('iframe');
  frame.title=choice.textContent;
  frame.src=url.href;
  frame.width=$('wide').value;frame.height=!auto&&valid?height.value:choice.dataset.height;
  frame.loading='lazy';frame.style.cssText='display:block;border:0;max-width:100%;margin:auto';
  frame.referrerPolicy='origin';frame.dataset.jobe3Credit='';
  if(auto)frame.dataset.jobe3Fit='';
  const helper=document.createElement('script');
  helper.src=location.origin+'/jobe3-career-guides/template/shared/jobe3-fit.js?v=3';helper.defer=true;helper.referrerPolicy='no-referrer';
  const credit=document.createElement('a');
  credit.href=new URL(choice.dataset.guide,location.origin).href+'?jobe3_widget='+tool.value;
  credit.rel='noopener nofollow';credit.target='_blank';credit.referrerPolicy='origin';
  credit.textContent='Powered by Jobe3 ↗';credit.dataset.jobeCredit=tool.value;
  credit.hidden=true;credit.dataset.jobePending='';credit.style.cssText='text-align:center;line-height:2.5;padding:0 10px;font:600 14px/2.5 system-ui;text-decoration:underline;color:inherit';
  snippet=valid?frame.outerHTML+'\n'+credit.outerHTML+'\n'+helper.outerHTML:'';
  sample.dataset.assignmentUrl=url.href;
  sample.toggleAttribute('data-jobe3-fit',auto);
  sample.title=frame.title;sample.width=frame.width;if(!auto||sample.src.split('?')[0]!==url.origin+url.pathname)sample.height=frame.height;
  if(sample.getAttribute('src')?.split('?')[0]!==url.origin+url.pathname)sample.src=frame.src;
  sync();
  const drill=applied.get('challengeMode');
  const name=drill==='Words'?'Fix a typo':drill;
  startLabel.textContent=drill?'Starts in Challenge · '+name+' · '+applied.get('time')+'s · '+applied.get('goal')+' WPM':'Starts in Practice';
  syncCode();
  $('original').href=drill?'/jobe3-career-guides/remote-work/typing-test-for-data-entry/#typing-challenge/'+drill.toLowerCase()+'/'+applied.get('time')+'/'+applied.get('goal'):choice.dataset.guide;
  $('tool-description').textContent=choice.dataset.desc;
  measure();
  if(auto)sample.contentWindow.postMessage('jobe3:measure:1',location.origin);
  if(drill||(params.get('tool')==='typing-test'&&params.has('challengeMode'))){
   for(const k of challengeKeys){
    if(drill&&applied.has(k))params.set(k,applied.get(k));else params.delete(k)
   }
  }
  params.set('tool',tool.value);history.replaceState(null,'',current)
 
 }
 function sync(){
  const doc=sample.contentDocument;
  if(!doc?.body?.classList.contains('embed'))return;
  doc.documentElement.dataset.layout=form.elements.density.value;
  doc.documentElement.dataset.theme=form.elements.theme.value;
  doc.documentElement.dataset.tone=form.elements.color.value;
 }
 function measure(){$('size').textContent=sample.clientWidth+' × '+sample.height+' px'}
 if(window.ResizeObserver)new ResizeObserver(measure).observe(sample);
 sample.onload=sync;
 form.onsubmit=e=>e.preventDefault();
 form.oninput=e=>{if(fields.contains(e.target)){syncCode();return}if(e.target===tool)height.value=tool.selectedOptions[0].dataset.height;update()};
 fields.addEventListener('change',syncCode);
 form.onreset=()=>setTimeout(()=>{currentId=null;sample.removeAttribute('src');preview(false);update()},0);
 function preview(small){
  $('frame-wrap').classList.toggle('mobile',small);
  $('phone').setAttribute('aria-pressed',small);$('full').setAttribute('aria-pressed',!small);
 }
 $('phone').onclick=()=>preview(true);$('full').onclick=()=>preview(false);
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(code.value);window.toolLog('copy',tool.value);status.textContent='Copied. Paste into an HTML block.'}
  catch{
   code.focus();code.select();let ok=false;
   try{ok=document.execCommand('copy')}catch{}
   status.textContent=ok?'Copied. Paste into an HTML block.':'Code selected. Use Copy on your device.'
  }
 };
 code.onclick=()=>code.select();code.oncopy=()=>window.toolLog('copy',tool.value);
 update();
 // On phones the preview sits above the form and grows after the iframe loads.
 // Keep an initial deep link in view until the visitor starts interacting.
 if(['#settings','#snippet','#class-tools','#embed-terms'].includes(location.hash)&&window.ResizeObserver){
  const hash=location.hash,stop=new AbortController();
  const observer=new ResizeObserver(()=>{
   if(hash===location.hash&&matchMedia('(max-width:960px)').matches)
    document.querySelector(hash)?.scrollIntoView({block:'start',behavior:'instant'});
  });
  observer.observe($('stage'));
  stop.signal.onabort=()=>observer.disconnect();
  const cancel=()=>stop.abort();
  for(const name of ['pointerdown','touchstart','keydown','wheel','hashchange'])
   addEventListener(name,cancel,{signal:stop.signal,passive:true});
  addEventListener('load',()=>setTimeout(cancel,1200),{once:true});
 }
})();
