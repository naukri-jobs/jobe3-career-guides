(()=>{
const $=s=>document.querySelector(s);
const cards=[...document.querySelectorAll('.wl-featured article')];
for(const card of cards){
 const id=card.dataset.tool,btn=document.createElement('button');btn.type='button';btn.className='demo-button';
 const typing=id==='typing-test',sheet=id==='excel-sheet';
 btn.textContent=typing?'Try a 15-second sprint':sheet?'Try one formula':'Try one invoice';
 const panel=document.createElement('form');panel.hidden=true;panel.className='micro';
 card.querySelector('.wl-alt').before(btn,panel);
 btn.setAttribute('aria-expanded','false');
 let timer=0,active=false,start=0;
 const begin=()=>{if(!active){active=true;toolLog('demo',id)}};
 const done=()=>{if(active){active=false;toolLog('demo_done',id)}};
 const copy='Please check the delivery address and send the revised invoice before the office closes at five this evening. ';
 const row=['INV-042','Pune','825.50'];
 function reset(){
  clearInterval(timer);active=false;start=0;
  panel.innerHTML=(sheet?'<div class="cells"><b>B2<br>120</b><b>B3<br>180</b><b>B4<br>250</b></div><label>Total B2 to B4 using SUM<input placeholder="=SUM(…)" maxlength="50" required></label>':typing?'<b>15 s · starts on your first key</b><p></p><label>Copy the passage<textarea rows="3" spellcheck="false" autocorrect="off" maxlength="540"></textarea></label>':'<div class="bill">Invoice INV-042<br>Pune · ₹825.50</div>'+['Invoice ID','City','Amount (₹)'].map(x=>'<label>'+x+'<input required maxlength="25"></label>').join(''))+'<output role="status"></output><div class="demo-actions">'+(typing?'':'<button>Check</button>')+'<button type="button">Reset</button></div>';
  const out=panel.querySelector('output'),inputs=[...panel.querySelectorAll('input,textarea')],input=inputs[0];
  panel.querySelector('[type=button]').onclick=()=>{reset();panel.querySelector('input,textarea').focus()};
  if(typing){
   const passage=copy.repeat(5),time=panel.querySelector('b'),prompt=panel.querySelector('p');
   prompt.textContent=copy;
   function tick(){
    const remaining=Math.max(0,15-(performance.now()-start)/1000);
    time.textContent=Math.ceil(remaining)+' s remaining';
    if(remaining)return;
    clearInterval(timer);input.readOnly=true;done();
    const val=input.value,hit=[...val].filter((x,i)=>x===passage[i]).length;
    out.textContent=(val.length*.8).toFixed(1)+' gross WPM · '+Math.round(100*hit/Math.max(1,val.length))+'% exact positions. Reset for another sprint.'
   }
   input.onpaste=input.ondrop=e=>e.preventDefault();
   input.oninput=()=>{if(!start&&input.value){begin();start=performance.now();timer=setInterval(tick,100)}
    if(start){prompt.textContent=passage.slice(input.value.length,input.value.length+copy.length);tick()}}
  }else panel.oninput=()=>{begin();out.textContent=''};
  panel.onsubmit=e=>{
   e.preventDefault();if(typing)return;
   begin();const values=inputs.map(x=>x.value.trim());
   if(sheet){
    const v=values[0].replace(/[\s$]/g,'').toUpperCase();
    const ok=/^=SUM\(B2:B4\)$/.test(v)||/^=SUM\(B2[,;]B3[,;]B4\)$/.test(v);
    out.textContent=ok?'Correct · 550. The colon includes all three cells.':'Try =SUM(B2:B4). Start with = and use a colon for the range.'
   }else{
    const bad=inputs.filter((x,i)=>{const ok=values[i]===row[i];x.setAttribute('aria-invalid',String(!ok));return !ok});
    out.textContent=bad.length?(3-bad.length)+'/3 · Check the highlighted fields, including case and decimals.':'3/3 · All invoice fields match.';
    bad[0]?.focus()
   }
   done()
  }
 }
 btn.onclick=()=>{
  panel.hidden=!panel.hidden;btn.setAttribute('aria-expanded',String(!panel.hidden));
  if(panel.hidden){clearInterval(timer);return}
  reset();panel.querySelector('input,textarea').focus({preventScroll:true});panel.scrollIntoView({block:'nearest'})
 }
}
})();