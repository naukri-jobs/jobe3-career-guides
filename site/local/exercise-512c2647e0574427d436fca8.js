(()=>{const {tasks,rows}={"tasks":[["B2","Jump to the last city in this uninterrupted block without selecting the rows.","Ctrl+Down","B6","B6 contains Pune. Ctrl moves to the edge of the current block. A blank in B4 would make the first jump stop at B3.","Ctrl+Shift+Down|Ctrl+End|Ctrl+Right"],["C2","Select all five unit counts starting with C2. Keep the heading out.","Ctrl+Shift+Down","C2:C6","Ctrl finds the edge and Shift extends the selection. C2 stays in the range. Without Shift you would land on C6 alone.","Ctrl+Down|Shift+Space|Ctrl+Space"],["B4","Select the entire worksheet row for order O-103 in this ordinary range.","Shift+Space","Row 4","The visible order spans A4:F4, but the shortcut also selects the rest of row 4. Check for other data to the right before changing a whole row.","Ctrl+Space|Ctrl+Shift+Right|Ctrl+Right"],["D4","Select the entire rate column in the normal range, including its heading.","Ctrl+Space","Column D","The entire worksheet column is selected. If only the five rates need formatting, select D2:D6 instead. The steps differ inside an Excel table.","Shift+Space|Ctrl+Down|Ctrl+Shift+Down"],["E2","Put the existing amount formula into edit mode without replacing it.","F2","Edit E2","The cell contains =C2*D2. Pressing F2 lets you edit it. Typing a new value directly would replace the formula. On some laptops, hold Fn as well.","F4|F9|Ctrl+1"],["E2","While editing E2, you accidentally changed D2 to D3. Discard that edit before confirming.","Esc","E2 restored","Cancel before pressing Enter. After committing a change you would need Undo instead. The original formula still returns 500.","Ctrl+Z|Ctrl+Enter|F2"],["E2:E6","Copy the top formula into the four cells below and adjust each row reference.","Ctrl+D","E2:E6 filled","Include the source cell E2. Excel copies its formula and formatting down. E3 becomes =C3*D3 and gives 480. The final result in E6 is 450.","Ctrl+R|Ctrl+E|Ctrl+Enter"],["E7","With E2:E6 filled, suggest a formula to total the contiguous amounts above E7.","Alt+=","E7 = 2,730","Check that Excel proposes =SUM(E2:E6) before pressing Enter. The five amounts are 500, 480, 900, 400 and 450. A blank can change the range Excel proposes.","Ctrl+D|F9|Ctrl+Shift+U"],["F2:F6","You selected five empty status cells and typed New once. Confirm it in every selected cell.","Ctrl+Enter","F2:F6 filled","Keep the five cells selected while typing New. Ctrl+Enter commits the same entry across the selection. Fill Down instead needs a source at the top.","Alt+Enter|Ctrl+D|Shift+Space"],["F3","While editing a note, put Call on the next line of the same cell after New.","Alt+Enter","Two lines in F3","Type New, hold Alt and press Enter, then type Call and confirm. If the second line is clipped, check Wrap Text and the row height.","Ctrl+Enter|F2|Ctrl+R"],["D2:D6","Open the dialog that lets you choose a rupee symbol and decimal places.","Ctrl+1","Format Cells","Choose Currency or Accounting and select the rupee symbol. Changing the number format leaves the values available for multiplication.","Ctrl+Shift+!|Ctrl+T|Ctrl+B"],["E2","You are editing =C2*D2 and D2 is selected in the formula. Lock both its row and column in one press.","F4","=C2*$D$2","The first press changes D2 to $D$2. Further presses cycle through D$2, $D2 and D2. A fixed rate is wrong for these orders, so cancel the experiment with Esc.","F2|F9|Shift+F3"],["E2:E6","After filling E2:E6, switch the entire worksheet to formula view so you can compare references.","Ctrl+`","Formula view","Use the grave accent key, not the apostrophe. Inspect E3 and E6 for different row numbers. Press the same combination again to restore results.","Ctrl+'|F2|Ctrl+Shift+U"],["A10","You copied E2:E6 and selected the blank cell A10. Open the dialog to paste only values.","Ctrl+Alt+V","Paste Special","Choose Values and confirm to place the five totals in A10:A14. They stay fixed if the rates change. Keep the source formulas in column E.","Ctrl+V|Ctrl+X|Ctrl+E"],["A1:F6","Open the Create Table dialog for these five orders and their headings. Leave the total row outside.","Ctrl+T","A1:F6 table","Check that the range ends at row 6 and that My table has headers is selected. Including row 7 would treat the manually calculated total as an order.","Ctrl+1|Alt+F1|Ctrl+E"],["F6","Return to the beginning of the worksheet in one action.","Ctrl+Home","A1","The first cell is the Order heading. Ctrl+End goes to the last used cell, which can include formatting far beyond the last order.","Ctrl+End|Ctrl+Right|Ctrl+Page Up"]],"rows":[["Order","City","Units","Rate","Amount","Status"],["O-101","Delhi",2,250,null,null],["O-102","Pune",4,120,null,null],["O-103","Delhi",3,300,null,null],["O-104","Surat",5,80,null,null],["O-105","Pune",1,450,null,null],["Total",null,null,null,null,null]]};
const el=id=>document.getElementById('key-'+id),all=tasks.map((_,i)=>i).slice(0,Number(window.lab?.config.keys||16));
let i=0,queue=all,answers=[],first=null,after=false;
const money=rows.slice(1,6).map(r=>r[2]*r[3]);
const success=j=>answers[j]===tasks[j][2];
function draw(){
 const [start,,key,result]=tasks[i],n=i+1,sheet=el('sheet');
 const dest=['B6','C2:C6','A4:F4','D1:D7','E2','E2','E2:E6','E7','F2:F6','F3','D2:D6','E2','E2:E6','A10:A14','A1:F6','A1'][i];
 const [from,to=from]=(after?dest:start).split(':');
 const hit=(c,r)=>c>=from[0]&&c<=to[0]&&r>=+from.slice(1)&&r<=+to.slice(1);
 sheet.replaceChildren();
 for(const [j,th] of [...sheet.closest('table').tHead.rows[0].cells].entries()){
  th.style.background=j&&hit('ABCDEF'[j-1],1)?(after?'#c1ecdb':'#ffe0ac'):''
 }
 for(const r of [2,3,4,5,6,7,...(n===14?[10,11,12,13,14]:[])]){
  const tr=sheet.insertRow(),th=document.createElement('th');th.scope='row';th.textContent=r;tr.append(th);
  const vals=r<=7?rows[r-1].slice():Array(6).fill('');
  if(r<7){
   if(r===2||[8,13,14].includes(n)||n===7&&after)vals[4]=money[r-2];
   if(n===13&&after)vals[4]='=C'+r+'*D'+r;
   if(n===9&&after)vals[5]='New';
   if(n===10&&r===3){vals[5]=after?'New\nCall':'New'}
   if(n===11&&after)vals[3]='\u20B9'+vals[3]
  }
  if(n===8&&r===7&&after)vals[4]='2,730';
  if(r>=10&&after)vals[0]=money[r-10];
  vals.forEach((v,k)=>{const td=tr.insertCell();td.textContent=v??'';if(n===10)td.style.whiteSpace='pre-line';
   if(hit('ABCDEF'[k],r))td.className=after?'result':'selected'
  })
 }
 el('state').textContent=(after?key+' / '+result:'Start at '+start)+([11,14,15].includes(n)&&after?' / after confirmation':'');
 el('before').textContent=after?'Before':'After';
 if(!after&&n===6)el('state').textContent='Editing E2 / =C2*D3';
 if(!after&&n===9)el('state').textContent='F2:F6 / New typed, waiting for confirmation';
 if(!after&&n===12)el('state').textContent='Editing E2 / =C2*D2 / D2 selected';
 if(!after&&n===14)el('state').textContent='A10 / E2:E6 copied / rows 8 and 9 omitted';
}
function display(focus=false){
 const [where,prompt,key,result,why,other]=tasks[i],picked=answers[i];
 const left=queue.filter(j=>!answers[j]),score=queue.filter(success).length;
 el('pick').replaceChildren(...queue.map(j=>new Option('Q'+(j+1)+' / '+tasks[j][0]+(!answers[j]?'':success(j)?' (correct)':' (review)'),j)));
 el('pick').value=i;
 el('score').textContent=(first===null?'Score ':'Retry ')+score+'/'+queue.length+' | '+left.length+' left';
 el('prompt').textContent=prompt;el('choices').replaceChildren();
 const choices=other.split('|');choices.splice((i*3+Math.floor(i/3)+1)%4,0,key);
 for(const k of choices){
  const b=document.createElement('button');b.type='button';b.textContent=k;b.disabled=!!picked;
  if(picked)b.className=k===key?'yes':k===picked?'no':'';
  b.onclick=()=>{
   if(answers[i])return;
   answers[i]=k;
   if(queue.every(j=>answers[j]))window.lab?.score(queue.filter(success).length,queue.length,'Shortcut round',0,queue.filter(j=>!success(j)).map(j=>tasks[j][1]+' · '+tasks[j][2]));
   if(first===null&&queue.every(j=>answers[j]))el('lab').dispatchEvent(new Event('practice-finish'));
   display();el('next').focus({preventScroll:true})
  };
  el('choices').append(b)
 }
 const out=el('explain');out.replaceChildren();after=!!picked;draw();el('before').hidden=!picked;
 if(picked){
  const title=document.createElement('strong');title.textContent=(picked===key?'Correct. ':'You chose '+picked+'. Answer: ')+key+' / '+result;
  out.append(title,why)
 }
 if(!left.length){
  const end=document.createElement('strong');end.textContent=(first===null?'First score '+score+'/'+all.length+'. ':'First score '+first+'/'+all.length+'. Retry '+score+'/'+queue.length+'. ')+(score===queue.length?'All correct in this round.':'Try the missed questions again.');out.append(end)
 }
 el('next').textContent=!left.length?'Review answers':!picked&&left.length>1?'Skip':picked?'Next question':'Choose an answer';
 el('next').disabled=!picked&&left.length===1;
 if(!left.length)el('next').textContent='Review this answer';
 el('retry').hidden=!!left.length||score===queue.length;
 if(focus)el('prompt').focus()
}
el('before').onclick=()=>{after=!after;draw()};
el('next').onclick=()=>{
 const p=queue.indexOf(i),rest=queue.slice(p+1).concat(queue.slice(0,p+1));
 const j=rest.find(x=>!answers[x]);
 if(j===undefined){location.hash='worked-q'+(i+1);openAnswer();return}
 i=j;display(true)
};
el('pick').onchange=()=>{i=+el('pick').value;display()};
el('reset').onclick=()=>{if(answers.some(Boolean)&&!confirm('Clear your score and start again?'))return;i=0;first=null;queue=all;answers=[];display(true)};
el('retry').onclick=()=>{if(first===null)first=all.filter(success).length;queue=queue.filter(j=>!success(j));i=queue[0];answers=[];display(true)};
function openAnswer(){
 if(!/^#worked-q\d+$/.test(location.hash))return;
 const step=document.getElementById(location.hash.slice(1));
 if(step){step.open=true;step.scrollIntoView({block:'start'})}
}
window.addEventListener('hashchange',openAnswer);
el('lab').querySelectorAll('[data-task]').forEach(a=>a.onclick=()=>{
 const j=+a.dataset.task;if(!all.includes(j))return false;
 if(!queue.includes(j)){
  if(!confirm('Start a fresh practice round at this question? Your current score will be cleared.'))return false;
  first=null;queue=all;answers=[]
 }
 i=j;display()
});
const normal=s=>s.toLowerCase().replace(/\s/g,'').replace(/plus/g,'+').replace(/\+/g,'');
el('query').oninput=()=>{
 let count=0;const q=normal(el('query').value);
 for(const group of el('index').querySelectorAll('.key-group')){
  let visible=0;
  for(const row of group.querySelectorAll('.key-pair')){
   row.hidden=!normal(row.firstElementChild.textContent).includes(q)&&!normal(row.lastElementChild.textContent).includes(q);if(!row.hidden)visible++
  }
  group.hidden=!visible;count+=visible
 }
 el('count').textContent=count?count+' shortcuts shown':'No match. Try a shorter key or action.'
};
el('game').hidden=el('search').hidden=false;display();openAnswer();})();