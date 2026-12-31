
((box)=>{
 const q=s=>box.querySelector(s),pick=q('.pick'),input=q('input'),out=q('output'),start=q('.lookup-start'),next=q('.lookup-next'),controls=[...box.querySelectorAll('.controls select')];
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
 const tasks=input?['Find the unit price','Return the depot','Find the missing product','Check a repeated code']:['All order values by city','Paid sales by city and product','Paid order counts by product and city'];
 tasks.forEach((t,i)=>pick.add(new Option((i+1)+' · '+t,i)));
 const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const unique=a=>[...new Set(a)],rnd=()=>Math.floor(Math.random()*70);
 let rows,keys,answers,done,briefs,set=0;
 const index=()=>pick.selectedIndex;
 const progress=()=>q('.progress-xl').textContent='Set '+set+' · '+done.size+' / '+tasks.length+' checked correctly';
 function reset(){
  set++;pick.selectedIndex=0;done=new Set();
  let csv;
  if(input){
   const n=100+Math.floor(Math.random()*700),codes=[0,1,2,3,1,4].map(i=>'P'+(n+i));
   keys=[codes[2],codes[5],'P'+(n+9),codes[1]];
   rows=codes.map((code,i)=>[code,['Pen','Book','File','Clip','Book','Tape'][i],i%2?'Delhi':'Pune',100+i*100+rnd()]);
   const head=['Code','Item','Depot','INR','','Request'];
   csv=[head,...rows.map((r,i)=>[...r,'',keys[i]||''])];
   q('.source').innerHTML=table(['#','A Code','B Item','C Depot','D INR','F Key'],rows.map((r,i)=>[i+2,...r,keys[i]||'']));
   briefs=keys.map((k,i)=>'G'+(i+2)+' · Use F'+(i+2)+' ('+k+') to return the '+['price','depot','item name','first matching price'][i]+'. Use all rows A2:D7.');
   answers=tasks.map(()=>'');
  }else{
   rows=['Pune','Pune','Pune','Pune','Delhi','Delhi','Delhi','Delhi'].map((city,i)=>[city,['Pen','Book','Pen','Book','Pen','Book','Pen','Book'][i],[3,6,7].includes(i)?'Pending':'Paid',(i<4?100:700)+rnd()]);
   csv=[['City','Product','Status','Amount'],...rows];q('.source').innerHTML=table(csv[0],rows);
   briefs=['Show total order value for each city. Include every status and use no column groups.','Show paid revenue with cities down the left and products across the top.','Count paid orders with products down the left and cities across the top.'];
   answers=tasks.map(()=>['Product','None','Count','All']);
  }
  q('a').download=(input?'vlookup':'pivot')+'-'+set+'.csv';
  q('a').href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv.map(r=>r.join(',')).join('\r\n'));
  show();
 }
 const targets=[['City','None','Sum','All'],['City','Product','Sum','Paid'],['Product','City','Count','Paid']];
 function lookup(i){
  const col=[4,3,2,4][i],cell='F'+(i+2),expected='=VLOOKUP('+cell+',$A$2:$D$7,'+col+',FALSE)';
  const result=rows.find(r=>r[0]===keys[i])?.[col-1]??'#N/A';
  return {col,cell,expected,result}
 }
 function describe(i){
  if(input){
   const {cell,expected,result}=lookup(i);
   const why=[
    'The key matches A4. Count from Code as 1 to INR as 4, then read D4.',
    'The key matches A7. Choose column 3 for the depot in C7. Column 2 would return the item name.',
    'Column 2 would give the name, but this key never appears in A2:A7. An exact lookup returns #N/A. Check the source code before replacing an error with zero.',
    'Rows 3 and 6 contain the same key. An exact lookup reads the first match in D3 ('+rows[1][3]+') even though D6 contains '+rows[4][3]+'. Resolve the price conflict before using it.'
   ][i];
   explain('Formula and steps for G'+(i+2),[['G'+(i+2)+' returns '+result,expected,'Look for '+cell+' ('+keys[i]+') in column A. Dollar signs keep the source table fixed when copying. FALSE requires an exact match. '+why]])
  }else{
   const sums=rs=>rs.reduce((s,r)=>s+r[3],0);
   const pune=sums(rows.slice(0,4)),delhi=sums(rows.slice(4));
   const why=[
    ['Pune INR '+pune+' and Delhi INR '+delhi,'=SUMIF(A2:A9,"Pune",D2:D9)','Group by city only. Sum Amount across both statuses. Replace Pune with Delhi for the second row. Both rows together give INR '+(pune+delhi)+'.'],
    ['Paid Pen sales in Pune are INR '+(rows[0][3]+rows[2][3]),'=SUMIFS(D2:D9,A2:A9,"Pune",B2:B9,"Pen",C2:C9,"Paid")','Read the Pune row and Pen column. Only paid rows 2 and 4 contribute '+rows[0][3]+' + '+rows[2][3]+'. The paid grand total is INR '+sums(rows.filter(r=>r[2]==='Paid'))+'.'],
    ['Grand total · 5 paid orders','=COUNTIF(C2:C9,"Paid")','Count all rows marked Paid. Pune has 3 and Delhi has 2. Each row in this file is one order.']
   ][i];
   const steps=[[targets[i].join(' / '),'','Set Rows, Columns, Values and Status in that order. Check the result with the formula below on the original CSV.'],why];
   if(i===2)steps.push(['Pen × Pune · 2 paid orders','=COUNTIFS(B2:B9,"Pen",A2:A9,"Pune",C2:C9,"Paid")','This checks one cell in the report. Rows 2 and 4 match all three conditions. The other three paid orders still count towards the grand total.']);
   explain('Field settings and formula check',steps)
  }
 }
 function show(){
  if(start){
   start.hidden=index()!==0;
   next.hidden=!done.has(index()) || index()===tasks.length-1;
   start.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
   q('.source').querySelectorAll('tr').forEach((r,i)=>r.classList.toggle('request-row',i===index()+1));
  }
  describe(index());
  out.textContent='';q('.brief').textContent=briefs[index()];progress();
  if(input)input.value=answers[index()];
  else{controls.forEach((c,j)=>c.value=answers[index()][j]);preview()}
 }
 function preview(){
  const [r,c,op,filter]=answers[index()],dest=q('.preview');
  if(r===c){dest.textContent='Choose different row and column fields.';return}
  const data=rows.filter(row=>filter==='All'||row[2]===filter),ri=Number(r==='Product'),ci=1-ri;
  const groups=unique(data.map(x=>x[ri])),cols=c==='None'?[]:unique(data.map(x=>x[ci]));
  const total=a=>!a.length?'—':op==='Count'?a.length:a.reduce((s,x)=>s+x[3],0).toLocaleString('en-IN');
  const line=(name,a)=>[name,...cols.map(col=>total(a.filter(x=>x[ci]===col))),total(a)];
  dest.innerHTML='<strong>'+filter+' · '+(op==='Count'?'Orders':'Sales (INR)')+'</strong>'+table([r,...cols,'Total'],[...groups.map(g=>line(g,data.filter(x=>x[ri]===g))),line('Total',data)]);
 }
 function check(reveal){
  const i=index();
  method.open=reveal;let message;
  if(input){
   const {col,cell,expected,result}=lookup(i);
   message=result+' · '+['Price is the fourth field.','Depot is the third field.','The code is absent. Keep this request for review.','Rows 3 and 6 disagree. The first price wins, but confirm it before quoting.'][i];
   if(reveal){out.textContent=expected+' → '+message;return}
   const m=input.value.trim().match(/^=\s*VLOOKUP\s*\(\s*\$?F\$?([2-5])\s*([,;])\s*\$?A\$?2\s*:\s*\$?D\$?7\s*\2\s*(\d+)\s*\2\s*(FALSE|0)\s*\)$/i);
   if(!m && start){
     const parts=input.value.trim().toUpperCase().replace(/[\s$]/g,'').match(/^=VLOOKUP\(([^,;]+)[,;]([^,;]+)[,;]([^,;]+)(?:[,;]([^,;]*))?\)$/);
     if(parts){
       if(parts[1]!==cell){out.textContent='Use '+cell+' as the request. Look for its value in column A.';return}
       if(parts[2]!=='A2:D7'){out.textContent='Use $A$2:$D$7. Start with the code in A, include the price in D and keep all six rows.';return}
       if(!['FALSE','0'].includes(parts[4])){out.textContent='Use FALSE or 0 as the last argument. An approximate match can return a different product.';return}
     }
   }
   if(!m){out.textContent='Use =VLOOKUP(request cell, A2:D7, column number, FALSE). Keep separators consistent.';return}
   if(+m[1]!==i+2){out.textContent='Use the request in '+cell+'.';return}
   if(+m[3]!==col){out.textContent='Count from Code as column 1. Check which field the brief requests.';return}
  }else{
   const target=targets[i];
   if(reveal){out.textContent='Rows, columns, calculation, status → '+target.join(' · ');return}
   const bad=['Rows','Columns','Values','Status'].filter((_,j)=>answers[i][j]!==target[j]);
   if(bad.length){out.textContent='Review these fields: '+bad.join(', ')+'.';return}
   message=['The total includes pending orders.','Delhi has higher paid revenue.','Pune has three paid orders and Delhi has two.'][i];
  }
  if(next)next.hidden=i>=tasks.length-1;
  method.open=true;done.add(i);progress();if(done.size===tasks.length)window.lab?.score(done.size,tasks.length,done.size+' tasks solved');out.textContent='Correct. '+message;
 }
 function edit(){
  answers[index()]=input?input.value:controls.map(c=>c.value);
  if(start){
   next.hidden=true;method.open=false;
   start.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  done.delete(index());progress();out.textContent='';if(!input)preview();
 }
 if(input){input.oninput=edit;input.onkeydown=e=>{if(e.key==='Enter')check(false)}}
 else controls.forEach(c=>c.onchange=edit);
 pick.onchange=show;q('.xl-check').onclick=()=>check(false);q('.xl-answer').onclick=()=>check(true);q('[data-new-set]').onclick=()=>{
   reset();if(start)q('.file-message').textContent='New data · set '+set+'. Both files now use these codes.';
 };
 if(start){
   start.querySelectorAll('button').forEach(b=>b.onclick=()=>{
     const col=b.dataset.column;
     input.value='=VLOOKUP(F2,$A$2:$D$7,'+col+',FALSE)';
     edit();b.setAttribute('aria-pressed','true');
     out.textContent=col==='4'?'Column D is the price. Check your formula to see the result.':'You chose '+b.textContent+'. Count from A as 1 and look for INR.';
     input.focus({preventScroll:true});
     input.scrollIntoView({block:'center'});
   });
   next.onclick=()=>{pick.selectedIndex++;show();pick.focus({preventScroll:true});q('.source').scrollIntoView({block:'start'})};
   const file=q('.lookup-file'),note=q('.file-message');
   file.onclick=async()=>{
     file.disabled=true;
     const snapshot=set;
     try{
       await window.downloadLookupBook(rows,keys,keys.map((_,i)=>lookup(i)),set);
       if(snapshot===set)note.textContent='Downloaded set '+set+' · Practice, Answers and Exceptions.';
       window.toolLog?.('download');
     }catch(e){console.error(e);note.textContent='Workbook unavailable. Try the CSV or reload the page.'}
     finally{file.disabled=false}
   };
 }
 reset();
})(document.currentScript.previousElementSibling);
