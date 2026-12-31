
((box)=>{
 const $=q=>box.querySelector(q),inputs=[...box.querySelectorAll('input')],area=$('textarea'),status=$('span');
 const jobs=[
 ['Please clean 1,000 customer rows. Keep customer IDs intact and separate disputed records.','clean up to 1,000 rows in one CSV and return a clean file plus a conflict list','Should I treat matching IDs with different email addresses as unresolved?','compare the input count with retained, flagged and removed rows','checking addresses against external sources','ID,Name,Email\n001,Asha,asha@example.com\n001, Asha ,ASHA@example.com\n002,Ravi,ravi@example.com\n003,Sam,sam@example.com\n003,Sam,sam2@example.com',[400,2,.5,.5,10,2]],
 ['Summarise 3,000 sales lines by city. My team needs a workbook it can refresh.','build a city PivotTable for one export of up to 3,000 rows and include refresh instructions','Should only Paid rows count towards sales?','reconcile the report with the eligible source rows','automating imports from another system','City,Status,Amount\nPune,Paid,600\nDelhi,Paid,500\nPune,Pending,300\nPune,Paid,300',[500,3,1,.5,10,3]],
 ['Compare our physical counts against 500 stock records. Highlight both shortages and surpluses.','compare up to 500 SKUs in one workbook and return an exception report','Should blank counts stay pending until the next stocktake?','check shortages and surpluses separately and list missing counts','updating the live inventory system','SKU,System,Counted\nK01,12,10\nK02,9,11\nK03,4,',[450,2.5,.75,.75,0,2]]
 ];
 const job=()=>jobs[$('#xjob').selectedIndex];
 function update(){
  status.textContent='';
  const bad=inputs.find(i=>!i.validity.valid);
  $('button').disabled=!!bad;
  if(bad){$('output').textContent=bad.parentElement.textContent+' — '+bad.validationMessage;area.value='';return}
  const [rate,work,check,rev,fee,days]=inputs.map(i=>i.valueAsNumber);
  const hours=Math.round((work+check+rev)*100),bp=Math.round(fee*100);
  const quote=Math.ceil(rate*hours*100/(10000-bp)),cost=Math.round(quote*bp/100);
  const money=n=>'INR '+n.toLocaleString('en-IN',{maximumFractionDigits:2});
  $('output').textContent='Fixed quote · '+money(quote)+'\n'+hours/100+' hours · Estimated fee '+money(cost/100)+' · After fee '+money(quote-cost/100);
  const [,scope,ask,test,extra]=job(),period=days+' business day'+(days===1?'':'s');
  const terms='My fixed quote is '+money(quote)+' for delivery within '+period+' of receiving the agreed file and instructions. '+(rev?'This includes one revision of up to '+rev+' hours.':'No revisions are included.');
  area.value='Hi [Name],\n\n'+[
   'I can '+scope+'. '+ask+' I will '+test+' before delivery. '+terms+' Could you share a small anonymised sample?',
   'Thank you for confirming. I will '+scope+'. '+terms+' The scope excludes '+extra+'. Please confirm the source version before I start.',
   'Thanks for the update. The original agreement was to '+scope+'. The new request for '+extra+' is outside that scope. May I send a separate estimate and revised timeline before proceeding?',
   'I have attached [file names]. The agreed task was to '+scope+'. My final check was to '+test+'. Result: [verified figures]. Please review [open items] and confirm whether the files meet the agreed checks.'
  ][$('#xmode').selectedIndex]+'\n\nBest,\n[Your name]';
 }
 function loadJob(){
  const j=job();$('#xbrief').textContent='Client · “'+j[0]+'”';
  $('#xfile').download='practice-'+($('#xjob').selectedIndex+1)+'.csv';
  $('#xfile').href='data:text/csv;charset=utf-8,'+encodeURIComponent(j[5]);
  inputs.forEach((i,n)=>i.value=j[6][n]);update();
 }
 $('#xjob').onchange=loadJob;$('#xmode').onchange=update;inputs.forEach(i=>i.oninput=update);
 $('button').onclick=async()=>{try{await navigator.clipboard.writeText(area.value);status.textContent='Copied.'}catch{area.focus();area.select();status.textContent='Text selected. Use Copy on your device.'}};
 loadJob();
})(document.currentScript.previousElementSibling);
