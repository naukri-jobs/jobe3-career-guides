
(f=>{
 const out=f.querySelector('[role=status]');
 function run(){
 const ask=[],no=[];
 f.querySelectorAll('select').forEach(el=>{
 const label=el.parentElement.firstChild.textContent.trim();
 if(el.value==='ask')ask.push(label);
 if(el.value==='no')no.push(label);
 });
 out.textContent=(no.length?'Confirmed mismatch: '+no.join(', ')+'. Check alternatives before applying. ':'')+(ask.length?'Clarify: '+ask.join(', ')+'.':'')+(!ask.length&&!no.length?'All six checks match your answers. Verify the employer and pay terms before applying.':'');
 }
 f.onchange=run;f.onreset=()=>setTimeout(run,0);run();
})(document.currentScript.previousElementSibling)
