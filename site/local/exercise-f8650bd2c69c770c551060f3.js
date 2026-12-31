
(()=>{
 const tool=document.getElementById('entry-bullet'),form=tool.querySelector('form');
 const fields=[...form.querySelectorAll('input')], type=form.querySelector('select');
 const result=form.querySelector('.hi-score'),error=form.querySelector('[role=alert]'),text=result.querySelector('textarea'),status=result.querySelector('[role=status]');
 const clear=()=>{error.textContent='';result.hidden=true;text.value='';status.textContent='';};
 form.onreset=clear;
 form.oninput=e=>{if(e.target!==text)clear();else status.textContent='';};
 form.querySelector('.hi-load').onclick=()=>{clear();type.selectedIndex=0;fields.forEach((el,i)=>el.value=[48,5,46][i]);};
 form.onsubmit=e=>{
  e.preventDefault();clear();
  const [n,m,c]=fields.map(el=>el.valueAsNumber);
  if(c>n){error.textContent='Exact matches cannot exceed rows entered.';fields[2].focus();return;}
  const rate=(100*c/n).toFixed(1);
  const formatted=c<n&&rate==='100.0'?'over 99.9%':c>0&&rate==='0.0'?'under 0.1%':rate+'%';
  result.querySelector('strong').textContent=formatted+' first-pass accuracy';
  const label=n===1?type.value.slice(0,-1):type.value;
  text.value='Practice project — Entered '+n+' '+label+' in '+m+' minute'+(m===1?'':'s')+'. Matched '+c+' of '+n+ (n===1?' record':' records')+' exactly on the first pass.';
  result.hidden=false;result.focus({preventScroll:true});result.scrollIntoView({block:"nearest"});
  tool.dispatchEvent(new Event('practice-finish'));
 };
 result.querySelector('button').onclick=async()=>{
  if(!text.value.trim()){status.textContent='Write a line before copying.';text.focus();return;}
  try{await navigator.clipboard.writeText(text.value.trim());status.textContent='Copied. Paste into Projects on your CV.';}
  catch{text.select();status.textContent='Text selected. Choose Copy on your device.';}
 };
 tool.hidden=false;
})();
