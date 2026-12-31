document.querySelectorAll('.work-check').forEach(box => {
 const fields = [...box.querySelectorAll('input')];
 const out = box.querySelector('output');
 const num = n => n.toLocaleString('en-IN',{maximumFractionDigits:2});
 const pin = box.querySelector('[data-pin]');
 const comparison = box.querySelector('.pay-breakdown');
 let pinned = null;
 function offer(){
   fields[2].setCustomValidity('');
   if(fields.some(el=>!el.validity.valid)) return null;
   // Integer paise and hundredths of an hour keep the weekly comparison exact.
   const [pay,shift,extra,cost] = fields.map(el=>Math.round(el.valueAsNumber*100));
   if(shift+extra>16800){
     fields[2].setCustomValidity('Keep shift hours plus extra hours within 168 hours a week.');
     return null;
   }
   return {net:pay-cost, time:shift+extra, cost};
 }
 function compare(){
   const current = offer();
   const rupees = paise => (paise<0?'−₹':'₹')+num(Math.abs(paise)/100);
   const rate = x => x.net/x.time;
   pin.disabled = !pinned && !current;
   pin.textContent = pinned?'Unpin A':'Pin offer A';
   comparison.hidden = !pinned;
   if(pinned){
     [pinned,current].forEach((x,column)=>{
       const values = x ? [rupees(x.net),num(x.time/100),rupees(rate(x)*100)] : ['—','—','—'];
       values.forEach((value,row)=>comparison.tBodies[0].rows[row].cells[column+1].textContent=value);
     });
   }
   if(!current){
     const invalid = fields.find(el=>!el.validity.valid);
     if(invalid.validity.customError) return invalid.validationMessage;
     return invalid.labels[0].textContent.trim()+': enter '+num(+invalid.min)+' to '+num(+invalid.max)+' with up to two decimal places.';
   }
   const loss = current.net<0?'Costs exceed pay. ':'';
   if(!pinned) return loss+rupees(current.net)+' after costs over '+num(current.time/100)+(current.time===100?' hour':' hours')+'. Effective rate: '+rupees(rate(current)*100)+' per hour. Pin these figures to compare another offer.';
   if(current.net===pinned.net && current.time===pinned.time && current.cost===pinned.cost)
     return 'Offer A is pinned. Edit the figures above or choose another example for B.';
   const diff = current.net-pinned.net;
   const time = current.time-pinned.time;
   const takeHome = diff ? rupees(Math.abs(diff))+(diff>0?' more':' less') : 'the same amount';
   const duration = time ? num(Math.abs(time)/100)+(Math.abs(time)===100?' hour':' hours')+(time>0?' longer':' less') : 'the same time';
   const target = Math.max(0, current.cost+Math.ceil(pinned.net*current.time/pinned.time));
   return loss+'B leaves you '+takeHome+' per week and takes '+duration+'. To match or beat A’s hourly rate, B needs at least '+rupees(target)+' a week before costs.';
 }
 function result(){
   if(pin) return compare();
   if(box.dataset.work==='2' && fields[0].validity.rangeOverflow) return 'A week has 168 hours. Check your available hours.';
   if(fields.some(el=>!el.validity.valid)) return 'Check the highlighted values. Enter a valid amount or count.';
   const [a,b,c,d]=fields.map(el=>el.valueAsNumber);
   switch(box.dataset.work){
    case '1': return 'Rs '+num(a/b)+' per item. Keep Rs '+num(a)+' as the pack price.';
    case '2': {
      const available=a*60, required=b*(60+c)+d;
      // Ignore floating-point noise at exact boundaries, not genuine fractions of a minute.
      const left=Math.abs(available-required)<=Number.EPSILON*2*Math.max(available,required) ? 0 : available-required;
      const value=num(Math.abs(left));
      const duration=left!==0 && value==='0' ? 'less than 0.01 minute' : value+(value==='1'?' minute':' minutes');
      return left<0?'Over budget by '+duration+'. Reduce bookings or change the schedule.':duration+' left for applications and other work.';
    }
    case '3': {
      const done=fields.filter(el=>el.checked).length;
      return done+' of 5 checks complete. '+(done===5?'Device checks complete. Verify the employer separately.':'Resolve the unchecked steps before accepting.');
    }
   }
 }
 const examples = [...box.querySelectorAll('[data-example]')];
 function update(){
   out.textContent=result();
   for (const example of examples) {
     example.setAttribute('aria-pressed', String(fields.map(el=>el.valueAsNumber).join(',')===example.dataset.example));
   }
 }
 function loadExample(example){
   example.dataset.example.split(',').forEach((value,i)=>fields[i].value=value);
   update();
 }
 box.addEventListener('input',update);
 if(pin){
   box.querySelector('.pay-actions').hidden=false;
   pin.addEventListener('click',()=>{pinned=pinned?null:offer();update()});
 }
 box.querySelector('[data-reset]').onclick=()=>{pinned=null;fields.forEach(el=>{el.value=el.defaultValue;el.checked=false});update()};
 update();
 box.hidden=false;
 window.addEventListener('pageshow',update);
 if (examples.length) {
   box.querySelector('.shift-presets').hidden=false;
   examples.forEach(example=>example.addEventListener('click',e=>{
     loadExample(example);
     if(e.isTrusted && !box.querySelector(':invalid')) box.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
   }));
   function openExample(){
     const target=examples.find(example=>'#'+example.id===location.hash);
     if (target) loadExample(target);
   }
   openExample();
   window.addEventListener('hashchange',openExample);
 }
});
