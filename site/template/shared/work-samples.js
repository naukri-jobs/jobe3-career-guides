(()=>{
'use strict';
const by=id=>document.getElementById(id);
const money=v=>'₹'+v.toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
const field=(form,name)=>form.elements.namedItem(name);
const val=(form,name)=>field(form,name).value.trim();
const emit=node=>node.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
function node(tag,text,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=text;return el;
}
function report(out,title,body,success){
 out.replaceChildren(node('strong',title),node('p',body));
 out.className=success?'ws-good':'ws-bad';
}
function download(filename,text){
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=filename;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function sample(out,filename,heading,paragraphs){
 const sheet=node('div','','ws-paper');
 sheet.append(node('small','PRACTICE PROJECT   /   FICTIONAL DATA'),node('h3',heading));
 for(const [label,copy] of paragraphs)sheet.append(node('b',label),node('p',copy));
 const save=node('button','Save sample (.txt)'),print=node('button','Print / Save PDF');
 save.type=print.type='button';
 save.onclick=()=>download(filename+'.txt',['PRACTICE PROJECT  /  FICTIONAL DATA',heading,...paragraphs.map(pair=>pair.join('\n'))].join('\n\n'));
 print.onclick=()=>{
  by('ws-print')?.remove();
  const printable=sheet.cloneNode(true);printable.id='ws-print';
  document.body.append(printable);
  window.addEventListener('afterprint',()=>printable.remove(),{once:true});
  window.print();
 };
 out.append(sheet,save,print);
}
const routes=by('entry-routes');
if(routes){
 const tabs=[...routes.querySelectorAll('[data-route]')],equipment=routes.querySelector('select');
 function filter(active){
  for(const b of tabs)b.setAttribute('aria-pressed',String(b===active));
  const kind=active.dataset.route;
  let count=0;
  for(const card of routes.querySelectorAll('[data-kind]')){
    card.hidden=kind!=='all'&&kind!==card.dataset.kind;
    if(!card.hidden)count++;
  }
  const text=equipment.value==='phone'?'Phone only? Ask whether the test, training and uploads all work on mobile. Spreadsheet tasks may require a computer.':
    kind==='shift'?'Look for shift hours, training location and payroll terms.':kind==='project'?'Check the required file type, deadline and revision policy.':'Compare an employment offer with a one-off project.';
  routes.querySelector('[role=status]').textContent=count+' sources · '+text;
  const device=by('ws-device');
  device.replaceChildren();
  if(equipment.value==='phone'){
    const link=node('a','Compare tasks you can do on a phone →');
    link.href='/jobe3-career-guides/mobile-jobs/mobile-typing-jobs-work-from-home/';
    device.append(link);
  }
 }
 for(const b of tabs)b.onclick=()=>{filter(b);emit(routes)};
 equipment.onchange=()=>{filter(tabs.find(b=>b.getAttribute('aria-pressed')==='true'));emit(routes)};
 filter(tabs[0]);
}
function setup(id,score){
 const form=by(id);
 if(!form)return;
 const out=form.querySelector('[role=status]');
 function clear(){
  out.replaceChildren();out.className='';
  form.querySelectorAll('.ws-feedback').forEach(el=>el.textContent='');
  form.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
 }
 form.addEventListener('input',clear);
 form.addEventListener('reset',clear);
 form.onsubmit=e=>{
  e.preventDefault();clear();
  if(score(form,out))emit(form);
  if(out.getBoundingClientRect().top>innerHeight-95)out.scrollIntoView({block:'start'});
 };
}
function feedback(el,valid,reason){
 el.setAttribute('aria-invalid',String(!valid));
 return valid?'':reason;
}
setup('entry-trial',(form,out)=>{
 const slips=[...form.querySelectorAll('fieldset')];
 let score=0,total=0,ready=0;
 slips.forEach((slip,i)=>{
   const {ref,amount}=slip.dataset;
   const repeated=slips.filter(x=>x.dataset.ref===ref).length>1;
   const checks=[
    feedback(field(form,'id'+i),val(form,'id'+i)===ref,'Copy all four digits including the zeros.'),
    feedback(field(form,'amount'+i),Number(val(form,'amount'+i))===Number(amount),'Check the amount against the source.'),
    feedback(field(form,'status'+i),val(form,'status'+i)===(repeated?'Hold':'Ready'),repeated?'Flag both copies of the repeated ID.':'This ID occurs only once.')
   ].filter(Boolean);
   score+=3-checks.length;
   slip.querySelector('small').textContent=checks.join(' ')||'All three fields match.';
   total+=Number(amount);if(!repeated)ready+=Number(amount);
 });
 report(out,score+' / 9 fields correct',score<9?'Review the marked fields above and check again.':'All rows retained. Ready '+money(ready)+' · Held '+money(total-ready)+' · Source '+money(total)+'.',score===9);
 if(score===9)sample(out,'invoice-review','Invoice review',[
  ['Source and decisions',slips.map((s,i)=>'Slip '+(i+1)+' · '+s.querySelector('legend').textContent.split(' · ')[1]+' · '+val(form,'id'+i)+' · '+money(+val(form,'amount'+i))+' · '+val(form,'status'+i)).join('\n')],
  ['Reconciliation',money(ready)+' ready + '+money(total-ready)+' held = '+money(total)],
  ['Handover','Both Pune lines share reference 0041. I kept both pending review. Please check the original slips and confirm whether a second invoice was issued.']
 ]);
 return score===9;
});
setup('entry-pay',(form,out)=>{
 const [rate,rows,reject,cost,minutes,revision]=['rate','rows','reject','cost','minutes','revision'].map(k=>Number(val(form,k)));
 if(reject>rows){
  report(out,'Check the row counts','Rejected rows cannot exceed submitted rows.',false);
  field(form,'reject').setAttribute('aria-invalid','true');return false;
 }
 const accepted=rows-reject,gross=accepted*Math.round(rate*100)/100,net=(Math.round(gross*100)-Math.round(cost*100))/100;
 report(out,money(net*60/(minutes+revision))+' per hour after costs',accepted+' accepted × '+money(rate)+' = '+money(gross)+'. After '+money(cost)+' in costs, '+money(net)+' remains for '+(minutes+revision)+' minutes. '+(net<0?'This batch costs more than it pays.':revision?'Without correction time, the same payment would yield '+money(net*60/minutes)+' per hour.':'Add revision time if the client asks for changes.'),true);
 return true;
});
const dispatch=by('dispatch-sample');
if(dispatch){
 const lines=[...dispatch.querySelectorAll('.ws-line')];
 const swap=()=>{
   lines[3].querySelector('span').textContent=val(dispatch,'version')==='revised'?'00424-X':'00418-X';
   lines.forEach(l=>l.querySelector('select').value='');
   field(dispatch,'note').value='';field(dispatch,'approved').value='';
 };
 field(dispatch,'version').onchange=swap;
 dispatch.addEventListener('reset',()=>setTimeout(swap,0));
 setup('dispatch-sample',(form,out)=>{
  const ids=lines.map(l=>l.querySelector('span').textContent);
  let ready=0,all=0,score=0;
  const records=[],holds=[];
  lines.forEach((line,i)=>{
    const id=ids[i],amount=Number(line.dataset.paise);
    const hold=ids.indexOf(id)!==ids.lastIndexOf(id);
    const select=line.querySelector('select');
    const hint=feedback(select,select.value===(hold?'Hold':'Ready'),hold?'This ID occurs twice.':'This ID is unique.');
    line.querySelector('.ws-feedback').textContent=hint;
    if(!hint)score++;
    if(!hold)ready+=amount;else holds.push(i+6);
    all+=amount;
    records.push((i+6)+' · '+id+' · '+line.querySelector('small').textContent+' = '+money(amount/100)+' · '+select.value);
  });
  const totalOK=Math.round(Number(val(form,'approved'))*100)===ready;
  feedback(field(form,'approved'),totalOK,'');
  const note=val(form,'note');
  if(!totalOK||score<8||note.length<15){
    report(out,score+' / 8 decisions correct · '+(totalOK?'Total matches':'Review total'),
     [score<8?'Check the highlighted rows.':'',!totalOK?'Add quantity × rate for the ready rows only.':'',note.length<15?'Add a handover of at least 15 characters.':''].filter(Boolean).join(' '),false);return false;
  }
  const summary=(8-holds.length)+' ready · '+money(ready/100)+' + '+money((all-ready)/100)+' held = '+money(all/100);
  report(out,'8 / 8 decisions and total correct','Review your note before exporting. '+(holds.length?'Mention 00418-X and ask whether two parcels exist.':'Mention the confirmed correction to row 9.'),true);
  sample(out,holds.length?'dispatch-original':'dispatch-revised','Dispatch review · '+(holds.length?'Original register':'Corrected register'),[
    ['Batch summary',summary],['Checked register',records.join('\n')],
    ['Exceptions',holds.length?'Rows '+holds.join(' and ')+' · repeated booking 00418-X. Both retained.':'No repeated IDs after confirmation of 00424-X on row 9.'],
    ['Shift handover',note]
  ]);return true;
 });
}
setup('caption-sample',(form,out)=>{
 const checks=[
  ['product','Journal','Use the product name from the price list.'],
  ['unit','Pages','Check the difference between a page and a sheet.'],
  ['one',95,'Review the single price.'],['bundle',260,'Use the pack price rather than multiplying by three.']
 ];
 const hints=checks.map(([key,value,tip])=>feedback(field(form,key),(typeof value==='number'?Number(val(form,key)):val(form,key))===value,tip)).filter(Boolean);
 const slot=val(form,'slot');
 if(hints.length||!slot){
  report(out,(4-hints.length)+' / 4 catalogue fields correct',hints.join(' ')+(!slot?' Add a time slot.':''),false);return false;
 }
 const intro=val(form,'pitch')==='return'?'I am returning to paid work and have refreshed my catalogue checking skills.':'I am applying for my first catalogue assignment.';
 report(out,'4 / 4 catalogue fields correct','Review the two captions. Keep your note separate from the customer-facing copy.',true);
 sample(out,'catalogue-sample','A5 journal · Catalogue review',[
  ['Single item','A5 journal · 80 pages · ₹95 each'],['Three-pack','A5 journals · 80 pages each · ₹260 per pack of three'],
  ['Review note','The supplier specifies 80 pages per journal. Three singles cost ₹285. The pack is ₹25 cheaper.'],
  ['Application draft','Hello, '+intro+' I am available '+slot+' IST. In this practice assignment I checked the unit and the pack price against an approved list. Can you confirm the batch size, delivery format and deadline for corrections?']
 ]);return true;
});
const board=by('entry-opportunities');
if(board){
 for(const tab of board.querySelectorAll('[data-lead]'))tab.onclick=()=>{
  for(const other of board.querySelectorAll('[data-lead]'))other.setAttribute('aria-pressed',String(other===tab));
  for(const card of board.querySelectorAll('[data-role]'))card.hidden=tab.dataset.lead!=='all'&&tab.dataset.lead!==card.dataset.role;
 };
}
const library=by('entry-library');
if(library){
 const sets=JSON.parse(by('entry-case-data').textContent);
 const form=by('entry-exercises'),selector=field(form,'batch'),fields=by('sheet-fields');
 const status=form.querySelector('[role=status]'),exports=by('sheet-export'),next=by('sheet-next');
 const cache=new Map(),size=5;
 let task,state,start;
 const key=()=> 'jobe3.practice.v1.'+task.id;
 function save(){
  cache.set(key(),state);
  try{localStorage.setItem(key(),JSON.stringify(state));}catch{}
 }
 function correct(i,j){
  const answer=task.rows[i][j+3],given=state.values[i][j].trim();
  if(typeof answer==='number')return /^-?(?:\d+\.?\d*|\.\d+)$/.test(given)&&Number(given)===answer;
  return task.id==='cleanup'&&j===0?state.values[i][j]===answer:given.toLowerCase()===answer.toLowerCase();
 }
 function progress(){
  const done=state.passed.filter(Boolean).length;
  by('sheet-count').textContent=done+' / '+task.rows.length+' rows correct';
  const bar=form.querySelector('progress');bar.max=task.rows.length;bar.value=done;
  for(const o of selector.options){
   const i=Number(o.value);
   o.textContent=(i+8)+'–'+(i+7+size)+(state.passed.slice(i,i+size).every(Boolean)?' ✓':'');
  }
 }
 function render(){
  start=Number(selector.value);state.start=start;save();
  status.replaceChildren();exports.replaceChildren();status.className='';
  fields.replaceChildren();next.disabled=start+size>=task.rows.length;
  for(let i=start;i<start+size;i++){
   const group=node('fieldset'),row=task.rows[i];
   group.append(node('legend','Row '+(i+8)+' in Excel'));
   const source=node('div','','sheet-given');
   row.slice(0,3).forEach((value,j)=>{
    const p=node('div');p.append(node('small',task.heads[j]),node('b',value));source.append(p);
   });
   group.append(source);
   const inputRow=node('div','','ws-grid');
   for(let j=0;j<2;j++){
    const label=node('label',task.heads[3+j]),input=node('input');
    input.name='v'+i+'-'+j;input.value=state.values[i][j];input.maxLength=80;
    if(typeof row[j+3]==='number'&&task.id!=='logistics')input.inputMode='decimal';
    input.oninput=()=>{
     state.values[i][j]=input.value;state.passed[i]=false;save();progress();
     input.removeAttribute('aria-invalid');group.querySelector('small.feedback').textContent='';
     status.replaceChildren();status.className='';exports.replaceChildren();
    };
    label.append(input);inputRow.append(label);
   }
   group.append(inputRow,node('small','','feedback'));fields.append(group);
  }
  progress();
 }
 function loadCase(scroll){
  const id=location.hash.slice('#practice-'.length);
  task=sets.find(c=>c.id===id)||sets[0];
  for(const a of library.querySelectorAll('[data-case]')){
   const selected=a.dataset.case===task.id;
   a.setAttribute('aria-current',String(selected));by('practice-'+a.dataset.case).hidden=!selected;
  }
  state=cache.get(key());
  if(!state)try{state=JSON.parse(localStorage.getItem(key()));}catch{}
  if(!state||!Array.isArray(state.values)||state.values.length!==task.rows.length||
     !state.values.every(v=>Array.isArray(v)&&v.length===2&&v.every(x=>typeof x==='string'))){
   state={values:task.rows.map(()=>['','']),start:0};
  }
  state.passed=task.rows.map((r,i)=>Boolean(state.passed?.[i]&&correct(i,0)&&correct(i,1)));
  selector.replaceChildren();
  for(let i=0;i<task.rows.length;i+=size)selector.add(new Option('',i));
  if(Number.isInteger(state.start)&&state.start%size===0&&task.rows[state.start])selector.value=state.start;
  const table=node('table');
  for(const [i,row] of [task.heads,...task.rows].entries()){
   const tr=table.insertRow();tr.append(node('th',i?i+7:'Row'));
   row.slice(0,3).forEach(v=>tr.append(node(i?'td':'th',v)));
  }
  form.querySelector('.sheet-source').replaceChildren(table);
  form.querySelector('details').open=false;
  form.hidden=false;render();
  if(scroll)by('practice-'+task.id).scrollIntoView({block:'start'});
 }
 selector.onchange=render;
 next.onclick=()=>{selector.selectedIndex++;render();selector.scrollIntoView({block:'center'});};
 by('sheet-reset').onclick=()=>{
  if(!confirm('Clear the five rows on screen? Your other rows will stay saved.'))return;
  for(let i=start;i<start+size;i++){state.values[i]=['',''];state.passed[i]=false;}
  render();
 };
 form.onsubmit=e=>{
  e.preventDefault();
  let score=0;
  for(let i=start;i<start+size;i++){
   const notes=[];
   for(let j=0;j<2;j++){
    const input=field(form,'v'+i+'-'+j),ok=correct(i,j);
    input.setAttribute('aria-invalid',String(!ok));
    if(ok)score++;
    else notes.push(task.heads[3+j]+' should be '+task.rows[i][3+j]+'. '+task.tips[j]);
   }
   state.passed[i]=!notes.length;
   fields.children[i-start].querySelector('.feedback').textContent=notes.join(' ')||'Both fields are correct.';
  }
  save();progress();exports.replaceChildren();
  report(status,score+' / 10 fields correct',score===10?'You can now export this practice sample.':'Review the notes under each row and try again.',score===10);
  if(score===10){
   const done=task.rows.filter((r,i)=>state.passed[i]);
   const current=task.rows.slice(start,start+size);
   const ordered=[...current,...done.filter(r=>!current.includes(r))];
   const lines=ordered.map(r=>r.slice(0,3).join(' / ')+'   →   '+r.slice(3).join(' / '));
   sample(exports,task.id+'-sample',task.title+' / Excel rows '+(start+8)+' to '+(start+12),[
    ['Assignment',task.task],['Results',task.heads.join(' / ')],
    ...lines.slice(0,5).map((v,i)=>['Example '+(i+1),v]),
    ['Scope','This extract shows the current five rows. The CSV includes all '+done.length+' checked rows.']
   ]);
   const csv=node('button','Save all checked rows (CSV)');csv.type='button';
   csv.onclick=()=>download(task.id+'-practice.csv',[task.heads,...done].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n'));
   exports.append(csv);
   if(done.length===task.rows.length&&!state.finished){state.finished=true;save();emit(form);}
  }
  status.focus();
 };
 window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#practice-'))loadCase(true);});
 loadCase(location.hash.startsWith('#practice-'));
}
})();
