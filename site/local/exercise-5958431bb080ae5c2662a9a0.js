
(()=>{
 const host=document.getElementById('operator-mock'),form=host.querySelector('form'),sets=[...form.querySelectorAll('fieldset')],out=form.querySelector('[role=status]');
 const targets=['section-6','section-7','section-8','section-10','section-13'];
 function clear(){
  out.replaceChildren();
  form.querySelectorAll('.solution').forEach(el=>el.classList.remove('solution'));
  form.querySelectorAll('.de-note').forEach(el=>el.hidden=true);
 }
 form.onreset=form.onchange=clear;
 form.onsubmit=e=>{
  e.preventDefault();
  const misses=[];
  sets.forEach((box,i)=>{
   const correct=box.querySelector(':checked').value===box.dataset.correct;
   if(!correct)misses.push(i);
   box.querySelectorAll('label')[Number(box.dataset.correct)].classList.add('solution');
   const note=box.querySelector('.de-note');
   note.hidden=false;note.classList.toggle('good',correct);
   note.querySelector('strong').textContent=correct?'Correct.':'Review this answer.';
  });
  const next=document.createElement('a');
  next.href=misses.length?'#'+targets[misses[0]]:'/jobe3-career-guides/online-jobs/data-entry-excel-practice-sheet/';
  next.textContent=misses.length?'Read the worked explanation for your first missed decision':'Try a larger Excel order sheet';
  out.replaceChildren((5-misses.length)+' / 5 decisions correct. ',next);
  host.dispatchEvent(new CustomEvent('practice-finish',{detail:{perfect:misses.length===0}}));
 };
})();
