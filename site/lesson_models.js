'use strict';
(()=>{
 const section=document.querySelector('#model');
 if(!section)return;
 const inputs=[...section.querySelectorAll('input')], output=section.querySelector('output');
 const fmt=n=>n.toLocaleString('en-IN');
 const pct=(ok,total)=>(ok*100/total).toFixed(2)+'%';
 const day=86400000;
 function calculate(){
   if(inputs.some(i=>!i.value||!i.validity.valid||!Number.isSafeInteger(i.valueAsNumber)))
     return 'Check the source. Fill each date or enter a whole number from 0 to 9,999,999.';
   const [a,b,c,d,e]=inputs.map(i=>i.valueAsNumber);
   switch(section.dataset.example){
     case 'credit-note-reconciliation-excel':{
       if(!a)return 'Enter the original invoice amount before applying credits.';
       const credits=b+c, paid=d+e, remaining=a-credits-paid;
       const note=credits>a?'Credits exceed invoice. Check the reference.':
         remaining<0?'Review overpayment':remaining?'Outstanding':'Settled';
       return 'Credits INR '+fmt(credits)+' · Paid INR '+fmt(paid)+' · Balance INR '+fmt(remaining)+' · '+note;
     }
     case 'excel-invoice-ageing-report':{
       if(!c)return 'Closed · no open balance';
       const overdue=Math.max(0,(b-a)/day);
       return overdue+' days overdue · '+(overdue===0?'Current':overdue<=30?'1–30 days':'31+ days');
     }
     case 'sumifs-partial-payments-excel':{
       const balance=a-b-c-d;
       return 'Balance INR '+fmt(balance)+' · '+(balance<0?'Check credit':balance?'Outstanding':'Settled');
     }
     case 'three-way-match-excel':
       return 'Difference INR '+fmt(c*e-Math.min(a,b)*d)+' · '+(c>Math.min(a,b)?'Qty review':'Within limit')+
         ' · Rate gap INR '+fmt(e-d);
     case 'supplier-statement-reconciliation-excel':
       return 'Adjusted statement INR '+fmt(a-d)+' · Adjusted ledger INR '+fmt(b-c)+' · Gap INR '+fmt(a-d-b+c);
     case 'weekly-cash-requirement-excel':{
       const bills=[...document.querySelectorAll('.sample tbody tr')].map(r=>[...r.cells].map(t=>t.textContent));
       const keep=bills.filter(([,,due,state])=>{
         const at=Date.parse(due.replace(' ','T')+':00Z');
         return state==='Open'&&at>=a&&at<a+7*day;
       });
       return 'Open INR '+fmt(keep.reduce((total,row)=>total+Number(row[4]),0))+' · '+(keep.map(r=>r[1]).join(', ')||'No open items');
     }
     case 'dispatch-unit-conversion-check':
       return b?fmt(a*b+c)+' pieces in total':'Check the packing label. A pack size must be positive.';
     case 'data-entry-accuracy-percentage':
       if(!a||!b)return 'Not measured. Supply both the record count and the fields per record.';
       if(d>a||d>c||c>d*b)return 'Check the counts. Each affected record needs at least one wrong field and at most '+b+'.';
       return 'Field accuracy '+pct(a*b-c,a*b)+' · Record accuracy '+pct(a-d,a);
   }
 }
 function update(){output.textContent=calculate()}
 section.oninput=update;
 section.querySelector('button').onclick=()=>{inputs.forEach(i=>i.value=i.defaultValue);update()};
 update();section.hidden=false;document.querySelector('#calc-link').hidden=false;
})();
