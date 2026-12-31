(()=>{// Small, bounded evaluator for the training sheets and analyst interview. No script evaluation.
function calculateSheet(raw,book=null,current=0){
 const sheets=book||[raw];
 const cache=new Map(),visiting=new Set(),fail=(s='#VALUE!')=>{throw Error(s)};
 const numeric=x=>{if(typeof x==='boolean')return +x;if(x===''||x==null)return 0;return Number.isFinite(+x)?+x:fail()};
 const upper=x=>String(x).toUpperCase(),flat=x=>[x].flat(3);
 function compare(a,op,b){
  if(typeof a==='string'&&typeof b==='string'){a=upper(a);b=upper(b)}
  return {'=':a===b,'<>':a!==b,'<':a<b,'>':a>b,'<=':a<=b,'>=':a>=b}[op]
 }
 function criterion(a,b){
  const [,op,target]=String(b).match(/^(<>|>=|<=|>|<|=)?(.*)$/s);
  return compare(a,op||'=',typeof a==='number'&&target!==''&&isFinite(target)?+target:target)
 }
 const sum=r=>r.reduce((a,b)=>a+b,0),mean=r=>r.length?sum(r)/r.length:fail('#DIV/0!');
 const day=v=>{const d=Date.parse(v+'T00:00:00Z');return isFinite(d)&&new Date(d).toISOString().slice(0,10)===v?d/86400000:fail()};
 const iso=d=>new Date(d*86400000).toISOString().slice(0,10),weekday=d=>((d+3)%7+7)%7+1;
 function call(fn,args){
  const [a,b,c,d,e]=args,nums=flat(args).filter(x=>typeof x==='number'),sorted=nums.slice().sort((x,y)=>x-y);
  const ix=(v,l)=>flat(l).findIndex(x=>compare(x,'=',v));
  switch(fn){
   case 'ABS':return Math.abs(numeric(a));
   case 'SMALL':return flat(a).filter(x=>typeof x==='number').sort((x,y)=>x-y)[numeric(b)-1]??fail('#NUM!');
   case 'YEAR':return new Date(day(a)*86400000).getUTCFullYear();
   case 'DAY':return new Date(day(a)*86400000).getUTCDate();
   case 'CONCAT':return flat(args).join('').slice(0,512);
   case 'SUM':return sum(nums);
   case 'AVERAGE':return mean(nums);
   case 'MIN':return sorted[0]??0;
   case 'MAX':return sorted.at(-1)??0;
   case 'COUNT':return nums.length;
   case 'COUNTA':return flat(args).filter(x=>x!=='').length;
   case 'MEDIAN':return mean(sorted.slice(Math.floor((nums.length-1)/2),Math.floor(nums.length/2)+1));
   case 'LARGE':return sorted[nums.length-b]??fail('#NUM!');
   case 'ROUND':{const m=10**numeric(b);return Math.sign(a)*Math.round((Math.abs(a)+Number.EPSILON)*m)/m}
   case 'IF':return a?b:c;
   case 'OR':return flat(args).some(Boolean);
   case 'AND':return flat(args).every(Boolean);
   case 'SUMIF':case 'COUNTIF':case 'AVERAGEIF':case 'SUMIFS':case 'COUNTIFS':{
    const multi=fn.endsWith('S'),count=fn.startsWith('COUNT');
    const values=flat(multi?a:c??a),pairs=multi?args.slice(count?0:1):[a,b];
    if(!pairs.length||pairs.length%2)fail();
    let filtered=values;
    const tests=[];
    for(let i=0;i<pairs.length;i+=2){const column=flat(pairs[i]);if(column.length!==values.length)fail();tests.push([column,pairs[i+1]])}
    filtered=values.filter((_,i)=>tests.every(([col,v])=>criterion(col[i],v)));
    if(count)return filtered.length;
    const n=filtered.filter(x=>typeof x==='number');return fn==='AVERAGEIF'?mean(n):sum(n)
   }
   case 'MATCH':if(c!==0)fail('#MODE!');return ix(a,b)<0?fail('#N/A'):ix(a,b)+1;
   case 'INDEX':return a[b-1]?.[(c??1)-1]??fail('#REF!');
   case 'VLOOKUP':if(d!==false&&d!==0)fail('#MODE!');return (b.find(r=>compare(r[0],'=',a))??fail('#N/A'))[c-1]??fail('#REF!');
   case 'XLOOKUP':if(e&&e!==0)fail('#MODE!');return ix(a,b)<0?(d??fail('#N/A')):flat(c)[ix(a,b)]??fail('#REF!');
   case 'TRIM':return String(a).trim().replace(/ +/g,' ');
   case 'UPPER':return upper(a);
   case 'LOWER':return String(a).toLowerCase();
   case 'PROPER':return String(a).toLowerCase().replace(/\b[a-z]/g,x=>upper(x));
   case 'LEN':return String(a).length;
   case 'LEFT':return String(a).slice(0,b??1);
   case 'RIGHT':return b===0?'':String(a).slice(-(b??1));
   case 'SUBSTITUTE':if(String(a).length*Math.max(1,String(c).length)>40000)fail();return b===''?a:String(a).split(String(b)).join(String(c));
   case 'DAYS':return day(a)-day(b);
   case 'MONTH':return new Date(day(a)*86400000).getUTCMonth()+1;
   case 'WEEKDAY':return b===2?weekday(day(a)):weekday(day(a))%7+1;
   case 'EOMONTH':{const dt=new Date(day(a)*86400000);dt.setUTCMonth(dt.getUTCMonth()+1+Math.trunc(numeric(b)),0);return iso(dt/86400000)}
   case 'NETWORKDAYS':{let x=day(a),y=day(b),n=0;if(Math.abs(x-y)>3660)fail('#NUM!');for(let z=Math.min(x,y);z<=Math.max(x,y);z++)if(weekday(z)<6)n++;return x>y?-n:n}
   case 'WORKDAY':{let x=day(a),n=Math.trunc(numeric(b));if(Math.abs(n)>3660)fail('#NUM!');while(n){x+=Math.sign(n);if(weekday(x)<6)n-=Math.sign(n)}return iso(x)}
   default:fail('#NAME?')
  }
 }
 function parse(s,sheet){
  const tokens=s.trim().slice(1).replace(/[\u201c\u201d]/g,'"').split(/("[^"]*")/).map((p,i)=>i%2?p:p.replace(/\$/g,'').replace(/;/g,',').toUpperCase()).join('').match(/"(?:[^"]|"")*"|[A-Z]+[0-9]*|(?:\d+\.?\d*|\.\d+)|<>|>=|<=|[^\s]/g)||[];
  let i=0;
  const take=x=>tokens[i]===x&&++i,need=x=>take(x)||fail('#FORMULA!');
  function atom(){
   if(take('-'))return -numeric(atom());
   if(take('(')){const n=expr();need(')');return n}
   let v=tokens[i++]??fail('#FORMULA!');
   let source=sheet;
   if(take('!')){
    source=['SUMMARY','SALES','RETURNS'].indexOf(v);
    if(!book||!sheets[source])fail('#REF!');
    v=tokens[i++];if(!/^[A-E][1-6]$/.test(v))fail('#REF!')
   }
   if(v.startsWith('"')&&v.length>=2)return v.slice(1,-1).replace(/""/g,'"');
   if(!isNaN(+v))return +v;
   if(v==='TRUE'||v==='FALSE')return v==='TRUE';
   if(/^[A-Z]+\d+$/.test(v)){
    if(!take(':'))return cell(v,source);
    const end=tokens[i++];if(!Object.hasOwn(sheets[source],v)||!Object.hasOwn(sheets[source],end))fail('#REF!');
    const a=[];for(let r=Number(v.slice(1));r<=Number(end.slice(1));r++){const line=[];for(let j=v.charCodeAt(0);j<=end.charCodeAt(0);j++)line.push(cell(String.fromCharCode(j)+r,source));a.push(line)}
    return a
   }
   need('(');const args=[];
   if(!take(')')){do{args.push(tokens[i]===','?undefined:expr())}while(take(','));need(')')}
   const result=call(v,args);if(typeof result==='string'&&result.length>512)fail();return result
  }
  const precedence={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4};
  function expr(min=1){
   let a=atom();
   while(precedence[tokens[i]]>=min){
    const op=tokens[i++],b=expr(precedence[op]+1);
    if(precedence[op]===1)a=compare(a,op,b);
    else if(op==='&'){a=String(a)+String(b);if(a.length>512)fail()}
    else{const x=numeric(a),y=numeric(b);a=op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:y?x/y:fail('#DIV/0!')}
   }
   return a
  }
  const result=expr();if(i!==tokens.length||Array.isArray(result))fail('#FORMULA!');return result
 }
 function cell(address,sheet=current){const id=sheet+":"+address;
  if(!Object.hasOwn(sheets[sheet],address))fail('#REF!');
  if(visiting.has(id))fail('#CYCLE!');
  if(cache.has(id)){const value=cache.get(id);if(value instanceof Error)throw value;return value}
  visiting.add(id);
  try{const s=sheets[sheet][address],value=s.trim().startsWith('=')?parse(s,sheet):/^-?\d+(\.\d+)?$/.test(s)?Number(s):s;
   if(typeof value==='number'&&!isFinite(value))fail('#NUM!');
   cache.set(id,value);return value
  }catch(e){cache.set(id,e);throw e}finally{visiting.delete(id)}
 }
 return id=>{try{const v=cell(id);return typeof v==='boolean'?upper(v):typeof v==='number'?String(+v.toPrecision(12)):String(v??'')}catch(e){return e.message.startsWith('#')?e.message:'#VALUE!'}}
}
const $=id=>document.getElementById('da-'+id);
const lab=document.getElementById('analyst-lab'), mock=document.getElementById('analyst-mock');
const {orders,refunds,tasks,round}=JSON.parse($('data').textContent);
const fields=new Map([...lab.querySelectorAll('[data-cell]')].map(el=>[el.dataset.cell,el]));
const base={}, solution={},groups=[], owner={};
for(const [rows,start] of [[orders,5],[refunds,18]]){
 rows.forEach((row,i)=>row.forEach((value,j)=>base[String.fromCharCode(66+j)+(start+i)]=String(value)));
}
function shift(formula,delta){
 return formula.replace(/"[^"]*"|(\$?[A-Z]+)(\$?)(\d+)/gi,(token,col,fixed,row)=>
   !col||fixed?token:col+(Number(row)+delta));
}
tasks.forEach(([address,name,formula],i)=>{
 const cells=i<2?orders.slice(1).map((_,n)=>address[0]+(6+n)):[address];
 groups.push(cells);
 cells.forEach((id,j)=>{owner[id]=i;solution[id]=shift(formula,j)});
});
const cases=[base,{...base,C10:'W1',E7:'1440',E14:'840',D12:'Web',D13:'Store',D19:'95',D21:'90',D22:'120',E24:'Paid'},
 {...base,C9:'W2',D10:'Store',D14:'Web',E6:'520',E10:'950',C19:'O01',D19:'130',C20:'O10',C21:'O10',D20:'230',D22:'270',E21:'Pending',C24:'O04',E24:'Paid'}];
const keys=cases.map(source=>calculateSheet({...source,...solution}));
const same=(a,b)=>a!==''&&Number.isFinite(+a)&&Math.abs(+a-Number(b))<0.000001;
const storageKey='jobe3.analyst.v1';
let active='F6',done=[],finished=false;
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(Object.fromEntries([...fields].map(([id,el])=>[id,el.value]))))}catch{}
}
try{
 const saved=JSON.parse(localStorage.getItem(storageKey));
 for(const [id,el] of fields)if(typeof saved?.[id]==='string')el.value=saved[id].slice(0,240);
}catch{}
function select(id,focus=false){
 fields.get(active).classList.remove('da-current');
 active=id;
 const field=fields.get(id);
 field.classList.add('da-current');
 if($('formula').value!==field.value)$('formula').value=field.value;
 $('formula').setAttribute('aria-label','Formula for '+id);
 const i=owner[id];
 $('picker').value=tasks[i][0];
 $('ref').textContent=id;
 $('tip').textContent=tasks[i][3];
 $('explain').href='#da-answer-'+(i+1);
 $('fill').hidden=i>=2;
 $('fill').textContent='Fill down '+id[0]+'6:'+id[0]+'15';
 $('msg').textContent=field.value.trim() ? field.nextElementSibling.textContent+' · '+field.title : '';
 if(focus){
   const field=focus==='bar'?$('formula'):fields.get(id);
   field.focus({preventScroll:true});
   field.scrollIntoView({block:'center',inline:'center'});
   field.select();
 }
}
function grade(edited){
 const input=Object.fromEntries([...fields].map(([id,el])=>[id,el.value.trim()]));
 const trials=cases.map(source=>calculateSheet({...source,...input}));
 const passed=new Set();
 for(const [id,el] of fields){
   const expr=input[id],value=trials[0](id);
   let error='';
   if(!expr)error='Enter a formula.';
   else if(!expr.startsWith('=')||!/[a-z]\$?\d/i.test(expr))error='Use = and a cell reference.';
   else if(value.startsWith('#'))error=value+' Check the formula and its references.';
   else if(!same(value,keys[0](id)))error='Check the range, filters and inputs.';
   else if(trials.some((calc,k)=>!same(calc(id),keys[k](id))))error='This matches once. Check references against changing orders.';
   else passed.add(id);
   const shown=!expr?'':isFinite(+value)&&value!==''?(+value).toLocaleString('en-IN',{style:['D36','D37'].includes(id)?'percent':'decimal',maximumFractionDigits:2}):value;
   el.title=!expr?'':error||'Correct';
   el.setAttribute('aria-invalid',String(!!expr&&!!error));
   el.nextElementSibling.textContent=expr?(error?'Retry · ':'✓ ')+shown:'';
   el.nextElementSibling.title=el.title;
 }
 done=groups.map(ids=>ids.every(id=>passed.has(id)));
 const score=done.filter(Boolean).length;
 $('progress').value=score;
 $('score').textContent=score+' / 14 correct';
 $('card').textContent='';
 select(active);
 if($('mark').disabled && $('total').textContent){
   $('total').textContent=$('total').textContent.split('correct.')[0]+'correct. '+$('score').textContent+' in Excel. Read the sample responses above.';
 }
 if(edited){
   save();
   if(score===14&&!finished){finished=true;lab.dispatchEvent(new Event('practice-finish'));showScore()}
 }
}
function showScore(){
 const missed=tasks.filter((_,i)=>!done[i]).map(t=>t[0]);
 $('card').textContent=missed.length?$('score').textContent+'. Revisit '+missed.join(', ')+'. Finish both filled columns before checking the summary.':'14 / 14 correct. W2 net sales fell by ₹400. Now explain the difference in the mock interview.';
}
for(const [id,el] of fields){
 el.addEventListener('focus',()=>select(id));
 el.addEventListener('input',()=>grade(true));
 el.addEventListener('keydown',e=>{
   if(e.key!=='Enter')return;
   e.preventDefault();
   const ids=[...fields.keys()],next=ids[ids.indexOf(id)+1];
   if(next)select(next,true);else{showScore();$('card').scrollIntoView({block:'center'})}
 });
}
$('formula').oninput=e=>{fields.get(active).value=e.target.value;grade(true)};
$('formula').onkeydown=e=>{
 if(e.key!=='Enter')return;
 e.preventDefault();
 if(owner[active]<2)$('fill').click();
 else if(fields.get(active).title!=='Correct')$('formula').select();
 else if(done.every(Boolean))showScore();
 else $('next').click();
};
$('picker').onchange=e=>select(e.target.value,'bar');
$('fill').onclick=()=>{
 const start=active[0]+'6',formula=fields.get(start).value.trim();
 if(!formula.startsWith('=')){select(start,'bar');$('msg').textContent='Start with a formula in '+start+'.';return}
 const ids=groups[owner[start]];
 if(ids.slice(1).some(id=>fields.get(id).value.trim())&&!confirm('Replace the formulas below '+start+'?'))return;
 ids.forEach((id,i)=>fields.get(id).value=shift(formula,i));
 grade(true);
 const misses=ids.filter(id=>fields.get(id).getAttribute('aria-invalid')==='true');
 $('msg').textContent=misses.length?'Review '+misses.join(', ')+'. Lock the refund ranges with $.':'All ten rows are correct.';
};
$('next').onclick=()=>{
 const i=done.findIndex(x=>!x);
 if(i<0){showScore();$('card').scrollIntoView({block:'center'});return}
 select(groups[i].find(id=>fields.get(id).title!=='Correct'),'bar');
};
$('explain').onclick=()=>{document.querySelector($('explain').hash).open=true};
document.querySelectorAll('[data-return]').forEach(a=>a.onclick=e=>{e.preventDefault();select(a.dataset.return,'bar')});
$('review').onclick=showScore;
$('reset').onclick=()=>{
 if(!confirm('Clear all 32 formula cells on this device?'))return;
 fields.forEach(el=>el.value='');finished=false;active='F6';grade(false);save();select('F6','bar');
};
grade(false);
const questions=[...mock.querySelectorAll('fieldset')];
const answers=()=>questions.map(q=>q.querySelector(':checked'));
function count(){$('count').textContent=answers().filter(Boolean).length+' / 6 answered'}
mock.onchange=()=>{count();$('total').textContent=''};
$('mark').onclick=()=>{
 const choices=answers(),first=choices.indexOf(null);
 if(first>=0){$('total').textContent='Answer question '+(first+1)+' first.';questions[first].querySelector('input').focus();return}
 let score=0;
 questions.forEach((q,i)=>{
   const n=round[i][2],pass=+choices[i].value===n;
   if(pass)score++;
   q.querySelectorAll('input').forEach((el,j)=>{el.disabled=true;el.parentElement.classList.toggle('right',j===n);el.parentElement.classList.toggle('wrong',el.checked&&!pass)});
   const model=q.querySelector('.da-model');
   model.hidden=false;
   model.firstElementChild.textContent=pass?'Correct.':'Review the highlighted answer.';
 });
 $('total').textContent=score+' / 6 interview answers correct. '+$('score').textContent+' in Excel. Read the sample responses above.';
 $('mark').disabled=true;
 mock.dispatchEvent(new Event('practice-finish'));
 $('total').scrollIntoView({block:'center'});
};
$('retry').onclick=()=>{
 mock.querySelectorAll('input').forEach(el=>{el.disabled=false;el.checked=false;el.parentElement.classList.remove('right','wrong')});
 mock.querySelectorAll('.da-model').forEach(el=>el.hidden=true);
 $('mark').disabled=false;$('total').textContent='';count();mock.scrollIntoView({block:'start'});
};
count();
})();