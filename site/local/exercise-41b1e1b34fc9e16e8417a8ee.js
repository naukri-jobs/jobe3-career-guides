
((form)=>{
 const out=form.querySelector('output');
 function review(){
   const pending=[],conflicts=[];
   for(const field of form.querySelectorAll('fieldset')){
     const answer=field.querySelector(':checked')?.value;
     if(answer==='No')conflicts.push(field.dataset.topic);
     else if(answer!=='Yes')pending.push(field.dataset.topic);
   }
   out.dataset.result=conflicts.length?'no':pending.length?'unknown':'yes';
   out.textContent=conflicts.length?'This listing conflicts with your needs. Review '+conflicts.join(', ')+'. ':'';
   if(pending.length)out.textContent+='Ask about '+pending.join(', ')+'.';
   if(!pending.length&&!conflicts.length)out.textContent='All six conditions match your answers. Recheck the job ID and apply only through the official listing.';
 }
 form.onchange=review;
 form.onreset=()=>setTimeout(review,0);
 review();
})(document.currentScript.previousElementSibling.querySelector('form'));
