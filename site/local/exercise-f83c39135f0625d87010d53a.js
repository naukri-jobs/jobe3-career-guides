
((form)=>{
 const out=form.querySelector('output');
 form.onreset=form.onchange=()=>out.textContent='';
 form.onsubmit=event=>{
  event.preventDefault();
  const [task,time,device]=Array.from(form.querySelectorAll(':checked'),el=>Number(el.value));
  const [role,sample]=[
   ['Excel data entry fresher','Flag missing counts in the stock sheet below.'],
   ['catalogue executive Excel','Mark which SKUs can go live and explain each hold.'],
   ['junior MIS executive','Count stock exceptions and summarise the next actions.'],
   ['accounts reconciliation assistant','Match invented invoice IDs to receipts and list unpaid balances.']
  ][task];
  out.textContent=[
   'Search for “'+role+' '+['remote India','part time evening remote India','flexible hours remote India'][time]+'”.',
   'Work sample — '+sample,
   ['Ask when the first daily report is due in IST.','Ask for the latest source arrival time and evening cut-off.','Ask whether work is assessed by deadline or requires fixed attendance.'][time],
   ['Confirm which Excel version the team uses.','Check whether desktop macros or add-ins are required.','Check laptop provision before accepting a spreadsheet test.'][device]
  ].join('\n\n')
 };
})(document.currentScript.previousElementSibling);
