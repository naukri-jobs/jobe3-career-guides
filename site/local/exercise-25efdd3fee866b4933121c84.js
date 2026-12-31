
((root)=>{
 const [skill,shift]=root.querySelectorAll('select');
 const roles=[
 ['accounts payable assistant','invoice-processing-interview-questions','Match an invoice to a purchase order','Check one billed quantity against the delivery note.'],
 ['accounts receivable assistant','remote-accounts-receivable-jobs','Practise allocating receipts','Show how you would record an unidentified payment.'],
 ['bookkeeper','remote-bookkeeping-jobs','Try a bank reconciliation','List a bank fee and a deposit still in transit separately.'],
 ['Tally operator','tally-practical-questions-with-answers','Try the Tally voucher exercise','Prepare one purchase entry and record who approves it.']
 ];
 function show(){
  const [job,path,label,tip]=roles[skill.selectedIndex],i=shift.selectedIndex;
  root.querySelector('strong').textContent='Search for “'+['part time evening ','junior ','freelance '][i]+job+' India”.';
  root.querySelector('p').textContent=tip+' '+['Ask whether exceptions can wait until the next working morning.','Ask who signs off corrections before the daily close.','Agree on the number of records and how many corrections are included.'][i];
  const link=root.querySelector('a');link.href='/jobe3-career-guides/accounting-jobs/'+path+'/';link.textContent=label;
 }
 shift.onchange=skill.onchange=show;show();
})(document.currentScript.previousElementSibling);
