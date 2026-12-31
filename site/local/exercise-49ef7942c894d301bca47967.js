
(()=>{
const el=id=>document.getElementById('sl-'+id),data=[["2026-03-31 23:59","Pune","Paid",400],["2026-04-01 00:00","Pune","Paid",1200],["2026-04-03 11:30","Delhi","Paid",950],["2026-04-05 09:15","Pune","Pending",700],["2026-04-09 13:00","Pune","Paid",800],["2026-04-15 10:00","Delhi","Refund",-150],["2026-04-16 14:00","Pune","Refund",-200],["2026-04-20 16:45","Delhi","Pending",500],["2026-04-25 15:00","Delhi","Paid",1050],["2026-04-30 00:00","Pune","Paid",300],["2026-04-30 18:30","Pune","Paid",600],["2026-05-01 00:00","Pune","Paid",900]],trs=[...document.querySelectorAll('#sales-lab tbody tr')];
function update(){
 const city=el('city').value,status=el('status').value,m=+el('period').value;
 const filters=[],amt='D2:D13';
 if(city!=='All')filters.push(['B2:B13','"'+city+'"']);
 if(status!=='All')filters.push(['C2:C13','"'+(status==='Net'?'<>Pending':status)+'"']);
 if(m)filters.push(['A2:A13','">="&DATE(2026,'+m+',1)'],['A2:A13','"<"&DATE(2026,'+(m+1)+',1)']);
 let sum=0,n=0,plus=0;
 data.forEach(([t,c,s,v],i)=>{
 const ok=(city==='All'||c===city)&&(status==='All'||(status==='Net'?s!=='Pending':s===status))&&(!m||+t.slice(5,7)===m);
 trs[i].classList.toggle('sl-yes',ok);
 if(ok){n++;sum+=v;if(v>0)plus+=v}
 });
 const fn=filters.length>1?'SUMIFS':filters.length?'SUMIF':'SUM';
 el('f').textContent='='+fn+'('+(filters.length===1?[...filters[0],amt]:[amt,...filters.flat()]).join(',')+')';
 el('total').textContent='INR '+sum.toLocaleString('en-IN');el('count').textContent=n+' of 12 rows';
 el('math').textContent=plus+' - '+(plus-sum)+' = '+sum;
 el('msg').textContent=!n?'No matching entries. A zero total here means the filter found no rows.':status==='All'?'Includes pending orders and signed refunds. This is a ledger total, not cash collected.':status==='Net'?'Net receipts include paid amounts and negative refunds. Pending orders are excluded.':'Only '+status.toLowerCase()+' entries are included.';
 el('copy').textContent='Copy formula'
}
for(const id of ['city','status','period'])el(id).onchange=update;
for(const [id,s,m] of [['one','All',0],['two','Paid',0],['three','Net',4]])el(id).onclick=()=>{el('city').value='Pune';el('status').value=s;el('period').value=m;update()};
el('copy').onclick=async()=>{try{await navigator.clipboard.writeText(el('f').textContent);el('copy').textContent='Copied'}catch{window.getSelection().selectAllChildren(el('f'));el('copy').textContent='Select and copy'}};
const qs=[
['Pune paid receipts in April',2900,'Rows 3, 6, 11 and 12 qualify.'],
['Pune net receipts in April',2700,'Deduct the refund of 200 once.'],
['Delhi net receipts in April',1850,'950 + 1,050 - 150.'],
['Both cities, pending orders in April',1200,'700 from Pune and 500 from Delhi.'],
['Both cities, April net receipts',4550,'2,700 + 1,850.'],
['Pune paid amount missed by ending at 30 April 00:00 inclusive',600,'Row 12 arrived at 18:30.']];
let i=0,score=0,graded=false;

// Build both the quiz explanations and the jump links from the published article.
const worked=new Map(),quizGuide=el('lesson');
function showLesson(index){
 const lesson=worked.get('online-'+index);
 quizGuide.replaceChildren();
 if(!lesson){quizGuide.hidden=true;return}
 const back=document.createElement('a');back.href='#'+lesson.heading.id;back.textContent='Read this solution in the guide';
 quizGuide.append(...lesson.content.map(p=>p.cloneNode(true)),back);
 quizGuide.hidden=false
}
function indexGuide(){
 const article=el('quiz').closest('.jobe-text');
 if(!article)return;
 const nav=el('guide-links');
 for(const heading of article.querySelectorAll('h2')){
  const match=heading.textContent.match(/^(Online|Workbook) (\d+) \| /);
  if(!match)continue;
  const content=[];
  for(let p=heading.nextElementSibling;p&&p.tagName==='P'&&content.length<5;p=p.nextElementSibling)content.push(p);
  if(content.length!==5||!content[1].textContent.trim().startsWith('='))continue;
  const formula=content[1],code=document.createElement('code'),btn=document.createElement('button');
  code.textContent=formula.textContent.trim();btn.type='button';btn.className='sl-copy-example';btn.textContent='Copy formula';
  formula.className='sl-formula';formula.replaceChildren(code,btn);
  heading.classList.add('sl-heading');content[0].classList.add('sl-answer');
  const online=match[1]==='Online',num=Number(match[2]);
  if(online)worked.set('online-'+num,{heading,content});
  const book=online?({1:3,2:4,3:5,5:6})[num]:num;
  for(const [target,label] of [[online?'online':null,'Q'+num],[book?'book':null,'C'+(book+4)]]){
   if(!target)continue;
   const link=document.createElement('a');link.href='#'+heading.id;link.textContent=label;link.title=heading.textContent;el(target+'-links').append(link)
  }
  const returnLink=document.createElement('a');returnLink.href='#sl-quiz';returnLink.textContent='Back to the quiz';returnLink.className='sl-back';
  content[4].after(returnLink)
 }
 nav.hidden=!worked.size;
 if(graded)showLesson(i+1);
 article.addEventListener('click',async event=>{
  const btn=event.target.closest('.sl-copy-example');if(!btn)return;
  const code=btn.previousElementSibling;
  try{await navigator.clipboard.writeText(code.textContent);btn.textContent='Copied'}
  catch{window.getSelection().selectAllChildren(code);btn.textContent='Selected - copy now'}
  setTimeout(()=>{btn.textContent='Copy formula'},2200)
 })
}
document.addEventListener('DOMContentLoaded',indexGuide,{once:true});

function task(){quizGuide.hidden=true;quizGuide.replaceChildren();el('q').textContent=(i+1)+' / 6. '+qs[i][0];el('a').disabled=false;el('a').value='';el('info').textContent='';el('play').textContent='Check answer';graded=false}
el('quiz').onsubmit=e=>{
 e.preventDefault();
 if(graded){i++;if(i===qs.length){i=0;score=0}task();el('a').focus();return}
 const ok=el('a').valueAsNumber===qs[i][1];if(ok)score++;
 graded=true;el('a').disabled=true;
 el('info').textContent=(ok?'Correct. ':'Answer: '+qs[i][1]+'. ')+qs[i][2]+' Score '+score+' / '+(i+1);
 showLesson(i+1);
 el('play').textContent=i===5?'Try again':'Next question';
 if(i===5)document.getElementById('sales-lab').dispatchEvent(new Event('practice-finish'))
};task();update()
})();
