
((form)=>{
 const out=form.querySelector('output');
 function show(){
  if(!form.checkValidity()){out.textContent='Enter valid times and non-negative amounts in every field.';return}
  let [free,limit,start,end,before,after,pay,cost]=Array.from(form.querySelectorAll('input'),x=>x.type==='time'?x.valueAsNumber/60000:x.valueAsNumber);
  if(free===limit||start===end){out.textContent='Use different start and end times for each window.';return}
  if(limit<free){limit+=1440;if(start<free&&start<=limit-1440)start+=1440}
  while(end<start)end+=1440;
  const first=start-before,last=end+after,minutes=last-first,net=pay-cost;
  const clock=n=>new Date(((n%1440)+1440)%1440*60000).toISOString().slice(11,16)+(n<0?' (previous day)':n>=2880?' (two days later)':n>=1440?' (next day)':'');
  const issues=[];
  if(first<free)issues.push('Start conflict: '+(free-first)+' min too early.');
  if(last>limit)issues.push('Finish conflict: '+(last-limit)+' min too late.');
  out.textContent=[issues.join(' ')||'Fits your available hours.',clock(first)+' to '+clock(last)+' IST, '+minutes+' minutes including extra time.','Rs '+net.toFixed(2)+' after costs, or Rs '+(net*60/minutes).toFixed(2)+' per committed hour.'].join('\n');
 }
 form.onsubmit=e=>{e.preventDefault();show()};
 form.oninput=show;form.onreset=()=>setTimeout(show,0);show();
})(document.currentScript.previousElementSibling);
