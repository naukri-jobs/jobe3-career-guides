
((form)=>{
 const inputs=Array.from(form.querySelectorAll('input')), result=form.querySelector('output');
 function clear(){
   result.textContent='';
   inputs.forEach(input=>{input.removeAttribute('aria-invalid');input.nextElementSibling.textContent=''});
 }
 form.onreset=form.oninput=clear;
 form.onsubmit=event=>{
   event.preventDefault();
   let count=0;
   for(const input of inputs){
     const match=input.value===input.dataset.answer;
     if(match) count++;
     input.setAttribute('aria-invalid',String(!match));
     input.nextElementSibling.textContent=match?'Correct':input.dataset.hint;
   }
   result.textContent=count===inputs.length?'5/5. Final record: '+inputs.map(input=>input.value).join(' | '):count+'/5 fields match. Review the notes and try again.';
 };
})(document.currentScript.previousElementSibling.querySelector('form'));
