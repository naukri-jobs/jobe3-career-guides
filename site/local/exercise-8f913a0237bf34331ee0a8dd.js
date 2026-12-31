
((f)=>{
 const q=s=>f.querySelector(s),out=q('output');
 const cases=[[88000,41000,9000],[74500,25500,7000],[83000,32000,11000]];
 let i=0,key;
 function clear(){out.textContent='';f.querySelectorAll('small').forEach(x=>x.textContent='')}
 function show(){
  clear();f.reset();
  const [fees,t,a]=cases[i],p=fees-t-a;
  key=[40000,p,p-40000,t-30000];
  const rows=[['Fees',80000,fees],['Teaching',30000,t],['Advertising',10000,a]];
  q('caption').textContent='Case '+(i+1)+' of 3';
  q('tbody').innerHTML=rows.map(r=>'<tr><td>'+r.join('</td><td>')+'</td></tr>').join('');
  q('a').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['Item,Budget,Actual',...rows.map(r=>r.join(','))].join('\r\n'));
 }
 f.oninput=clear;
 f.onsubmit=e=>{
  e.preventDefault();let score=0;
  f.querySelectorAll('input').forEach((x,j)=>{
   const ok=x.valueAsNumber===key[j];if(ok)score++;
   x.nextElementSibling.textContent=(ok?'Correct. ':'Review. ')+['B2 − B3 − B4','C2 − C3 − C4','C5 − B5','C3 − B3'][j]+' = '+key[j];
  });
  out.textContent=score+' / 4 correct. '+['Higher teaching costs exceeded the combined benefit of extra fees and advertising savings.','Lower costs more than offset lost fees.','Extra fees covered the cost increases exactly. Profit was flat.'][i];
 };
 q('button[type=button]').onclick=()=>{i=(i+1)%cases.length;show()};show();
})(document.currentScript.previousElementSibling);
