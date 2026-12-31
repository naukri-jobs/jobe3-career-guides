(()=>{const isList=false;
const el=id=>document.getElementById('dv-'+id),pick=el('pick'),done=new Set();
const root=el('panel').closest('section'),labels=Array.from(pick.options,o=>o.text);
let index=-1;
function clear(){
 el('feed').textContent='';el('answer').replaceChildren()
}
function progress(){
 el('score').textContent=done.size+' / 10 solved';
 labels.forEach((label,i)=>pick.options[i].text=(done.has(i-1)?'\u2713 ':'')+label);
 el('next').textContent=index!==9?'Next exercise \u2192':done.size===10?'Review from start':'Next unsolved'
}
function solution(){el('answer').replaceChildren(document.querySelector('#worked-q'+(index+1)+' .wash').cloneNode(true))}
function go(n){
 index=n;pick.value=n;clear();progress();
 el('task').textContent=n<0?(isList?'Try renaming Pune to Mumbai. Check which orders need review.':'Test 20, 21 and 2.5 units. Then change the alert to Warning.'):document.querySelector('#worked-q'+(n+1)+' summary').textContent;
 el('begin').hidden=n>=0;el('grade').hidden=n<0;el('prev').disabled=n<=0;
 lab.reset(n)
}
function dropdown(){
 const presets=[['Delhi','Pune','Surat'],['New','Packed','Sent']];
 const defaults=presets.map(r=>[...r,r[0],r[1]]);
 let source,orders,col,issue;
 const norm=s=>s.trim().toLowerCase();
 function preview(){
  clear();
  const items=source[col].map(s=>s.trim()),lower=items.map(norm);
  issue=items.some(s=>!s)?'Fill the empty option or remove it.':new Set(lower).size!==items.length?'Use a different label for each option.':'';
  const letter=col?'G':'F',target=col?'C':'B';
  el('ref').textContent=issue||'=$'+letter+'$2:$'+letter+'$'+(items.length+1);
  el('literal').textContent=issue?'Fix the source to resume the preview.':items.some(s=>/[,;]/.test(s))?'Keep a cell range for labels containing commas or semicolons.':'Typed list (comma locale)  '+items.join(',');
  el('copy').disabled=!!issue;
  el('add').disabled=items.length>=5;
  const box=el('orders');box.replaceChildren();
  orders[col].forEach((value,i)=>{
   const line=document.createElement('div'),tag=document.createElement('label'),sel=document.createElement('select'),status=document.createElement('b');
   line.className='row';tag.textContent=target+(i+2);const code=document.createElement('small');code.textContent='O-'+(101+i);tag.append(code);sel.id='dv-order-'+i;tag.htmlFor=sel.id;
   sel.setAttribute('aria-label',target+(i+2)+' Order O-'+(101+i));
   const stale=!lower.includes(norm(value));
   if(stale){const opt=new Option(value,value);opt.disabled=true;sel.add(opt)}
   for(const v of items)sel.add(new Option(v,v));
   sel.value=stale?value:items[lower.indexOf(norm(value))];sel.disabled=!!issue;
   status.textContent=issue?'Wait':stale?'Review':'OK';line.classList.toggle('alert',stale);
   sel.onchange=()=>{orders[col][i]=sel.value;preview();el('order-'+i).focus({preventScroll:true})};
   line.append(tag,sel,status);box.append(line)
  })
 }
 function render(focus){
  if(index<0)el('task').textContent=col?'Try renaming Packed to Ready. Check which orders need review.':'Try renaming Pune to Mumbai. Check which orders need review.';
  const box=el('items'),src=source[col];box.replaceChildren();
  src.forEach((v,i)=>{
   const cell=(col?'G':'F')+(i+2),line=document.createElement('div'),tag=document.createElement('label'),input=document.createElement('input');
   line.className='source';input.value=v;input.maxLength=32;input.id='dv-item-'+i;tag.htmlFor=input.id;tag.textContent=cell;
   input.oninput=()=>{src[i]=input.value;preview()};
   line.append(tag,input);
   for(const [delta,title,mark] of [[-1,'Move up','\u2191'],[1,'Move down','\u2193'],[0,'Remove','\u00d7']]){
    const b=document.createElement('button');b.textContent=mark;b.type='button';b.setAttribute('aria-label',title+' '+cell);b.title=title;
    b.disabled=delta?src[i+delta]===undefined:src.length===1;
    b.onclick=()=>{if(delta)[src[i],src[i+delta]]=[src[i+delta],src[i]];else src.splice(i,1);render(Math.min(i+delta,src.length-1))};
    line.append(b)
   }
   box.append(line)
  });
  preview();if(focus!==undefined)el('item-'+focus).focus({preventScroll:true})
 }
 el('add').onclick=()=>{source[col].push('');render(source[col].length-1)};
 el('col').onchange=()=>{col=+el('col').value;render()};
 el('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText(el('ref').textContent);el('copy').textContent='Copied'}
  catch{window.getSelection().selectAllChildren(el('ref'));el('copy').textContent='Selected'}
  setTimeout(()=>el('copy').textContent='Copy source',1500)
 };
 function reset(n){
  source=presets.map(r=>r.slice());orders=defaults.map(r=>r.slice());col=Number(n>=5&&n<=8);el('col').value=col;render()
 }
 function check(n){
  if(issue)return issue;
  const desired=Number(n>=5&&n<=8);
  if(col!==desired)return 'Select the '+(desired?'Stage':'City')+' menu.';
  const expected=presets[col].slice(),records=defaults[col].slice();
  switch(n){
   case 0:records[0]='Surat';break;
   case 1:expected.push('Jaipur');records[0]='Jaipur';break;
   case 2:expected.unshift(expected.pop());break;
   case 3:expected[1]='Mumbai';break;
   case 4:expected.pop();records[2]='Pune';break;
   case 5:records[0]='Sent';break;
   case 6:expected.splice(1,0,'Review');break;
   case 7:expected[1]=records[1]=records[4]='Ready';break;
   case 8:expected.pop();break;
   case 9:records[3]='Pune';records[4]='Delhi'
  }
  for(let c=0;c<2;c++){
   const aim=c===col?expected:presets[c],want=c===col?records:defaults[c];
   const name=c?'Stage':'City';
   if(source[c].length!==aim.length)return name+' should have '+aim.length+' options.';
   const pos=aim.findIndex((x,k)=>norm(x)!==norm(source[c][k]));
   if(pos>=0)return 'Check the label and order at '+(c?'G':'F')+(pos+2)+'.';
   const j=want.findIndex((x,k)=>norm(x)!==norm(orders[c][k]));
   if(j>=0)return 'Check '+(c?'C':'B')+(j+2)+' on order O-'+(101+j)+'. Only change the requested orders.'
  }
 }
 return {reset,check}
}
function validation(){
 const fields=[
  ['Whole number',1,20,'number',['1','20','21','2.5'],'Only complete packs count.'],
  ['Decimal',0,0.15,'number',['0.15','15%','16%','15'],'Type 15% or 0.15. A bare 15 is treated as the number 15 in this model. Limits use decimals.'],
  ['Date','2026-04-01','2026-04-30','date',['2026-04-01','2026-04-30','2026-05-01'],'Use calendar dates without a time.'],
  ['Text length',6,null,'number',['001204','1204','ABC123'],'Exact character count, including spaces. The workbook uses Text format.'],
  ['Custom',null,null,null,['4101','4102','4103','1000'],'A2 holds 4101 and A3 holds 4102. Test a unique four-digit whole number in A4.']
 ];
 const map=[0,0,0,1,1,2,2,3,4,4],rule=el('rule'),style=el('style'),val=el('value'),lo=el('min'),hi=el('max');
 let r,trial,saved;
 const text=()=>r===3?val.value:val.value.trim();
 function result(msg,bad){
  el('alert').className=msg?'wash'+(bad?' warn':''):'';
  el('alert').textContent=msg;
  el('saved').textContent='Current cell  '+(saved===undefined?'(empty)':saved)
 }
 function resetTrial(){clear();trial=null;el('override').hidden=true;result('',false)}
 function bounds(){
  if(r===4)return [1000,9999];
  const a=r===2?lo.value:lo.valueAsNumber,b=r===2?hi.value:hi.valueAsNumber;
  if(!lo.value||!lo.validity.valid||r!==3&&(!hi.value||!hi.validity.valid||a>b))return null;
  if(r===3)return Number.isInteger(a)&&a>0&&a<=70?[a,a]:null;
  if(r===0&&(!Number.isInteger(a)||!Number.isInteger(b)))return null;
  return [a,b]
 }
 function draw(){
  resetTrial();const limits=bounds();
  el('type').textContent=fields[r][0]+' / '+style.value;
  el('fx').textContent=!limits?'Check limits. Use valid endpoints in order.':r===4?'=AND(ISNUMBER(A4),A4=INT(A4),A4>=1000,A4<=9999,COUNTIF($A$2:$A$6,A4)=1)':r===3?'Equal to '+limits[0]:'Between '+limits[0]+' and '+limits[1];
  el('run').disabled=!limits
 }
 function configure(){
  if(index<0)el('task').textContent=['Test 20, 21 and 2.5 units. Then change the alert to Warning.','Compare 15%, 16% and 0.15. Try keeping a value with a Warning alert.','Test the last day of April and the first day of May.','Compare 001204 and 1204. Then try ABC123.','Try both an existing ID and a new four-digit number.'][+rule.value];
  r=+rule.value;const [name,a,b,t,samples,note]=fields[r];saved=undefined;
  el('bounds').classList.toggle('date-range',r===2);
  el('bounds').hidden=r===4;el('high').hidden=r===3;el('label').textContent=r===3?'Length (1 to 70)':'Minimum';
  lo.type=hi.type=t||'number';lo.step=hi.step=r===1?'any':'1';lo.value=a??'';hi.value=b??'';
  val.type=r===2?'date':'text';val.value='';val.placeholder=samples[0];el('note').textContent=note;
  el('demos').replaceChildren();
  for(const ex of samples){
   const b=document.createElement('button');b.type='button';b.textContent=ex;b.onclick=()=>{val.value=ex;run()};el('demos').append(b)
  }
  draw()
 }
 function run(){
  resetTrial();
  const limits=bounds(),x=text();if(!limits)return;
  if(!x){result('Enter a value first. Blank cells are outside this simulation.',true);return}
  const [a,b]=limits;
  const v=r===2?x:r===3?Array.from(x).length:/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)%?$/.test(x)?(x.endsWith('%')&&r===1?Number(x.slice(0,-1))/100:Number(x)):NaN;
  let why='';
  if(typeof v==='number'&&!Number.isFinite(v))why='A numeric value is required.';
  else if((r===0||r===4)&&!Number.isInteger(v))why='Use a whole number.';
  else if(r===4&&[4101,4102].includes(v))why='That ID is already used. COUNTIF would return 2.';
  else if(r===3&&v!==a)why='Found '+v+' characters. The rule requires '+a+'.';
  else if(v<a||v>b)why=v+' is outside '+a+' to '+b+'.';
  trial={x,v,a,b,state:!why?'accepted':style.value==='Stop'?'blocked':'pending'};
  if(!why){saved=x;result('Accepted. '+(r===3?v+' characters.':r===4?'Unique ID.':v+' is within the limits.'),false)}
  else if(style.value==='Stop')result('Blocked. '+why,true);
  else{
   result(style.value+'. '+why+' Keep this exception?',true);
   el('override').hidden=false;el('no').hidden=style.value!=='Warning';
   el('yes').textContent=(style.value==='Warning'?'Yes':'OK')+' / Keep value'
  }
 }
 el('yes').onclick=()=>{if(trial?.state!=='pending')return;clear();saved=trial.x;trial.state='kept';el('override').hidden=true;result('Kept by override. The value still fails validation.',true)};
 el('no').onclick=()=>{resetTrial();val.focus()};
 el('cancel').onclick=()=>{resetTrial();val.value=saved??'';result('Cancelled. Previous cell value retained.',false)};
 val.oninput=resetTrial;val.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run()}};
 rule.onchange=configure;lo.oninput=hi.oninput=style.onchange=draw;el('run').onclick=run;
 function reset(i){rule.value=map[i]??0;style.value='Stop';configure()}
 function check(i){
  if(r!==map[i])return 'Choose the field named in the question.';
  if(!trial)return 'Test an entry first.';
  const {a,b,x,v,state}=trial;
  if(i===2?(a!==5||b!==30):r!==4&&(a!==fields[r][1]||b!==(fields[r][2]??a)))return 'Check both limits. Reset example restores the original rule.';
  if(style.value!==(i===4?'Warning':'Stop'))return 'Check the error alert style.';
  const target=[20,2.5,5,0.15,0.16,'2026-04-30','2026-05-01',6,4101,1000][i];
  if(v!==target||i===3&&!x.endsWith('%')||i===7&&x!=='001204')return 'Check the requested value, including units or leading zeros.';
  if(state!==(i===4?'kept':[1,6,8].includes(i)?'blocked':'accepted'))return 'Complete the alert decision before checking.'
 }
 return {reset,check}
}
const lab=isList?dropdown():validation();
pick.onchange=()=>go(+pick.value);el('begin').onclick=()=>go(0);el('reset').onclick=()=>go(index);
el('prev').onclick=()=>{go(index-1);el('task').focus()};
el('next').onclick=()=>{go(index<9?index+1:done.size===10?0:Array.from({length:10},(_,i)=>i).find(i=>!done.has(i)));el('task').focus()};
el('show').onclick=()=>{clear();solution()};
el('check').onclick=()=>{
 clear();const err=lab.check(index);
 el('feed').classList.toggle('warn',!!err);
 if(err){el('feed').textContent=err;return}
 const fresh=!done.has(index);done.add(index);progress();
 el('feed').textContent=done.size===10?'All 10 solved. Try the workbook in Excel.':'Correct. Compare your work with the explanation below.';
 solution();if(fresh&&done.size===10)root.dispatchEvent(new Event('practice-finish'))
};
root.querySelectorAll('[data-dv]').forEach(a=>a.onclick=()=>go(+a.dataset.dv));
function deepLink(){
 if(/^#worked-q(?:10|[1-9])$/.test(location.hash)){
  const step=document.getElementById(location.hash.slice(1));step.open=true;step.scrollIntoView({block:'start'})
 }
}
window.addEventListener('hashchange',deepLink);
el('panel').hidden=false;go(-1);deepLink();
})();