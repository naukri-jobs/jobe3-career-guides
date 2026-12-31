
((root)=>{
 const form=root.querySelector('form'),items=[...form.querySelectorAll('.item')],out=form.querySelector('output'),retry=form.querySelector('.retry');
 const normalize=s=>s.trim().replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ');
 const value=q=>normalize(q.querySelector('input').value);
 const correct=q=>value(q)===normalize(q.dataset.key);
 function update(){
   out.textContent=items.filter(value).length+' of '+items.length+' answered';
   retry.hidden=true;
   form.querySelectorAll('.subtotal').forEach(s=>s.textContent='');
 }
 function edit(q,choice){
   q.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===choice)));
   q.querySelector('small').textContent='';
   update();
 }
 items.forEach(q=>{
   const input=q.querySelector('input');
   input.oninput=()=>edit(q);
   q.querySelectorAll('button').forEach(b=>b.onclick=()=>{
     input.value=b.dataset.choice==='query'?'QUERY':q.querySelector('mark').textContent;
     edit(q,b);
   });
 });
 function scoreItem(q){
   const note=q.querySelector('small'),ok=correct(q);
   note.className=ok?'':'miss';
   note.textContent=(ok?'Correct. ':'Review. ')+(q.dataset.key==='QUERY'?'Query the client. ':'Answer: '+q.dataset.key+'. ')+q.dataset.why;
   return ok;
 }
 items.forEach(q=>q.scoreItem=()=>scoreItem(q));
 form.onsubmit=event=>{
   event.preventDefault();
   const blank=items.find(q=>!value(q));
   if(blank){out.textContent='Complete item '+blank.querySelector('input').id.split('-')[1]+' before scoring.';blank.querySelector('small').textContent='Enter a replacement or choose Keep or Query.';blank.querySelector('input').focus();return}
   items.forEach(scoreItem);
   form.querySelectorAll('fieldset').forEach(f=>f.querySelector('.subtotal').textContent=[...f.querySelectorAll('.item')].filter(correct).length+' / 4 correct');
   const total=items.filter(correct).length;
   out.textContent=total+' / 12 correct. '+(total===12?'All three briefs checked.':'Read the notes above or retry only the missed items.');
   window.lab?.score(total,12,total+' / 12 edits',0,items.filter(q=>!correct(q)).map(q=>q.dataset.why));
   retry.hidden=total===12;out.focus();
 };
 retry.onclick=()=>{
   const missed=items.filter(q=>!correct(q));
   for(const q of missed){q.querySelector('input').value='';edit(q)}
   missed[0]?.querySelector('input').focus();
 };
 form.onreset=()=>setTimeout(()=>{items.forEach(q=>edit(q));items[0].querySelector('input').focus()},0);
})(document.currentScript.previousElementSibling);
