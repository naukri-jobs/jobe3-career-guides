
((root)=>{
 const fields=root.querySelectorAll('select');
 const roles=[
 ['accounts payable assistant','invoice-processing-interview-questions','Compare an invoice with a delivery note.','supplier calls'],
 ['cash application associate','remote-accounts-receivable-jobs','Show a partial receipt and the balance due.','customer follow-ups'],
 ['bookkeeper','remote-bookkeeping-jobs','List bank items that have yet to clear.','month-end reviews'],
 ['MIS executive','mis-excel-interview-questions','Explain a sales total after removing a duplicate.','daily reporting deadlines']
 ];
 function show(){
  const [i,j,k]=[...fields].map(s=>s.selectedIndex),[name,path,sample,contact]=roles[i];
  root.querySelector('output').textContent='Search for “'+(k?'junior ':'fresher ')+name+[' remote India',' part time evening India',' flexible hours India'][j]+'”\n\n'+(k?'Describe a supervised task without sharing client files. ':'Label your example as coursework. ')+sample+'\n\nAsk about '+contact+'. '+['When is the daily cutoff in IST?','Can exceptions wait until the next morning?','Are there mandatory meetings at fixed times?'][j];
  const a=root.querySelector('a');a.href=(i===3?'/jobe3-career-guides/online-jobs/':'/jobe3-career-guides/accounting-jobs/')+path+'/';a.textContent='Practise for a '+name+' role →';
 }
 fields.forEach(s=>s.onchange=show);show();
})(document.currentScript.previousElementSibling);
