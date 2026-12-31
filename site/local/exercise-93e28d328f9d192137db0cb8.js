
(() => {
 const f=document.getElementById('hindi-test'), out=f.querySelector('[role=status]');
 f.onsubmit=e=>{
 e.preventDefault();
 const hints=['Follow the channel number.','Keep meeting in Latin script.','Use the start time and mark missing speech.'];
 const missed=[2,1,2].flatMap((a,i)=>Number(f.elements['q'+i].value)===a?[]:[hints[i]]);
 out.textContent=(3-missed.length)+' of 3 correct. '+missed.join(' ');
 };
 f.onchange=f.onreset=()=>{out.textContent=''};
})();
