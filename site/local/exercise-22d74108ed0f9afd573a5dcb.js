
((form)=>{
 const out=form.querySelector('output');
 form.onsubmit=e=>{
  e.preventDefault();let score=0;
  for(const q of form.querySelectorAll('fieldset')){
    const ok=q.querySelector(':checked').value===q.dataset.key;
    if(ok)score++;
    q.querySelector('small').textContent=(ok?'Correct. ':'Review. ')+q.dataset.tip;
  }
  out.textContent=score+' of 4 correct. Compare your decisions with the handover below.';
 };
 form.onreset=form.onchange=()=>{out.textContent='One point per decision.';form.querySelectorAll('small').forEach(s=>s.textContent='')};
})(document.currentScript.previousElementSibling);
