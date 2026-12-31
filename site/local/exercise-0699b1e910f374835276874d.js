
((f)=>{
 const out=f.querySelector('output');
 f.onchange=f.onreset=()=>{out.textContent='';f.querySelectorAll('small').forEach(x=>x.textContent='')};
 f.onsubmit=e=>{
  e.preventDefault();let score=0;
  f.querySelectorAll('fieldset').forEach((row,i)=>{
   const [d,c]=row.querySelectorAll('select'),ok=d.selectedIndex===(i?1:2)&&c.selectedIndex===(i?2:3);
   if(ok)score++;
   row.querySelector('small').textContent=(ok?'Correct. ':'Review. ')+['Recognise the service once. The customer owes INR 1,200.','Bank increases by INR 500. The customer still owes INR 700.','Bank increases by INR 700. The debt is cleared.'][i];
  });
  out.textContent=score+' / 3 entries correct. Ask the learner why the bank and revenue both total INR 1,200 at the end of the week.';
 };
})(document.currentScript.previousElementSibling);
