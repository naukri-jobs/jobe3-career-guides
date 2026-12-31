
((form)=>{
 const out=form.querySelector('output'), sets=[...form.querySelectorAll('fieldset')];
 form.onchange=form.onreset=()=>{out.textContent='Choose one action per case.';sets.forEach(s=>s.querySelector('small').textContent='')};
 form.onsubmit=event=>{
  event.preventDefault();
  let points=0;
  for(const s of sets){
   const correct=s.querySelector(':checked').value===s.dataset.answer;
   if(correct)points++;
   s.querySelector('small').textContent=(correct?'Correct. ':'Review. ')+s.dataset.why;
  }
  out.textContent=points+' / '+sets.length+(points===sets.length?' correct. All decisions match the practice rules.':' correct. Read the feedback above and try again.');
 };
})(document.currentScript.previousElementSibling);
