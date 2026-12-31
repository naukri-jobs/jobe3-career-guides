(()=>{
'use strict';
const $=id=>document.getElementById(id);
function el(tag,text='',cls=''){
 const e=document.createElement(tag);e.textContent=text;e.className=cls;return e;
}
function action(text,fn){
 const b=el('button',text);b.type='button';b.onclick=fn;return b;
}
function row(...items){const r=el('div','','bar');r.append(...items);return r}
function ask(title,copy,yes,proceed,focus){
 const dlg=el('dialog');dlg.setAttribute('aria-label',title);
 const cancel=action('Continue',()=>{dlg.close();if(!focus.disabled&&!focus.readOnly)focus.focus({preventScroll:true})});
 const submit=action(yes,()=>{dlg.close();proceed()});
 submit.className='primary';
 const controls=el('div','','pair');controls.append(cancel,submit);
 dlg.append(el('h3',title),el('p',copy),controls);
 document.body.append(dlg);
 dlg.onclose=()=>{dlg.remove();if(!focus.disabled&&!focus.readOnly)focus.focus({preventScroll:true})};
 const rect=focus.getBoundingClientRect();
 dlg.showModal();
 const y=Math.max(4,Math.min(innerHeight-dlg.offsetHeight-4,rect.bottom-dlg.offsetHeight/2));
 Object.assign(dlg.style,{position:'fixed',margin:'0 auto',top:y+'px',bottom:'auto'});
 cancel.focus({preventScroll:true});
}
function closePrompt(){document.querySelector('dialog[open]')?.close()}
function flash(btn,message){
 const old=btn.textContent;btn.textContent=message;btn.disabled=true;
 setTimeout(()=>{btn.textContent=old;btn.disabled=false},1600)
}
if($('operation')){
 const root=$('skills'),tabs=el('div','','tabs');
 const main=[...root.children].slice(2,5);
 const numbers=[$('tasks'),$('tasks').previousElementSibling,$('score')];
 const formulas=[$('formula-drills'),$('formula-drills').previousElementSibling];
 root.querySelectorAll('h3').forEach(h=>h.hidden=true);
 const original=$('operation').onchange;
 const saved=new Map();let current=0;
 $('operation').onchange=()=>{
  saved.set(current,[$('a').value,$('b').value]);current=$('operation').selectedIndex;original();
  if(saved.has(current)){[$('a').value,$('b').value]=saved.get(current);$('a').oninput()}
 };
 const copy=action('Copy formula',async()=>{
  const formula=$('formula').textContent.slice(2).trim();
  try{await navigator.clipboard.writeText(formula);flash(copy,'Copied')}
  catch{const selection=window.getSelection(),r=document.createRange();r.selectNodeContents($('formula'));r.setStart($('formula').firstChild,4);selection.removeAllRanges();selection.addRange(r);flash(copy,'Selected')}
 });
 const controls=row(action('Reset example',()=>original()),copy);
 main[2].after(controls);main.push(controls);$('b').inputMode='decimal';
 const groups=[main,numbers,formulas];
 const select=i=>{groups.forEach((parts,j)=>{parts.forEach(n=>n.hidden=i!==j);tabs.children[j].setAttribute('aria-pressed',String(i===j))})};
 ['Calculate','Quiz · 6','Formulas · 4'].forEach((name,i)=>tabs.append(action(name,()=>select(i))));
 root.querySelector('h2').after(tabs);
 for(const [k,id] of ['tasks','formula-drills'].entries()){
  const set=$(id),cards=[...set.children];let at=0;
  const count=el('strong'),prev=action('← Back',()=>go(at-1)),next=action('Next →',()=>go((at+1)%cards.length));
  const nav=row(prev,count,next);set.after(nav);groups[k+1].push(nav);
  function go(i){
   at=i;cards.forEach((d,j)=>d.hidden=j!==at);prev.disabled=!i;
   next.textContent=i===cards.length-1?'First ↻':'Next →';count.textContent=(i+1)+' of '+cards.length;
  }
  cards.forEach(d=>{
   const field=d.querySelector('input'),check=d.querySelector('button'),msg=d.querySelector('span');
   field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check.click()}};
   field.addEventListener('input',()=>field.removeAttribute('aria-invalid'));
   check.addEventListener('click',()=>{
    const ok=msg.textContent==='Correct';field.setAttribute('aria-invalid',String(!ok));
    if(!field.value.trim())msg.textContent='Enter an answer to check it.';
    else if(!ok)msg.textContent='Review your answer or open the worked solution below.';
    else msg.textContent='✓ Correct';
   })
  });go(0);
 }
 select(0);
}
if($('names') && !$('ar-preview') && !$('ar-sheet')){
 const names=$('names'),example=names.value,days=$('days'),week=$('week');
 const label=names.closest('label');
 const edit=action('Clear examples',()=>{
  if(names.value===example)names.value='';
  else if(!names.value.trim())names.value=example;
  else {names.focus();names.select();return}
  names.dispatchEvent(new Event('input'));names.focus()
 });
 const count=el('small');label.after(row(count,edit));
 names.placeholder='One name per line';
 function updateNames(){
 const n=names.value.split(/\r?\n/).filter(x=>x.trim()).length;
 count.textContent=n+' / 100 names';
 edit.textContent=names.value===example?'Clear examples':n?'Select names':'Use examples';
 }
 names.addEventListener('input',updateNames);updateNames();
 const reset=action('Reset holidays',()=> $('month').dispatchEvent(new Event('input')));
 days.after(row(el('small','Crossed out = off · Dot = holiday'),reset));
 days.nextElementSibling.nextElementSibling.hidden=true;
 function labels(){
 const buttons=[...days.querySelectorAll('button')];
 for(const b of buttons)b.setAttribute('aria-label',$('month').value+' day '+b.textContent+', '+(b.disabled?'day off':b.matches('[aria-pressed=true]')?'holiday':'working'));
 reset.disabled=!buttons.some(b=>!b.disabled&&b.matches('[aria-pressed=true]'));
 }
 new MutationObserver(labels).observe(days,{childList:true});labels();
}
if($('et-input')){
 const root=$('five-minute'),input=$('et-input'),out=$('et-out');
 root.prepend(el('small','ENGLISH · SPEED & ACCURACY','eyebrow'));
 function retry(){root.classList.remove('finished');$('et-reset').click()}
 const returnButton=action('Change settings',()=>{retry();$('et-level').focus();window.scrollTo(0,0)});
 const returnRow=row(action('Retry test',retry),returnButton);
 out.prepend(returnRow);returnRow.firstChild.className='primary';

 const intro=root.querySelector(':scope > p');
 if(intro){intro.className='intro';intro.textContent='The first keystroke starts your timer. Backspace corrects mistakes.'}
 $('et-input').placeholder='Type the highlighted character to begin…';
 const active=()=>!$('et-finish').disabled&&!input.readOnly;
 const track=()=>{
   root.classList.toggle('busy',active());
   root.classList.toggle('finished',!out.hidden);
   if(!out.hidden){
    closePrompt();
    if(!$('et-verdict').textContent.includes('review')&&!$('et-analysis').children.length){
     const info=el('div','','result-grid');
     for(const [title,id] of [['WPM','speed'],['Accuracy','accuracy'],['Edits','errors']]){
      const cell=el('div',title);cell.append(el('b',id==='speed'&&parseFloat($('et-details').textContent.split(' in ')[1])<5?'—':$('et-'+id).textContent));info.append(cell)
     }
     $('et-analysis').append(info)
    }
   }
 };
 new MutationObserver(track).observe(root,{subtree:true,attributes:true,attributeFilter:['disabled','hidden']});
 input.addEventListener('input',()=>{
   if(active()&&!root.classList.contains('busy')){track();window.scrollTo(0,0)}
 });
 window.confirmWidgetReset=fn=>ask('Discard this attempt?','Your current text and unsaved score will be lost.','Discard',fn,input);
 const end=$('et-finish'),finish=end.onclick;
 end.onclick=()=>{if(end.textContent==='End early')ask('End this test early?','The timer keeps running. Finish now to review your typing without saving a full score.','End test',finish,input);else finish()};
 const bigger=$('et-font');bigger.addEventListener('click',()=>bigger.textContent=bigger.getAttribute('aria-pressed')==='true'?'Normal text':'Larger text');
}
if($('copyBox')){
 const box=$('copyBox'),source=$('paperText'),review=$('review');
 const host=$('skills');
 const setup=action('Change settings',()=>{host.classList.remove('finished');$('paper').dispatchEvent(new Event('change'));$('paper').focus();window.scrollTo(0,0)});
 setup.hidden=true;$('start').after(setup);
 box.placeholder='Copy the highlighted text…';
 const tips=el('small');tips.setAttribute('role','status');box.after(tips);
 box.addEventListener('paste',()=>tips.textContent='Paste is off. Type the passage yourself.');
 let words=[],cache=[],rows=[];
 function reset(){
  host.classList.remove('finished');setup.hidden=true;tips.textContent='';words=source.textContent.split(' ');cache=[];rows=[Uint16Array.from({length:words.length+1},(_,i)=>i)];
 }
 // Keep word alignment after a skipped or duplicated word, reusing unchanged rows.
 function follow(){
  const parts=box.value.split(/\s+/),partial=parts.pop();const typed=parts.filter(Boolean);
  let i=0;while(i<cache.length&&cache[i]===typed[i])i++;
  rows.length=i+1;
  for(;i<typed.length;i++){
   const last=rows[i],r=new Uint16Array(words.length+1);r[0]=i+1;
   for(let j=1;j<r.length;j++)r[j]=Math.min(last[j]+1,r[j-1]+1,last[j-1]+Number(words[j-1]!==typed[i]));
   rows.push(r)
  }
  cache=typed;
  const costs=rows[i];let index=Math.min(words.length,i);
  for(let j=0;j<costs.length;j++)if(costs[j]<costs[index])index=j;
  const token=words[index]||'',hit=token.startsWith(partial);
  const before=el('span','','done-word');
  let r=i,c=index;
  const bad=new Set();
  while(c>Math.max(0,index-32)&&r>0){
   const same=words[c-1]===typed[r-1];
   if(rows[r][c]===rows[r-1][c-1]+Number(!same)){if(!same)bad.add(c-1);r--;c--}
   else if(rows[r][c]===rows[r-1][c]+1)r--;
   else bad.add(--c);
  }
  for(let j=Math.max(0,index-32);j<index;j++)before.append(bad.has(j)||j<c?el('span',words[j]+' ','bad-word'):words[j]+' ');
  const cursor=el('mark',token.slice(partial.length,partial.length+1)||' ');
  const prefix=el('span',token.slice(0,partial.length),hit?'done-word':'bad-word');
  source.replaceChildren(before,prefix,cursor,document.createTextNode(token.slice(partial.length+1)+' '+words.slice(index+1,index+65).join(' ')));
  source.scrollTop+=cursor.getBoundingClientRect().top-source.getBoundingClientRect().top-source.clientHeight*.3;
  tips.textContent=!hit?'Check this word: '+token:costs[index]+' completed word errors · '+typed.length+' words entered';
 }
 $('start').addEventListener('click',()=>{reset();follow();window.scrollTo(0,0)});
 box.addEventListener('input',()=>{if(!box.disabled)follow()});
 source.onclick=()=>{if(!box.disabled)box.focus()};
 new MutationObserver(()=>{
  if(!review.textContent){setup.hidden=true;return}
  host.classList.add('finished');setup.hidden=false;
  closePrompt();tips.textContent='';
  source.textContent=words.join(' ');source.scrollTop=0;
  review.tabIndex=-1;window.scrollTo(0,0);
 }).observe(review,{childList:true});
 $('submitExam').onclick=()=>ask('Submit this paper?','Your timer continues. Submitting now ends the attempt and shows a practice result.','Submit now',()=>window.finishMock(),box);
}
})();
