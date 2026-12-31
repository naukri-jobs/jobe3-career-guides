
(f=>{
 const out=f.querySelector('[role=status]');
 f.oninput=f.onreset=()=>{out.textContent=''};
 f.onsubmit=e=>{
 e.preventDefault();
 const [a,b,c,d,g]=Array.from(f.querySelectorAll('input'),el=>el.valueAsNumber);
 if(f.id==='maths-trial'){
 out.textContent=b!==80?'Subtract the discount from 100 to find the percentage paid.':a===1200?'Correct. Rs 960 is 80% of Rs 1,200.':a===1152?'You used the sale price as the base. Divide 960 by 0.8 instead.':'If 80% is Rs 960, divide by 80 and multiply by 100.';
 return;
 }
 const rate=n=>(n*60/a).toFixed(2);
 out.textContent=d>a?'Paid minutes cannot exceed total session time.':'Written answers: Rs '+rate(b*c)+'/hour. Live teaching: Rs '+rate(d*g)+'/hour. Both before costs.';
 };
})(document.currentScript.previousElementSibling)
