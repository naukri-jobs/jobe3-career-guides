
((f)=>{
 const inputs=[...f.querySelectorAll('input')],o=f.querySelector('output');
 function calculate(){
  const bad=inputs.find(i=>!i.validity.valid);
  if(bad){o.textContent=bad.parentElement.textContent.trim()+' — '+bad.validationMessage;return}
  const v=inputs.map(i=>i.valueAsNumber);
  o.textContent=[0,3].map(i=>{
   const net=v[i]-v[i+1],h=v[i+2];
   return 'Offer '+(i?'B':'A')+' · INR '+net+' over '+4*h+' hours · INR '+(net/(4*h)).toFixed(2)+'/hour\n'+(h<=v[6]?'Fits your weekly hours.':'Over by '+(h-v[6])+' hours per week.');
  }).join('\n\n')+'\n\nCheck fixed meeting times separately.';
 }
 f.oninput=calculate;f.onreset=()=>setTimeout(calculate,0);f.onsubmit=e=>e.preventDefault();calculate();
})(document.currentScript.previousElementSibling);
