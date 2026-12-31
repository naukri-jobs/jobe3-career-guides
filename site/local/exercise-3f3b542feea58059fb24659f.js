
((f)=>{
 const out=f.querySelector('output'),fields=[...f.querySelectorAll('input')],money=n=>'INR '+n.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
 function calculate(){
  const bad=fields.find(x=>!x.validity.valid);
  if(bad){out.textContent=bad.parentNode.textContent.trim()+' — '+bad.validationMessage;return}
  const [rate,days,h,extra,cost]=fields.map(x=>x.valueAsNumber),paid=days*h,total=paid+extra,gross=rate*[1,days,paid][f.querySelector('select').selectedIndex];
  if(h>24||total>744){out.textContent='Check hours. A shift cannot exceed 24 hours or a month 744 hours.';return}
  out.textContent='Gross for the month · '+money(gross)+'\nAfter work costs · '+money(gross-cost)+'\nTotal time · '+Number(total.toFixed(2))+' hours\nEffective hourly pay · '+money((gross-cost)/total)+(gross<cost?'\nCosts exceed pay.':'');
 }
 f.oninput=calculate;f.onreset=()=>setTimeout(calculate,0);f.onsubmit=e=>e.preventDefault();calculate();
})(document.currentScript.previousElementSibling);
