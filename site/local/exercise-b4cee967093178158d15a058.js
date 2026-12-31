
(()=>{
const root=document.getElementById('lookup-demo'),get=id=>root.querySelector('#lk-'+id);
const rs=[...root.querySelectorAll('tbody tr')],data=rs.map(r=>[...r.cells].map(c=>c.textContent));
function update(){
 const k=get('code').value,c=get('return').value,dir=get('dir').value,last=dir==='-1';
 const hits=data.filter(r=>r[2]===k),hit=hits.at(last?-1:0),first=hits[0];
 rs.forEach((r,i)=>r.classList.toggle('match',data[i]===hit));
 const info=r=>r?r[c.charCodeAt(0)-64]+' (row '+r[0]+')':'Missing';
 const out=get('result');out.replaceChildren();
 function line(tag,text){let el=document.createElement(tag);el.textContent=text;out.append(el)}
 line('b','XLOOKUP returns '+info(hit));
 line('code','=XLOOKUP("'+k+'",B2:B6,'+c+'2:'+c+'6,"Missing",0,'+dir+')');
 if(c==='A')line('span','Product is left of the SKU. A direct VLOOKUP on B:D cannot reach column A.');
 else{
 line('b','VLOOKUP returns '+(first?info(first):'#N/A'));
 line('code','=VLOOKUP("'+k+'",B2:D6,'+(c==='C'?2:3)+',FALSE)');
 }
 line('div',hits.length===2?'Two matches. Last means latest only while revisions are in ascending order.':hit?'One matching row. Changing direction keeps the same result.':'No matching SKU. Do not record a zero price.')
}
root.querySelectorAll('select').forEach(e=>e.onchange=update);update();
const tasks=[
 ['What is the most recent K07 price in INR?',['35','42','77'],1,'Revision 4 replaces revision 1. These prices should not be added.'],
 ['What does exact VLOOKUP return for the K07 price?',['35','42','#N/A'],0,'The search stops at the first matching code in row 2.'],
 ['Which return range gives a product name from a SKU?',['B2:B6','D2:D6','A2:A6'],2,'Look in B and return from A on the same row.'],
 ['Which code has a recorded price of zero?',['K99','K09','K07'],1,'Row 6 has a numeric zero. K99 has no record.'],
 ['You sort newest to oldest. Which direction now gives the latest K07 revision?',['First match','Last match','Either'],0,'After sorting newest first, the first matching row holds the newest revision.']
];
let i=0,score=0,state=0;
function render(){get('lesson').replaceChildren();
 const [q,choices]=tasks[i];get('question').textContent=(i+1)+' / 5. '+q;
 get('options').replaceChildren();
 choices.forEach((c,j)=>{let l=document.createElement('label'),r=document.createElement('input');r.type='radio';r.name='revision-answer';r.value=j;l.append(r,c);get('options').append(l)});
 get('submit').textContent='Check answer';get('note').textContent='';state=0
}
get('submit').onclick=()=>{
 if(state){if(++i===5){i=0;score=0}render();return}
 const a=get('options').querySelector(':checked');if(!a){get('note').textContent='Select an answer first.';return}
 const ok=+a.value===tasks[i][2];if(ok)score++;state=1;
 get('options').querySelectorAll('input').forEach(e=>e.disabled=true);
 get('note').textContent=(ok?'Correct. ':'Answer: '+tasks[i][1][tasks[i][2]]+'. ')+tasks[i][3]+' Score '+score+' / '+(i+1);
 const card=document.getElementById('worked-q'+(i+1));
 get('lesson').replaceChildren(card.querySelector('.wg-step').cloneNode(true));
 get('submit').textContent=i===4?'Try again':'Next question';
 if(i===4)root.dispatchEvent(new Event('practice-finish'))
};render()
})();
