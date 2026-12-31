
(root=>{
 const mode=root.querySelector('select'), box=root.querySelector('textarea'), result=root.querySelector('[role=status]');
 const [check,retry]=root.querySelectorAll('button');
 const examples=[
 'Your order BL-07 is ready. Please collect it from Gate 2 by 6:30 pm today.',
 'Blue cotton pouch, 18 cm x 12 cm. Pack of 2 for Rs 249.50. Zip closure.',
 'Order MP-08: 4 pens at Rs 15 each. Total Rs 60. Pickup at 5:30 pm.'
 ];
 let start=null,first=null,target,draft,pasted;
 function reset(){
   start=first=null;pasted=false;
   target=examples[mode.selectedIndex];
   draft=mode.selectedIndex===2?'Order MP-08: 3 pens at Rs 15 each. Total Rs 45. Pickup at 5:00 pm.':'';
   root.querySelector('#phone-target').textContent=target;
   box.value=draft;result.textContent=draft?'Correct the quantity, total and pickup time.':'Start typing when ready.';
 }
 function distance(a,b){
   let row=Array.from({length:b.length+1},(_,i)=>i);
   a.forEach((c,i)=>{
     const next=[i+1];
     b.forEach((v,j)=>next.push(Math.min(row[j+1]+1,next[j]+1,row[j]+Number(c!==v))));
     row=next;
   });
   return row[b.length];
 }
 mode.onchange=reset;
 retry.onclick=()=>{reset();box.focus()};
 box.onpaste=box.ondrop=()=>{pasted=true};
 box.oninput=()=>{if(start===null)start=performance.now();result.textContent='Check when ready.'};
 check.onclick=()=>{
   if(start===null||!box.value){result.textContent='Enter or edit the text first.';box.focus();return}
   const elapsed=(performance.now()-start)/1000;
   const a=Array.from(box.value),b=Array.from(target),n=distance(a,b);
   if(first===null){
     first='First check: '+elapsed.toFixed(1)+' s';
     if(!draft)first+=pasted||elapsed<1?' (speed unavailable)':', '+(12*a.length/elapsed).toFixed(1)+' WPM';
   }
   const score=n?Math.min(99.9,100*(1-n/Math.max(a.length,b.length))).toFixed(1):'100';
   let message=first+'. Current accuracy: '+score+'%. ';
   if(n){
     let i=0;while(a[i]===b[i])i++;
     const name=c=>c===undefined?'end of text':c===' '?'space':c==='\n'?'line break':'“'+c+'”';
     message+=n+' character edit'+(n===1?'':'s')+' remaining. First difference at position '+(i+1)+': expected '+name(b[i])+', found '+name(a[i])+'.';
   }else message+='Exact match.';
   result.textContent=message;
 };
 reset();
})(document.currentScript.previousElementSibling);
