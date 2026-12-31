
((f)=>{
 const cases=[
 ['Lotus','17',800,800,1,'The amount agrees and this is the first Lotus 17.'],
 ['Lotus','17',800,800,2,'This is a forwarded copy of the first bill.'],
 ['Cedar','17',450,450,1,'Cedar is a different supplier, even though the number matches.'],
 ['Lotus','18',950,900,3,'The bill exceeds the order by INR 50. Request confirmation.']
 ];
 f.querySelector('a').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['Email,Supplier,Invoice,Bill INR,PO INR',...cases.map((row,i)=>[i+1,...row.slice(0,4)].join(','))].join('\r\n'));
 f.querySelector('.offers').innerHTML=cases.map(([s,id,b,p],i)=>'<fieldset><legend>Email '+(i+1)+' · '+s+' #'+id+'</legend>Bill INR '+b+' · Order INR '+p+'<label>Decision<select required><option value="">Choose</option><option>Ready for review</option><option>Repeated copy</option><option>Hold for clarification</option></select></label><small></small></fieldset>').join('');
 const out=f.querySelector('output');
 f.onchange=f.onreset=()=>{out.textContent='Choose an action for each email.';f.querySelectorAll('small').forEach(x=>x.textContent='')};
 f.onsubmit=e=>{
  e.preventDefault();let score=0;
  f.querySelectorAll('fieldset').forEach((el,i)=>{
   const ok=el.querySelector('select').selectedIndex===cases[i][4];
   if(ok)score++;el.querySelector('small').textContent=(ok?'Correct. ':'Review. ')+cases[i][5];
  });
  out.textContent=score+' / 4 correct. Ready for review: INR 1,250 across two bills. One repeated email and one held bill.';
 };
})(document.currentScript.previousElementSibling);
