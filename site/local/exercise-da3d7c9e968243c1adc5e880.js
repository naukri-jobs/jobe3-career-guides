
((f)=>{
 const el=s=>f.querySelector(s),out=el('output');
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
// Keep a single suggested exercise beside the score, ahead of the worked answers.
const nextSkill=document.createElement('div');
nextSkill.className='xl-next-skill';
nextSkill.hidden=true;
out.after(nextSkill);
function clearSuggestion(){
 nextSkill.hidden=true;
 nextSkill.replaceChildren();
}
function recommend(missed,lessons){
 const first=missed[0];
 const [tip,destination,title]=first===undefined
  ? ['You can now combine these skills under a time limit.', 'excel-practice-online/#xl-exam','Try the 15-minute Excel mock test']
  : lessons[first];
 const label=document.createElement('strong');
 label.textContent=first===undefined?'All correct':('Review question '+(first+1)+' first');
 const link=document.createElement('a');
 link.href='/jobe3-career-guides/online-jobs/'+destination;
 link.textContent=title+' \u2192';
 nextSkill.replaceChildren(label,document.createTextNode(tip),link);
 nextSkill.hidden=false;
}
 let tasks,round=0;
 function generate(){
  clearSuggestion();round++;
  const rows=Array.from({length:6},(_,i)=>{
   const sent=3+Math.floor(Math.random()*16),left=[6,10,15,8,12,5][i]+(i===1?0:Math.floor(Math.random()*5));
   return ['K'+(21+i),i%2?'Delhi':'Pune',sent+left,sent];
  });
  el('caption').textContent='Shift inventory · Set '+round;
  el('tbody').innerHTML=rows.map((r,i)=>'<tr><th scope="row">'+(i+2)+'</th><td>'+r.join('</td><td>')+'</td></tr>').join('');
  el('a').href='data:text/csv;charset=utf-8,'+encodeURIComponent(['SKU,Depot,Opening,Sent',...rows.map(r=>r.join(','))].join('\r\n'));
  const sum=arr=>arr.reduce((a,b)=>a+b,0),closing=rows.map(r=>r[2]-r[3]),sent=rows.map(r=>r[3]);
  const steps=[
   'Add the six Sent values in D. '+sent.join(' + ')+' = '+sum(sent)+'.',
   'Subtract dispatches from opening stock on row 2. '+rows[0][2]+' - '+sent[0]+' = '+closing[0]+'. Enter this in E2 and fill through E7.',
   'Subtract total dispatches from total opening stock. '+sum(rows.map(r=>r[2]))+' - '+sum(sent)+' = '+sum(closing)+'. Check against SUM(E2:E7).',
   'Test the depot in B and add Sent on the same rows. Pune is on rows 2, 4 and 6. Add '+[sent[0],sent[2],sent[4]].join(' + ')+'.',
   'Create Closing in column E with =C2-D2 and fill down to E7. Only '+rows.filter((_,i)=>closing[i]<10).map(r=>r[0]).join(', ')+' qualify. A balance of 10 is excluded.',
   'Compare the six values in D. The largest appears on '+rows.filter((_,i)=>sent[i]===Math.max(...sent)).map(r=>r[0]).join(', ')+'. Include all tied rows when checking.',
   'The colon includes D2 and D7. D1 is a heading. Check your formula against the total of '+sum(sent)+' units in Q1.',
   'Use =C2-D2 in E2 and fill down to E7. Put the operator and number inside double quotes. The resulting count is '+closing.filter(n=>n<10).length+', matching Q5.'
  ];
  tasks=[
   ['How many units left the warehouse across both depots?',sum(sent),'=SUM(D2:D7)'],
   ['What is the closing balance for K21?',closing[0],'=C2-D2'],
   ['How many units remain across all items?',sum(closing),'=SUM(C2:C7)-SUM(D2:D7)'],
   ['How many units did Pune send?',sum(sent.filter((_,i)=>i%2===0)),'=SUMIF(B2:B7,"Pune",D2:D7)'],
   ['How many items close below 10?',closing.filter(n=>n<10).length,'=COUNTIF(E2:E7,"<10")'],
   ['What is the largest single dispatch?',Math.max(...sent),'=MAX(D2:D7)'],
   ['Write the SUM formula for all six Sent cells using one range.','=SUM(D2:D7)','Use only the six data rows.'],
   ['Write COUNTIF for closing counts below 10 in E2:E7.','=COUNTIF(E2:E7,"<10")','Ten itself is excluded.']
  ];
  tasks.forEach((task,i)=>task.push(steps[i]));
  explain('Answers and formulas for set '+round,tasks.map(([q,answer,tip,why],i)=>[(i+1)+'. '+q+(i<6?' Answer: '+answer:''),i<6?tip:answer,why]));
  el('.tasks').innerHTML=tasks.map(([q],i)=>'<label>'+(i+1)+'. '+q+'<input spellcheck="false" maxlength="80" '+(i<6?'inputmode="numeric"':'placeholder="=..."')+'><small></small></label>').join('');
  out.textContent='Set '+round+' ready. Blank responses score zero.';
 }
 el('button[type=button]').onclick=generate;
 f.oninput=()=>{clearSuggestion();out.textContent='Check again after editing.';f.querySelectorAll('small').forEach(s=>s.textContent='')};
 f.onsubmit=e=>{
  e.preventDefault();let score=0;const missed=[];
  f.querySelectorAll('label').forEach((label,i)=>{
   const [,answer,tip,why]=tasks[i],val=label.querySelector('input').value.trim();
   const ok=i<6?/^[0-9]+$/.test(val)&&Number(val)===answer:
    (i===6?/^=SUM\s*\(\s*\$?D\$?2\s*:\s*\$?D\$?7\s*\)$/i:/^=COUNTIF\s*\(\s*\$?E\$?2\s*:\s*\$?E\$?7\s*[,;]\s*"<10"\s*\)$/i).test(val);
   if(ok)score++;else missed.push(i);
   const note=label.querySelector('small');note.style.color=ok?'#116341':'#933510';
   note.textContent=(ok?'Correct. ':'Review. ')+answer+' · '+tip+' '+why;
  });
  const totals=['Start with the six data rows. Compare your selected range against the last SKU.','excel-practice-online/#excel-lab','Practise worksheet formulas'],
        threshold=['Check the balance at exactly 10. It must stay out of the count.','countif-formula-in-excel/#count-lab','Practise COUNTIF criteria'];
  recommend(missed,[
   totals,
   ['Subtract the quantity sent from the opening stock on the same row. Check the result before filling down.','excel-practice-online/#excel-lab','Practise cell references'],
   totals,
   ['Use the depot as the condition and the dispatch column as the sum range.','sumif-vs-sumifs/#sales-lab','Practise SUMIF and SUMIFS'],
   threshold,
   ['Compare only the Sent values. Sort a copy of the full table to check the largest dispatch.','excel-shortcut-keys/#key-lab','Practise working with Excel ranges'],
   totals,threshold
  ]);
  out.textContent=score+' / 8 correct. Review each answer above.';
 };
 generate();
})(document.currentScript.previousElementSibling);
