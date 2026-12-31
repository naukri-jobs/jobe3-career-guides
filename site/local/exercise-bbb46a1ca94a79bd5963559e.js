
(()=>{
const box=document.querySelector('#entry-drill'),get=s=>box.querySelector(s),sets=JSON.parse(get('script').textContent),form=get('form'),topic=form.elements.topic,batch=form.elements.batch,cards=get('[data-cards]'),next=get('[data-next]'),run=get('[data-run]'),clock=get('[role=timer]'),out=get('output');
let interval,deadline=0,inputs,started=0;
const lab=window.lab,cfg=lab?.config||{},duration=Number(cfg.seconds||60),size=Number(cfg.batch||5);
if(lab){
 const pad=n=>String(n).padStart(5,'0');
 for(const [name,cols,row] of [
 ['Invoices',['Invoice','Vendor','Amount','Due date'],n=>['INV-'+pad(n),'V-'+pad(n*7),(n*73.21).toFixed(2),'2026-09-'+String(n%28+1).padStart(2,'0')]],
 ['Data verification',['Audit','Item code','Quantity','Unit cost'],n=>['QA-'+pad(n),'SKU-'+pad(n*7),String(n*3+17),(n*13.95).toFixed(2)]],
 ['Bank statement',['Line','Reference','Debit','Balance'],n=>['TX-'+pad(n),'UTR'+pad(n*13),(n*21.73).toFixed(2),(90000-n*21.73).toFixed(2)]],
 ['Numeric keypad',['Line','Reference','Units','Amount'],n=>['Row '+n,pad(n*59),String(n*13),(n*19.73).toFixed(2)]]]){
  sets.push({name,cols,rows:Array.from({length:100},(_,i)=>row(i+1))});topic.add(new Option(name+' · 100'))
 }
 topic.selectedIndex=Math.max(0,sets.findIndex(s=>s.name===cfg.entry));
 run.textContent='Start '+duration+'s test';
 box.querySelector('p').textContent='Match each record exactly. Press Enter to advance. '+size+' records per round · '+duration+' seconds in timed mode. '+(cfg.level==='Advanced'?'Advanced hides the source while you type.':cfg.level==='Beginner'?'Beginner gives a live match check.':'');
 box.querySelector('small').textContent='DATA ENTRY · '+sets.reduce((n,s)=>n+s.rows.length,0)+' fictional records'
}
function stop(){
 clearInterval(interval);deadline=0;topic.disabled=batch.disabled=run.disabled=false;
}
function show(){
 stop();started=0;clock.textContent='';out.textContent='';next.disabled=true;
 const set=sets[topic.selectedIndex],start=batch.selectedIndex*size;
 cards.innerHTML=set.rows.slice(start,start+size).map(row=>'<div class="ed-card"><strong>'+row[0]+'</strong><div class="ed-row">'+row.slice(1).map((v,i)=>'<label><span>'+set.cols[i+1]+'<b>'+v+'</b></span><input spellcheck="false" autocapitalize="off" aria-label="'+row[0]+' '+set.cols[i+1]+'" data-answer="'+v+'"><small></small></label>').join('')+'</div></div>').join('');
 inputs=[...cards.querySelectorAll('input')];
 if(lab){
  next.textContent='Next batch →';
  if(set.name==='Data verification'){
   inputs.forEach((e,j)=>{const target=e.dataset.answer;e.defaultValue=e.value=(j%3===(start+Math.floor(j/3))%3)?target.slice(0,-1)+((Number(target.at(-1))+1)%10):target});
   out.textContent='One typo per record. Compare each field to the source and correct it.'
  }
  box.querySelector('.entry-report')?.remove();
  inputs.forEach(el=>{
   if(cfg.level==='Advanced'){
    const b=el.previousElementSibling.querySelector('b');el.onfocus=()=>b.style.visibility='hidden';el.onblur=()=>b.style.visibility=''
   }
   if(cfg.level==='Beginner')el.oninput=()=>el.nextElementSibling.textContent=el.value===el.dataset.answer?'Match':el.dataset.answer.startsWith(el.value)?'Keep going':'Check this field'
  })
 }
}
function change(){
 batch.replaceChildren();for(let i=0;i<sets[topic.selectedIndex].rows.length;i+=size)batch.add(new Option('Records '+(i+1)+'–'+Math.min(i+size,sets[topic.selectedIndex].rows.length)));show()
}
function explainEntry(value,key){
 if(!value)return 'Blank. Copy '+key+' from this record.';
 if(value.trim()===key)return 'Remove spaces at the start or end.';
 if(value.toLowerCase()===key.toLowerCase())return 'Match capital letters: '+key;
 if(/^0/.test(key)&&key.replace(/^0+/,'')===value)return 'Keep leading zeros: '+key;
 const pos=[...key].findIndex((c,i)=>value[i]!==c);
 return (pos<0?'Remove extra characters after position '+key.length:'Check character '+(pos+1))+'. Expected '+key;
}
function check(){
 const timed=!!deadline,elapsed=started?Math.max(.1,((deadline?Math.min(Date.now(),deadline):Date.now())-started)/1000):0;
 if(timed){clock.textContent='Finished';stop()}
 let hits=0,rows=0,valid=true;
 inputs.forEach((el,i)=>{
 const ok=el.value===el.dataset.answer;
 el.disabled=timed;el.setAttribute('aria-invalid',String(!ok));
 el.nextElementSibling.textContent=ok?'✓ Correct':explainEntry(el.value,el.dataset.answer);
 hits+=Number(ok);valid=valid&&ok;if(i%3===2){rows+=Number(valid);valid=true}
 });
 out.textContent=(timed?'Timed score · ':'')+hits+'/'+inputs.length+' fields · '+(hits/inputs.length*100).toFixed(1)+'% accuracy · '+rows+'/'+inputs.length/3+' complete records';
 if(lab){
  const report=document.createElement('div');report.className='bar entry-report';
  box.querySelector('.entry-report')?.remove();out.after(report);
  const summary=document.createElement('p');
  summary.textContent=sets[topic.selectedIndex].cols.slice(1).map((name,k)=>name+' · '+inputs.filter((x,j)=>j%3===k&&x.value===x.dataset.answer).length+'/'+inputs.length/3).join('   |   ');
  report.append(summary);
  const data=[['Record / field','Expected','Result','Feedback']],errors=[];
  let chars=0;
  inputs.forEach(el=>{
   const label=el.getAttribute('aria-label'),ok=el.value===el.dataset.answer;
   if(ok)chars+=el.value.length;else errors.push(label+' · '+el.nextElementSibling.textContent);
   data.push([label,el.dataset.answer,ok?'Correct':'Review',el.nextElementSibling.textContent])
  });
  const kph=sets[topic.selectedIndex].name==='Data verification'?'Verification · speed excluded':elapsed>=5?Math.round(3600*chars/elapsed)+' correct KPH':'Under 5s · speed excluded';
  out.textContent+=' · '+kph;
  lab.round={entry:sets[topic.selectedIndex].name,set:String(batch.selectedIndex)};lab.score(hits,inputs.length,hits+'/'+inputs.length+' fields · '+kph,elapsed,errors);
  const add=(name,fn)=>{const btn=document.createElement('button');btn.type='button';btn.textContent=name;btn.onclick=fn;report.append(btn)};
  add('Excel report',()=>saveOffice('entry-results',data));
  add('CSV report',()=>{const a=document.createElement('a');a.download='entry-results.csv';a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(data.map(row=>row.map(v=>'"'+v.replaceAll('"','""')+'"').join(',')).join('\r\n'));a.click()});
  if(errors.length)add('Review first error',()=>{const el=inputs.find(x=>x.value!==x.dataset.answer);if(!el)return;const card=el.closest('.ed-card');card.hidden=false;el.dispatchEvent(new Event('focusin',{bubbles:true}));card.scrollIntoView({block:'center'})});
  if(errors.length)add('Retry errors',()=>{
   const wrong=inputs.filter(el=>el.value!==el.dataset.answer);
   wrong.forEach(el=>{el.disabled=false;el.value=el.defaultValue='';el.nextElementSibling.textContent=''});
   report.remove();started=0;out.textContent='Correct the flagged fields.';next.disabled=true;get('[type=submit]').disabled=false;wrong[0].closest('.ed-card').hidden=false;wrong[0].focus()
  })
 }
 if(!lab && inputs.some(el=>el.value)){
  box.dispatchEvent(new CustomEvent('entry-checked',{detail:{perfect:hits===inputs.length}}));
  if(inputs.every(el=>el.value))box.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
 }
 next.disabled=batch.selectedIndex===batch.length-1;get('[type=submit]').disabled=timed;
}
form.onsubmit=e=>{e.preventDefault();check()};
form.oninput=e=>{if(e.target.matches('input')){if(deadline&&Date.now()>=deadline){e.target.value=e.target.defaultValue;check();return}started||=Date.now();e.target.defaultValue=e.target.value;out.textContent='';next.disabled=true;e.target.removeAttribute('aria-invalid');if(cfg.level!=='Beginner')e.target.nextElementSibling.textContent=''}};
function reset(){get('[type=submit]').disabled=false;show()}
topic.onchange=()=>{change();get('[type=submit]').disabled=false};batch.onchange=reset;
get('[data-clear]').onclick=reset;
next.onclick=()=>{batch.selectedIndex++;reset();inputs[0].focus()};
run.onclick=()=>{reset();started=Date.now();deadline=started+duration*1000;topic.disabled=batch.disabled=run.disabled=true;clock.textContent=duration+'s';inputs[0].focus();interval=setInterval(()=>{const left=Math.ceil((deadline-Date.now())/1000);if(left<=0)check();else clock.textContent=left+'s'},200)};
change();const replayBatch=lab?new URLSearchParams(location.search).get('set'):null;
if(replayBatch!==null&&/^\d+$/.test(replayBatch)&&Number(replayBatch)<batch.length){batch.selectedIndex=Number(replayBatch);show()}else if(lab?.daily){batch.selectedIndex=lab.seed%batch.length;show()}form.hidden=false;
if(lab){
 const work=document.createElement('div'),doc=document.createElement('aside'),page=document.createElement('canvas'),counter=document.createElement('strong');
 work.className='entry-work';doc.className='entry-paper';page.width=720;page.height=390;
 cards.before(work);work.append(doc,cards);doc.append(counter,page);
 const pen=page.getContext('2d');
 let indexNow=0,single=matchMedia('(max-width:620px)').matches;
const nav=document.createElement('div'),notice=document.createElement('small');
nav.className='bar entry-nav';work.before(nav,notice);work.after(get('[type=submit]').parentElement);notice.setAttribute('role','status');
function control(title,fn){
 const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;nav.append(b);return b
}
function jump(n){
 if(n<0||n>=inputs.length/3)return;
 renderSource(n);const field=inputs[n*3];field.scrollIntoView({block:'center'});if(!field.disabled)field.focus({preventScroll:true})
}
const prevRecord=control('← Record',()=>jump(indexNow-1)),nextRecord=control('Record →',()=>jump(indexNow+1));
const toggle=control('All records',()=>{single=!single;renderSource(indexNow)});
control('Find blank',()=>{
 const field=inputs.find(x=>!x.value.trim()&&!x.disabled);
 if(!field){notice.textContent='No editable blanks in this batch.';return}
 renderSource(Math.floor(inputs.indexOf(field)/3));field.focus();field.scrollIntoView({block:'center'})
});
const pdf=control('Source PDF',async()=>{
 const set=sets[topic.selectedIndex],start=batch.selectedIndex*size,rows=set.rows.slice(start,start+size);
 pdf.disabled=true;notice.textContent='Building practice sheet…';
 try{
  if(!window.PDFLib)await new Promise((ok,no)=>{const script=document.createElement('script');script.src='/jobe3-career-guides/template/shared/pdf-lib.min.js';script.onload=ok;script.onerror=no;document.head.append(script)});
  const file=await PDFLib.PDFDocument.create(),font=await file.embedFont(PDFLib.StandardFonts.Helvetica);
  const page=file.addPage([842,595]);
  const line=(text,x,y,s,width)=>{text=String(text).replace(/[^\x20-\x7e]/g,' ');page.drawText(text,{x,y,font,size:Math.min(s,width/font.widthOfTextAtSize(text,1))})};
  line(set.name+'   /   Records '+(start+1)+' - '+(start+rows.length),32,544,21,740);
  [set.cols,...rows].forEach((row,r)=>row.forEach((value,c)=>line(value,32+195*c,499-r*21,12,184)));
  line('Fictional training records only. Preserve all leading zeros and punctuation.',32,30,11,750);
  const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([await file.save()],{type:'application/pdf'}));link.download='practice-records-'+(start+1)+'.pdf';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);notice.textContent='Source sheet generated.'
 }catch{notice.textContent='PDF unavailable. Try again after reloading.'}finally{pdf.disabled=false}
});
cards.addEventListener('keydown',e=>{
 if(!single||e.isComposing||e.key!=='Enter'&&e.key!=='Tab')return;
 const pos=inputs.indexOf(e.target),n=pos+(e.shiftKey?-1:1);
 if(pos<0||!inputs[n]||Math.floor(pos/3)===Math.floor(n/3))return;
 e.preventDefault();e.stopPropagation();renderSource(Math.floor(n/3));inputs[n].focus()
},true);
function renderSource(index){
  indexNow=index;prevRecord.disabled=!index;nextRecord.disabled=index>=inputs.length/3-1;
  toggle.textContent=single?'All records':'One record';
  [...cards.children].forEach((card,j)=>card.hidden=single&&index!==j);
  
  const set=sets[topic.selectedIndex],row=set.rows[batch.selectedIndex*size+index];if(!row)return;
  const hidden=cfg.level==='Advanced'&&cards.contains(document.activeElement);
  counter.textContent=(set.name==='Data verification'?'Fix one typo · ':'')+'Source '+(index+1)+' / '+inputs.length/3+' · '+inputs.filter(x=>x.value).length+' of '+inputs.length+' fields filled';
  pen.fillStyle='#fffcf6';pen.fillRect(0,0,720,390);pen.fillStyle='#184b47';pen.fillRect(0,0,720,86);pen.fillStyle='white';pen.font='bold 31px system-ui';pen.fillText(set.name.toUpperCase(),28,53,425);
  pen.font='23px monospace';pen.fillText(row[0],470,53,218);
  page.setAttribute('aria-label',hidden?'Source hidden':row.join(' · '));
  row.slice(1).forEach((value,j)=>{
   const y=146+80*j;pen.fillStyle='#5e615e';pen.font='26px system-ui';pen.fillText(set.cols[j+1],28,y,213);
   pen.fillStyle='#24211e';pen.font='bold 30px monospace';pen.fillText(hidden?'••••••':value,253,y,442);
   pen.fillStyle='#e3dbcf';pen.fillRect(28,y+20,664,2)
  });
  pen.fillStyle='#736453';pen.font='21px system-ui';pen.fillText('TRAINING COPY   /   FICTIONAL RECORD',28,362);
  [...cards.children].forEach((el,j)=>el.classList.toggle('current-record',j===index))
 }
 function refreshSource(e){const i=inputs.indexOf(e.target);if(i>=0)renderSource(Math.floor(i/3))}
 cards.addEventListener('focusin',refreshSource);cards.addEventListener('input',refreshSource);
 cards.addEventListener('focusout',e=>setTimeout(()=>refreshSource({target:cards.contains(document.activeElement)?document.activeElement:e.target}),0));
 new MutationObserver(()=>{notice.textContent='';renderSource(0)}).observe(cards,{childList:true});
 renderSource(0)
}
})();
