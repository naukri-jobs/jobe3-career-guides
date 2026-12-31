
((f)=>{
 const q=s=>f.querySelector(s),out=q('output');
 const method=document.createElement('details');
 method.className='wg-inline';
 method.style.cssText='margin:12px 0;overflow-wrap:anywhere;cursor:pointer';
 out.after(method);
 function explain(title,steps){
  method.open=false;
  method.replaceChildren();
  const top=document.createElement('summary');top.textContent=title;method.append(top);
  for(const [name,fx,why] of steps){
   const box=document.createElement('div');box.className='wg-step';
   const heading=document.createElement('strong');heading.textContent=name;box.append(heading);
   if(fx){
    const code=document.createElement('code');code.textContent=fx;box.append(code);
    const btn=document.createElement('button');btn.className='wg-copy';btn.type='button';btn.textContent='Copy formula';box.append(btn)
   }
   const p=document.createElement('p');p.textContent=why;box.append(p);method.append(box)
  }
 }
 let shift=0,answers,review;
 function next(){
  f.reset();shift++;
  const zero=shift%2===0;
  const amount=()=>100*(1+Math.floor(Math.random()*9));
  const a=amount(),b=amount(),c=amount(),d=amount(),e=amount();
  const rows=[['A1','Pune','09:20','Paid',a],['B1','Delhi','09:35','Paid',b],['A1','Pune','09:20','Paid',a],['B2','Delhi','09:40','Pending',c],['A2','Pune','10:00','Paid',d],['B3','Delhi','10:02','Paid',e]];
  q('tbody').innerHTML=rows.map(row=>'<tr><td>'+row.join('</td><td>')+'</td></tr>').join('');
  q('.receipt').textContent='Shift '+shift+' · File log at 10:05 IST — Pune and Delhi received. Jaipur: '+(zero?'signed zero-sales return received.':'no file or zero return received.');
  q('a').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['OrderID,Branch,Received,Status,Amount',...rows.map(r=>r.join(','))].join('\r\n'));
  const sales=a+b+d,excluded=a+c+e;
  answers=[String(sales),String(excluded),zero?'3':'2',zero?'Final':'Provisional'];
  explain('Four worked answers for shift '+shift,[
   ['Setup in F2 through F7','=COUNTIF($A$2:A2,A2)','Open the CSV with headings on row 1. Fill F2 down. The growing range counts each ID up to its current row. A1 occurs again on row 4, where the count becomes 2. Check the records agree before excluding the repeat.'],
   ['1. Paid sales in L2 = INR '+sales,'=SUMIFS(E2:E7,F2:F7,1,D2:D7,"Paid",C2:C7,"<="&TIME(10,0,0))','Use Excel times in C. Keep first occurrences with Paid status through 10 am inclusive. Rows 2, 3 and 6 contribute '+a+' + '+b+' + '+d+'.'],
   ['2. Excluded in L3 = INR '+excluded,'=SUM(E2:E7)-L2','Subtract accepted sales from the raw export. Check that the repeat, pending and late amounts add up to '+a+' + '+c+' + '+e+'.'],
   ['3. Returns in L4 = '+answers[2]+' of 3','','Enter the number of returns in L4 from the file log. '+(zero?'Jaipur submitted a signed zero. It counts as a return even though it has no orders.':'Jaipur has no file. A missing return cannot be treated as a confirmed zero.')],
   ['4. Release in L5 = '+answers[3],'=IF(L4=3,"Final","Provisional")','A complete set requires three branch responses. The decision depends on coverage, even when the accepted amount is unchanged.']
  ]);
  review='Raw INR '+(sales+excluded)+' minus repeat A1 ('+a+'), pending B2 ('+c+') and late B3 ('+e+') leaves INR '+sales+'. Include A2 at exactly 10:00.\n\nSample handover\n'+answers[3]+' · 10:00 IST · '+answers[2]+'/3 branches reported. Paid sales INR '+sales+' (Pune '+(a+d)+', Delhi '+b+'). '+(zero?'Jaipur confirmed zero.':'Jaipur outstanding. I will follow up and update the team at 10:30 IST.');
  out.textContent='';
 }
 f.oninput=()=>out.textContent='';
 f.onsubmit=ev=>{
  ev.preventDefault();
  method.open=true;
  const checks=Array.from(f.querySelectorAll('input,select'),(el,i)=>i<2?Number(el.value)===Number(answers[i]):el.value===answers[i]);
  out.textContent=checks.filter(Boolean).length+' / 4 correct\n'+checks.map((ok,i)=>(ok?'Correct · ':'Review · ')+['Paid INR ','Excluded INR ','Returns ','Status '][i]+answers[i]).join('\n')+'\n\n'+review;
 };
 q('button[type=button]').onclick=next;next();
})(document.currentScript.previousElementSibling);
