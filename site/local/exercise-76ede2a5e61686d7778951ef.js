
(()=>{
 const host=document.getElementById('order-check'),form=host.querySelector('form'),result=form.querySelector('[role=status]');
 const rows=[...form.querySelectorAll('.de-ticket')];
 const source=[["00471","PN-8",3,125,"471","3","release","The source has five characters. Restore both leading zeros."],["00472","BX-4",2,410,"00472","2","release","The source and import agree. Leave the record unchanged."],["00473","CL-2",12,35,"00473","21","release","The source says 12. The import reverses the digits."],["00473","CL-2",12,35,"00473","12","repeat","The corrected third line already covers this reference and item. Hold the repeat for review."],["00475","PN-8",null,125,"00475","8","query","The original quantity is unreadable. Clear the unsupported 8 and ask for confirmation."]];
 function clear(){
  result.textContent='';
  for(const row of rows){
   row.querySelector('.de-note').textContent='';
   row.querySelectorAll('[aria-invalid]').forEach(i=>i.removeAttribute('aria-invalid'));
  }
 }
 form.oninput=clear;
 form.onreset=()=>{clear();host.querySelector('details').open=false};
 form.onsubmit=e=>{
  e.preventDefault();
  let score=0,exact=0,release=0,units=0,value=0;
  rows.forEach((row,i)=>{
   const [id,,qty,price,,,decision,reason]=source[i],want=[id,qty===null?'':String(qty),decision];
   const inputs=[...row.querySelectorAll('input,select')],issues=[];
   inputs.forEach((input,j)=>{
    const ok=input.value===want[j];
    if(ok)score++;else issues.push(['ID','units','decision'][j]);
    input.setAttribute('aria-invalid',String(!ok));
   });
   const note=row.querySelector('.de-note');
   note.classList.toggle('good',issues.length===0);
   note.textContent=(issues.length?'Review '+issues.join(', ')+'. ':'Correct. ')+reason;
   if(!issues.length){
    exact++;
    if(decision==='release'){release++;units+=qty;value+=qty*price}
   }
  });
  result.textContent=score+' / 15 checks correct. '+exact+' / 5 exact lines. Verified for release: '+release+' lines, '+units+' units, INR '+value.toLocaleString('en-IN')+'. '+(score===15?'Now explain the two holds.':'Review the highlighted fields before handing over.');
  host.dispatchEvent(new CustomEvent('practice-finish',{detail:{perfect:score===15}}));
 };
})();
