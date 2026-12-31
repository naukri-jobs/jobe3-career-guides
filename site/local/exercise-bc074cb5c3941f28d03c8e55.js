
((form)=>{
 const out=form.querySelector('output'), sets=[...form.querySelectorAll('fieldset')];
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
 explain('See all four decisions and formulas',[
  ['1. Check D14 in E2:E6','=COUNTIF($A$2:A2,A2)','Open the five-row CSV. Fill E2 down through E6. The range starts at A2 and grows by one row at a time. E6 returns 2. Confirm that both D14 records agree before excluding the repeat.'],
  ['2. Delhi collected INR 750','=SUMIFS(D2:D6,B2:B6,"Delhi",C2:C6,"Paid",E2:E6,1)','Sum Amount with three conditions. D11 contributes 500 and the first D14 contributes 250. D12 is pending.'],
  ['3. Three distinct paid sales','=COUNTIFS(C2:C6,"Paid",E2:E6,1)','Drop the desk condition and count the first paid occurrence of D11, D13 and D14. The second D14 would otherwise inflate the count.'],
  ['4. New total INR 1,850','=SUMIFS(D2:D6,C2:C6,"Paid",E2:E6,1)','Calculate the initial total of 1,550. Change C3 from Pending to Paid. D12 adds 300 exactly once. Undo that edit before repeating Q2 and Q3.']
 ]);
 form.onchange=form.onreset=()=>{clearSuggestion();method.open=false;out.textContent='Choose one action per case.';sets.forEach(s=>s.querySelector('small').textContent='')};
 form.onsubmit=event=>{
  event.preventDefault();
  method.open=true;let points=0;const missed=[];
  for(const s of sets){
   const correct=s.querySelector(':checked').value===s.dataset.answer;
   if(correct)points++;else missed.push(sets.indexOf(s));
   s.querySelector('small').textContent=(correct?'Correct. ':'Review. ')+s.dataset.why;
  }
  recommend(missed,[
   ['Compare a full ID count with a running count. Only the repeated occurrence should be excluded.','countif-formula-in-excel/#count-lab','Practise COUNTIF on repeated records'],
   ['Check the desk, payment status and decision column before adding the amounts.','sumif-vs-sumifs/#sales-lab','Rebuild the total with SUMIFS'],
   ['Count first occurrences with Paid status across both desks. Leave the amounts out.','countif-formula-in-excel/#count-lab','Count records with several conditions'],
   ['Keep the duplicate rule fixed. Change only the pending row and check the difference.','sumif-vs-sumifs/#sales-lab','Test how a status change affects a total']
  ]);
  out.textContent=points+' / '+sets.length+(points===sets.length?' correct. All decisions match the practice rules.':' correct. Read the feedback above and try again.');
 };
})(document.currentScript.previousElementSibling);
