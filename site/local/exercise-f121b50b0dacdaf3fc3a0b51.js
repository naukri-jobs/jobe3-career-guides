
((root)=>{
 const one=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const mode=root.dataset.mode,reset=one('[data-reset]');
 if(mode==='interview'){
  const clock=one('[role=timer]'),start=one('[data-clock]');
  let tick;
  function score(){one('[data-score]').textContent='Self-score: '+all('input:checked').length+' / 15'}
  root.addEventListener('change',score);score();
  function stop(){clearInterval(tick);start.textContent='Start 30 seconds';clock.textContent='0:30'}
  start.onclick=()=>{
   stop();const end=Date.now()+30000;start.textContent='Restart timer';
   tick=setInterval(()=>{
    const left=Math.ceil((end-Date.now())/1000);
    if(left<=0){stop();clock.textContent='Time to review';return}
    clock.textContent='0:'+String(left).padStart(2,'0');
   },200)
  };
  reset.onclick=()=>{stop();all('input').forEach(x=>x.checked=false);score()};
  return;
 }
 const out=one('[data-results]'),hint=one('[data-hint]');
 let mission=false;
 const card=(label,result,formula,note)=>'<div class="fs-box">'+label+'<b>'+result+'</b><code>'+formula+'</code>'+note+'</div>';
 const money=p=>'₹'+(p/100).toLocaleString('en-IN',{maximumFractionDigits:2});
 function sums(){
  const city=one('[data-city]').value,status=one('[data-status]').value;
  const rows=all('tbody tr'),first=[],both=[];
  let total=0,subset=0;
  rows.forEach(r=>r.className='');
  if(all('input').some(x=>!x.validity.valid)){
   out.textContent='Use ₹0 to ₹999,999, with up to two decimal places, in each amount cell.';hint.textContent='';return;
  }
  rows.forEach((r,i)=>{
   const [a,b,c]=r.querySelectorAll('select,input');
   if(a.value!==city)return;
   const n=Math.round(c.valueAsNumber*100);
   first.push(i+2);total+=n;r.className='fs-warn';
   if(b.value===status){both.push(i+2);subset+=n;r.className='fs-ok'}
  });
  const note=list=>list.length?'Included rows: '+list.join(', '):'No rows match';
  out.innerHTML='<div class="fs-pair">'+card('SUMIF · '+city,money(total),'=SUMIF(A2:A4,"'+city+'",C2:C4)',note(first))+card('SUMIFS · '+status,money(subset),'=SUMIFS(C2:C4,A2:A4,"'+city+'",B2:B4,"'+status+'")',note(both))+'</div><p>Excluded by the status test: <strong>'+money(total-subset)+'</strong></p>';
  one('h3').textContent='Compare '+city+' sales with '+status.toLowerCase()+' orders';
  if(mission)hint.textContent=rows.every((r,i)=>{const [a,b,c]=r.querySelectorAll('select,input');return a.value===['Pune','Pune','Delhi'][i]&&b.value==='Paid'&&c.valueAsNumber===[500,300,200][i]})&&city==='Pune'&&status==='Paid'&&total===80000&&subset===80000?'Correct. Row 3 now passes both tests. The city total stays at ₹800.':'Change only B3 to Paid. Keep the original amounts, cities and Pune / Paid filters. Reset the challenge if needed.';
 }
 function lookup(){
  const add=one('[data-insert]').checked,dup=one('[data-duplicate]').checked,old=one('[data-version]').selectedIndex===1;
  const end=dup?4:3,col=add?'C':'B';
  const rows=[['K07',8,35],['K14',3,15],['K07',6,42]].slice(0,end-1);
  one('thead').innerHTML='<tr><th>1</th><th>A · SKU</th>'+(add?'<th>B · Stock</th>':'')+'<th>'+col+' · Price ₹</th></tr>';
  one('tbody').innerHTML=rows.map(([sku,qty,price],i)=>'<tr><th>'+(i+2)+'</th><td>'+sku+'</td>'+(add?'<td class="'+(i===0?'fs-warn':'')+'">'+qty+'</td>':'')+'<td class="'+(i===0?'fs-ok':'')+'">'+price+'</td></tr>').join('');
  const v='=VLOOKUP("K07",A2:'+col+end+',2,FALSE)',x='=XLOOKUP("K07",A2:A'+end+','+col+'2:'+col+end;
  out.innerHTML='<div class="fs-pair">'+card('VLOOKUP',add?'8 units · wrong column':'₹35',v,add?'Change 2 to 3 to return the price.':'Column 2 contains the price.')+card('XLOOKUP',old?'Unavailable':'₹35',x+')',old?'Excel 2016 and 2019 do not support XLOOKUP.':'The return range follows Price.')+'</div>'+(add?'<p>Corrected VLOOKUP for the current layout</p><code>'+v.replace(',2,FALSE',',3,FALSE')+'</code>':'')+(dup?'<p>Last K07 · ₹42 in '+col+'4. '+(old?'LOOKUP skips the division errors for non-matches and takes the final 1.':'The 0 requires an exact match and −1 searches from the bottom.')+'</p><code>'+(old?'=LOOKUP(2,1/(A2:A4="K07"),'+col+'2:'+col+'4)':x+',"Missing",0,-1)')+'</code>':'');
  if(mission)hint.textContent=dup&&add?'Correct. The last K07 costs ₹42. Column B is stock, and the first K07 still costs ₹35.':'Insert the stock column and add the second K07. Which formula finds ₹42?';
 }
 const draw=mode==='sum'?sums:lookup;
 function restore(){all('input,select').forEach(el=>{if(el.tagName==='SELECT')el.selectedIndex=Math.max(0,Array.from(el.options).findIndex(o=>o.defaultSelected));else if(el.type==='checkbox')el.checked=false;else el.value=el.defaultValue})}
 reset.onclick=()=>{mission=false;hint.textContent='';restore();draw()};
 one('[data-task]').onclick=()=>{restore();mission=true;draw();one('h3').scrollIntoView({block:'center'})};
 root.addEventListener('change',()=>{draw();if(hint.textContent.startsWith('Correct.'))window.lab?.score(1,1,'Challenge solved')});root.addEventListener('input',draw);root.addEventListener('change',draw);draw();
})(document.getElementById('formula-studio'));
