
((box)=>{
 const fields=[...box.querySelectorAll('input')],result=box.querySelector('output'),form=box.querySelector('form');
 form.onsubmit=e=>{
   e.preventDefault();
   let n=0;
   for(const field of fields){
     const ok=field.valueAsNumber===Number(field.dataset.key);
     if(ok)n++;
     const note=field.nextElementSibling;
     note.textContent=(ok?'Correct. ':'Review. Answer: '+field.dataset.key+'. ')+field.dataset.reason+' ';
     const step=document.getElementById('worked-q'+(fields.indexOf(field)+1));
     step.open=true;
     const a=document.createElement('a');a.href='#'+step.id;a.textContent='See formula and steps';note.append(a);
   }
   result.textContent=n+' of '+fields.length+' correct';
 };
 form.onreset=()=>{document.querySelectorAll('#worked-guide details').forEach(d=>d.open=false);form.oninput()};
 form.oninput=()=>{result.textContent='';fields.forEach(f=>f.nextElementSibling.textContent='')};
})(document.currentScript.previousElementSibling);
