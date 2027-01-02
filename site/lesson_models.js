'use strict';
(()=>{
 const section=document.querySelector('#model');
 if(!section)return;
 const inputs=[...section.querySelectorAll('input')], output=section.querySelector('output');
 const fmt=n=>n.toLocaleString('en-IN');
 const pct=(ok,total)=>(ok*100/total).toFixed(2)+'%';
 const day=86400000;
 const gst=section.dataset.example==='gst-formula-in-excel';
 const discount=section.dataset.example==='discount-formula-in-excel';
 if(gst||discount){
   for(const rate of inputs.slice(1))rate.max='100';
   for(const i of inputs){i.step='0.01';i.inputMode='decimal'}
 }
 function splitGST(){
   if(inputs.some(i=>!i.value||!i.validity.valid))
     return 'Check the source. Use ₹0 to ₹99,99,999 and a rate from 0 to 100. Use up to two decimal places.';
   const [paise,bps]=inputs.map(i=>Math.round(i.valueAsNumber*100));
   const base=Math.round(paise*10000/(10000+bps));
   const tax=Math.round(paise*bps/10000);
   const money=n=>'₹'+(n/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
   return 'If GST is included: base '+money(base)+' + GST '+money(paise-base)+
     '. If GST is extra: GST '+money(tax)+' · total '+money(paise+tax)+'.';
 }
 function priceAfterCoupons(){
   if(inputs.some(i=>!i.value||!i.validity.valid)||inputs[0].valueAsNumber<=0)
     return 'Enter a positive price up to ₹99,99,999 and rates from 0 to 100. Use up to two decimal places.';
   const [price,first,second]=inputs.map(i=>Math.round(i.valueAsNumber*100));
   const intermediate=Math.round(price*(10000-first)/10000);
   const final=Math.round(intermediate*(10000-second)/10000);
   // Only the once-rounded comparison can exceed the safe integer range.
   const once=Number((BigInt(price)*BigInt(10000-first)*BigInt(10000-second)+50000000n)/100000000n);
   const money=n=>'₹'+(n/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
   // Preserve the original three-field lesson if served from a previous HTML cache.
   let comparison='';
   if(inputs.length===4){
     const flatRate=Math.round(inputs[3].valueAsNumber*100);
     const flat=Math.round(price*(10000-flatRate)/10000);
     const gap=Math.abs(final-flat);
     const verdict=gap===0?'Both offers cost the same.':
       (flat<final?'Single discount wins by ':'Two coupons win by ')+money(gap)+'.';
     comparison='Single price '+money(flat)+' · '+verdict+' ';
   }
   return comparison+'After first '+money(intermediate)+' · Final '+money(final)+' · Saved '+money(price-final)+
     ' ('+((price-final)*100/price).toFixed(2)+'%). Rounded only at the end: '+money(once)+'.';
 }
 function calculate(){
   if(discount)return priceAfterCoupons();
   if(gst)return splitGST();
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
