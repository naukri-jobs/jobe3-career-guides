document.querySelectorAll('.jl form').forEach(form=>{
 const questions=[...form.querySelectorAll('[data-key]')];
 const result=form.querySelector('output');
 form.addEventListener('submit',event=>{
  event.preventDefault();
  let score=0;
  questions.forEach(q=>{
   const el=q.querySelector('input,select'), v=el.value.trim().toUpperCase(), key=q.dataset.key;
   const ok=el.inputMode==='decimal'? /^\d+(\.\d{1,2})?$/.test(v)&&Number(v)===Number(key):v===key.toUpperCase();
   if(ok)score++;
   const feedback=q.querySelector('small');
   feedback.textContent=ok?'Correct. '+q.dataset.tip:'Review. '+q.dataset.tip;
   feedback.style.color=ok?'#11674e':'#a63710';
  });
  result.textContent=score+' of '+questions.length+' correct. One point per answer.';
 });
 for(const event of ['reset','input'])form.addEventListener(event,()=>{result.textContent='';questions.forEach(q=>q.querySelector('small').textContent='')});
});
document.querySelectorAll('.jl textarea').forEach(box=>box.addEventListener('input',()=>{
 const count=(box.value.match(/\S+/g)||[]).length;
 box.closest('section').querySelector('output').textContent=count+' words'+(count<60?' / check for missing details':count>90?' / trim repeated details':' / within target');
}));