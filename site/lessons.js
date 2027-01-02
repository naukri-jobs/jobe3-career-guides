'use strict';
(()=>{
 const el=id=>document.getElementById(id);
 const fields=[...document.querySelectorAll('[data-key]')], mode=el('practice').dataset.mode;
 const send=action=>window.sendSiteEvent?.({event:'practice',action});
 let start=null, stop=null, pasted=false;
 // Edit distance counts a missing character once instead of shifting the whole line.
 function distance(x,y){
   const a=Array.from(x),b=Array.from(y);
   let row=Array.from({length:b.length+1},(_,i)=>i);
   for(let i=1;i<=a.length;i++){
     const next=[i];
     for(let j=1;j<=b.length;j++)
       next.push(Math.min(row[j]+1,next[j-1]+1,row[j-1]+Number(a[i-1]!==b[j-1])));
     row=next;
   }
   return row[b.length];
 }
 function accuracy(){
   let edits=0,length=0;
   for(const f of fields){
     edits+=distance(f.value,f.dataset.key);
     length+=Math.max(Array.from(f.value).length,Array.from(f.dataset.key).length);
   }
   return ' '+(100*(1-edits/length)).toFixed(1)+'% character accuracy · '+edits+(edits===1?' edit.':' edits.');
 }
 const swap=el('swap');
 if(swap){
   const alternate=JSON.parse(swap.dataset.round);
   const original=fields.map(f=>f.dataset.key);
   const labels=fields.map(f=>f.previousElementSibling.firstChild.textContent);
   let second=false;
   swap.onclick=()=>{
     second=!second;
     fields.forEach((f,i)=>{
       f.dataset.key=second?alternate[i]:original[i];
       f.previousElementSibling.querySelector('.prompt').textContent=f.dataset.key;
       f.previousElementSibling.firstChild.textContent=second?'Line '+(i+1):labels[i];
     });
     el('again').click();
     swap.textContent=second?'Return to the original lines':'Try three fresh lines';
     el('instruction').textContent=second?'Copy these new lines exactly. The answer key below explains the original set.':el('instruction').dataset.original;
   };
   el('instruction').dataset.original=el('instruction').textContent;
 }
 for(const block of document.querySelectorAll('#method code')){
   const copy=document.createElement('button');
   copy.type='button';copy.className='copy';copy.textContent='Copy formula';
   copy.onclick=async()=>{
     try{await navigator.clipboard.writeText(block.textContent);copy.textContent='Copied'}
     catch{
       const range=document.createRange();range.selectNodeContents(block);
       const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
       copy.textContent='Selected · copy manually';
     }
   };
   block.after(copy);
 }
 function compare(field){
   const actual=field.value, wanted=field.dataset.key;
   if(mode==='copy')return actual===wanted;
   if(mode==='amount'&&['gst-formula-in-excel','discount-formula-in-excel'].includes(el('model')?.dataset.example))
     return /^\d+(?:\.\d{1,2})?$/.test(actual.trim())&&Number(actual)===Number(wanted);
   if(mode==='amount')return /^-?\d+(\.0+)?$/.test(actual.trim())&&Number(actual)===Number(wanted);
   return actual.trim()===wanted;
 }
 const name=c=>c===undefined?'end of line':c===' '?'a space':'“'+c+'”';
 function mismatch(field){
   if(mode!=='copy')return 'Check the source again. See the worked answer below for this field.';
   const a=Array.from(field.value), b=Array.from(field.dataset.key);
   let n=0;
   while(n<a.length&&a[n]===b[n])n++;
   return 'Character '+(n+1)+' needs '+name(b[n])+'. You entered '+name(a[n])+'.';
 }
 function clear(field){
   field.removeAttribute('aria-invalid');
   field.nextElementSibling.hidden=true;
 }
 for(const field of fields){
   field.addEventListener('input',event=>{
     if(start===null)start=performance.now();
     stop=null;
     if(['insertFromPaste','insertFromDrop'].includes(event.inputType))pasted=true;
     send('use');clear(field);
     el('result').textContent=fields.filter(f=>f.value.trim()).length+' of 3 filled in.';
   });
   field.addEventListener('paste',()=>{pasted=true});
 }
 el('check').onclick=()=>{
   const empty=fields.find(f=>!f.value.trim());
   if(empty){el('result').textContent='Complete all three fields first.';empty.focus();return}
   stop??=performance.now();
   let correct=0;
   for(const field of fields){
     const ok=compare(field);
     correct+=Number(ok);
     field.setAttribute('aria-invalid',String(!ok));
     const feedback=field.nextElementSibling;
     feedback.textContent=ok?'Correct.':mismatch(field);
     feedback.hidden=false;
   }
   let score=correct+' / 3 correct. '+(correct===3?'Try the next lesson.':'Edit the marked fields and check again.');
   if(mode==='copy'){
     score+=accuracy();
     const elapsed=(stop-start)/1000;
     const chars=fields.reduce((sum,f)=>sum+Array.from(f.value).length,0);
     score+=pasted?' Paste detected. Untimed review.':start===null||elapsed<1?' Untimed review.':
       ' '+elapsed.toFixed(1)+' s · '+Math.round(chars*12/elapsed)+' gross WPM.';
   }
   el('result').textContent=score;
   send('finish');
   const wrong=fields.find(f=>!compare(f));
   if(wrong){
     wrong.focus();
     if(mode==='copy'){
       let n=0;
       while(n<wrong.value.length&&wrong.value[n]===wrong.dataset.key[n])n++;
       wrong.setSelectionRange(n,n+1);
     }
   }
 };
 el('again').onclick=()=>{
   for(const f of fields){f.value='';clear(f)}
   start=stop=null;pasted=false;
   el('answers').open=false;
   if(location.hash==='#answers')history.replaceState(null,'','#practice');
   el('result').textContent='Ready for another attempt.';
   fields[0].focus();
 };
 const showKey=()=>{if(location.hash==='#answers')el('answers').open=true};
 window.addEventListener('hashchange',showKey);
 document.querySelector('a[href="#answers"]').addEventListener('click',()=>{el('answers').open=true});
 showKey();
 el('fields').hidden=false;
})();
