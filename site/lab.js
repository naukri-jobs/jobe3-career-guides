'use strict';
(()=>{
 const fields=[...document.querySelectorAll('.question input')],score=document.querySelector('#score');
 const send=action=>window.sendSiteEvent?.({event:'practice',action});
 for(const field of fields)field.addEventListener('input',()=>{
   send('use');field.removeAttribute('aria-invalid');field.nextElementSibling.hidden=true;
   score.textContent=fields.filter(f=>f.value.trim()).length+' of 3 answered';
 });
 document.querySelector('#grade').onclick=()=>{
   const missing=fields.find(f=>!f.value.trim());
   if(missing){missing.focus();score.textContent='Complete all three answers first.';return}
   let count=0;
   for(const field of fields){
     const pass=field.dataset.answer===field.value;
     count+=Number(pass);field.setAttribute('aria-invalid',String(!pass));
     const note=field.nextElementSibling;note.hidden=false;
     note.querySelector('strong').textContent=pass?'Correct.':'Expected “'+field.dataset.answer+'”.';
   }
   score.textContent=count+' / 3 correct. '+(count===3?'Try the next activity.':'Check the notes above and try again.');
   send('finish');
 };
 document.querySelector('#reset').onclick=()=>{
   for(const field of fields){field.value='';field.removeAttribute('aria-invalid');field.nextElementSibling.hidden=true}
   fields[0].focus();score.textContent='Ready for another attempt.';
 };
 document.querySelector('#guide').onchange=e=>{if(e.target.value)location.assign(e.target.value)};
})();