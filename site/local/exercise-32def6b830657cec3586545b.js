
(()=>{
// Small, bounded evaluator for the training sheets and analyst interview. No script evaluation.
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
const tasks=[[20,"Pass","Standard",2,"Ship","=IF(AND(B2\u003E=20,C2=\"Pass\"),\"Ship\",\"Hold\")","Return Ship if there are at least 20 units and QC is Pass. Otherwise return Hold.","Both tests must pass. At 20 units, \u003E=20 is TRUE. C2 also passes, so IF takes its first label. Using \u003E20 would hold this order by mistake.","Put both comparisons inside AND. Include exactly 20."],[12,"Hold","Rush",1,"Alert","=IF(OR(D3=\"Rush\",E3\u003E=4),\"Alert\",\"Wait\")","Return Alert for a Rush order or a wait of at least 4 hours. Otherwise return Wait.","Rush alone triggers the alert. The one-hour wait fails the second test, but OR only needs one TRUE. This alert does not authorise dispatch.","OR needs at least one TRUE. QC is irrelevant for this alert."],[30,"Pass","Rush",3,"Review","=IF(AND(B4\u003E=20,C4=\"Pass\",E4\u003C=2),\"Ready\",\"Review\")","Return Ready for at least 20 units, QC Pass and a wait of at most 2 hours. Otherwise return Review.","The first two tests pass. Three hours exceeds the two-hour cap. AND returns FALSE even though the order is Rush. The service column is outside this rule.","Use three arguments in AND. At most means \u003C=."],[8,"Hold","Rush",6,"Hold","=IF(AND(C5=\"Pass\",OR(D5=\"Rush\",E5\u003E=4)),\"Fast\",\"Hold\")","Return Fast only when QC is Pass and either service is Rush or the wait is at least 4 hours. Otherwise return Hold.","OR returns TRUE because both urgency tests pass. The outer AND still requires QC. A held order cannot go to Fast, even after six hours.","Put OR inside AND so neither urgency test can bypass QC."],[18,"Pass","Standard",4,"Priority","=IF(OR(AND(D6=\"Rush\",B6\u003E=20),AND(C6=\"Pass\",E6\u003E=4)),\"Priority\",\"Normal\")","Return Priority for either a Rush order of at least 20 units or a QC Pass with a wait of at least 4 hours. Otherwise return Normal.","Route one fails on service and size. Route two passes because four hours meets the threshold and QC is Pass. Put each complete route in its own AND.","Use OR with two AND groups. Each group represents a different route."],[50,"Pass","Standard",0,"Large","=IF(B7\u003E=50,\"Large\",IF(B7\u003E=20,\"Medium\",\"Small\"))","Classify at least 50 units as Large, 20 to 49 as Medium and fewer than 20 as Small.","Fifty satisfies both lower bounds. The first TRUE decides the label. Test 50 first or the Medium branch will absorb every Large order.","Start at the highest threshold. Put the second IF in the false branch."],[19,"Pass","Rush",2,"Outside","=IF(AND(B8\u003E=20,B8\u003C=49),\"Inside\",\"Outside\")","Return Inside for 20 through 49 units inclusive. Otherwise return Outside.","Nineteen is below the lower bound. Both boundaries matter. Writing 20\u003C=B8\u003C=49 does not express this two-part interval in Excel.","Compare B8 twice and join the comparisons with AND."],[21,"","Rush",7,"Missing","=IF(C9=\"\",\"Missing\",IF(C9=\"Pass\",\"Ship\",\"Hold\"))","Return Missing for an empty QC cell, Ship for Pass and Hold for any other recorded QC value.","C9 is empty. Test it before applying the Pass rule so an unchecked order stays distinct from a recorded Hold. A space is a character and needs cleaning.","Compare C9 with two double quotes first."],[25,"Pass","Standard",0,"New","=IF(E10=0,\"New\",IF(E10\u003E=4,\"Overdue\",\"Waiting\"))","Return New at zero hours, Overdue at 4 hours or more and Waiting for all other positive waits.","Zero is a recorded waiting time. The first branch labels it New. Waits of one to three hours reach the final branch. Four is already Overdue.","Separate zero first. The second IF only sees positive waits in this log."],[40,"Hold","Standard",4,"Escalate","=IF(AND(C11\u003C\u003E\"Pass\",E11\u003E=4),\"Escalate\",\"Monitor\")","Return Escalate when QC is anything other than Pass, including blank, and the wait is at least 4 hours. Otherwise return Monitor.","The \u003C\u003E operator means not equal. Hold differs from Pass, and four hours is included. Testing only for Hold would miss an empty QC cell at four hours.","Use \u003C\u003E with a quoted label. A blank is also different from Pass."],[10,"Pass","Rush",1,50,"=IF(AND(D12=\"Rush\",C12=\"Pass\"),B12*5,0)","Budget 5 minutes per unit if service is Rush and QC is Pass. Otherwise return the number 0.","Both conditions are TRUE. Multiply ten units by five to return 50 minutes. Leave the arithmetic and zero unquoted so the result remains numeric.","Put the multiplication in the true branch and numeric zero in the false branch."],[22,"Pass","Standard",5,"Escalate","=IF(C13=\"\",\"Missing\",IF(C13\u003C\u003E\"Pass\",\"Hold\",IF(OR(D13=\"Rush\",E13\u003E=4),\"Escalate\",\"Queue\")))","Return Missing for blank QC and Hold for any other non-Pass value. For Pass orders, return Escalate if Rush or waiting at least 4 hours, otherwise Queue.","First exclude the blank and Hold cases. The remaining order has passed QC. Standard service fails the Rush test, but five hours is enough to escalate. Check a Rush order on Hold to test the order of the branches.","Test missing QC, then non-Pass. Evaluate urgency only after those two checks."]];
const el=id=>document.getElementById('if-'+id),input=el('formula');
const names=['AND','OR','Three tests','AND with OR','Two routes','Nested IF','Between','Blank cells','Zero hours','Not equal','Minutes','Final review'];
const done=new Set(),drafts=tasks.map(()=>'');
let i=0;
function experiment(){
 const b=Number(el('units').value)>=20,c=el('qc').value==='Pass';
 el('logic').textContent='Units '+(b?'pass':'fail')+', QC '+(c?'passes':'fails')+'. AND returns '+(b&&c?'Ship':'Hold')+'. OR returns '+(b||c?'Ship':'Hold')+'.'
}
el('units').onchange=el('qc').onchange=experiment;experiment();
function insert(token){
 if(input.value.length-(input.selectionEnd-input.selectionStart)+token.length>input.maxLength)return;
 input.setRangeText(token,input.selectionStart,input.selectionEnd,'end');
 input.dispatchEvent(new Event('input',{bubbles:true}));input.focus({preventScroll:true})
}
for(const token of ['IF(','AND(','OR(','(',')',',','"','=','>=','<=','<>','*']){
 const key=document.createElement('button');
 key.type='button';key.textContent=token;key.onclick=()=>insert(!input.value.trim()&&token==='IF('?'=IF(':token);
 el('keys').append(key)
}
function status(){
 el('score').textContent=done.size+' / '+tasks.length+' solved';
 el('fill').style.width=(100*done.size/tasks.length)+'%';
 names.forEach((name,k)=>el('pick').options[k].textContent=(done.has(k)?'\u2713 ':'')+(k+1)+'. '+name);
 el('next').textContent=i<tasks.length-1?'Next question \u2192':done.size===tasks.length?'Start again':'Find unsolved'
}
function note(s,ok=false){
 el('note').textContent=s;el('note').classList.toggle('good',ok);el('work').replaceChildren()
}
function solution(){
 el('work').replaceChildren(document.querySelector('#worked-q'+(i+1)+' .wg-step').cloneNode(true))
}
function show(idx){
 i=idx;el('pick').value=String(i);el('prev').disabled=!i;
 el('rule').textContent=tasks[i][6];el('cell').textContent='Formula for F'+(i+2);
 const cells=el('record');cells.replaceChildren();
 ['Units','QC','Service','Hours'].forEach((label,j)=>{
  const item=document.createElement('button'),name=document.createElement('span'),value=document.createElement('b');
  name.textContent='BCDE'[j]+(i+2)+' / '+label;value.textContent=tasks[i][j]===''?'(blank)':tasks[i][j];
  item.type='button';item.onclick=()=>insert('BCDE'[j]+(i+2));
  item.append(name,value);cells.append(item)
 });
 input.value=drafts[i];note(done.has(i)?'Solved earlier. Check again after editing.':'',done.has(i));status()
}
names.forEach((name,k)=>el('pick').add(new Option(name,k)));
el('pick').onchange=()=>show(Number(el('pick').value));
el('prev').onclick=()=>{show(i-1);el('pick').scrollIntoView({block:'center'})};
el('next').onclick=()=>{
 if(i<tasks.length-1)show(i+1);
 else if(done.size<tasks.length)show(tasks.findIndex((t,k)=>!done.has(k)));
 else if(confirm('Clear all 12 answers and start again?')){done.clear();drafts.fill('');show(0)}
 else return;
 el('pick').scrollIntoView({block:'center'})
};
input.oninput=()=>{drafts[i]=input.value;note('')};
input.onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();el('form').requestSubmit()}};
el('hint').onclick=()=>note(tasks[i][8]);
el('answer').onclick=()=>{note('Worked example for F'+(i+2)+'. Check your own formula to earn credit.');solution()};
// Validate the subset taught here before sending it to the site's bounded worksheet calculator.
function diagnose(f,n){
 const skeleton=f.replace(/"[^"]*"/g,'#').toUpperCase();
 if(!/^=\s*IF\s*\(/.test(skeleton))return 'Begin with =IF( and return both possible results. A label on its own cannot test a rule.';
 if(skeleton.includes('"'))return 'Close each text label with a double quote.';
 const refs=skeleton.match(/[A-Z]+\d+/g)||[];
 if(!refs.length||refs.some(ref=>!['B','C','D','E'].includes(ref[0])||ref.slice(1)!==String(n)))return 'Use cells B'+n+' through E'+n+' for this question. The formula goes in F'+n+'.';
 if(i===10&&/"\s*\d+(\.\d+)?\s*"/.test(f))return 'Return minutes as a number. Remove quotation marks around numeric results.';
 if(/[:,(]\s*[,)]|[:&]/.test(skeleton))return 'Use a separate comparison for each condition. Check for an empty argument.';
 let last='';const stack=[];
 for(const [token] of skeleton.matchAll(/[A-Z]+\d*|\(|\)|,/g)){
  if(token==='(')stack.push({fn:last,count:1});
  if(token===','&&stack.length)stack.at(-1).count++;
  if(token===')'){
   const part=stack.pop();
   if(!part)return 'There is an extra closing parenthesis.';
   if(part.fn==='IF'&&part.count!==3)return 'Each IF needs a test, a result for TRUE and a result for FALSE.'
  }
  last=token
 }
 if(stack.length)return 'Close the remaining parentheses before checking.';
 if((skeleton.match(/[A-Z]+(?=\s*\()/g)||[]).some(x=>!['IF','AND','OR'].includes(x)))return 'Use IF, AND and OR in this exercise. Other Excel functions are outside this checker.'
}
function run(f,values,n){
 const cells={F1:f};
 for(let j=0;j<4;j++)cells['BCDE'[j]+n]=String(values[j]);
 return calculateSheet(cells)('F1')
}
function* samples(){
 for(const units of [19,20,21,49,50,51,1])
 for(const qc of ['Pass','Hold',''])
 for(const service of ['Standard','Rush'])
 for(const hours of [0,1,2,3,4,5])yield [units,qc,service,hours]
}
el('form').onsubmit=e=>{
 e.preventDefault();
 const n=i+2,t=tasks[i],f=input.value.trim().replace(/[\u201c\u201d]/g,'"').replace(/"[^"]*"|[;$]/g,x=>x===';'?',':x==='$'?'':x);
 if(f.length>220)return note('Keep the formula under 220 characters.');
 drafts[i]=input.value;const error=diagnose(f,n);if(error)return note(error);
 const actual=run(f,t,n);
 if(actual.startsWith('#'))return note('Check the formula. Use double quotes around text, a single = for equality and parentheses around each function.');
 if(actual.toLowerCase()!==String(t[4]).toLowerCase())return note('F'+n+' returned '+(actual||'a blank')+'. Expected '+t[4]+'. '+t[8]);
 for(const row of samples()){
  const want=run(t[5],row,n),got=run(f,row,n);
  if(got.toLowerCase()!==want.toLowerCase())return note('This row works. Try '+row[0]+' units, QC '+(row[1]||'blank')+', '+row[2]+', '+row[3]+' h. Your rule returns '+(got||'a blank')+'. Expected '+want+'. '+t[8])
 }
 const first=!done.has(i);
 done.add(i);status();
 const complete=done.size===tasks.length;
 note((complete?'All 12 solved. ':'Correct. ')+'F'+n+' returns '+actual+'. Your rule also passed 252 test orders.',true);
 solution();
 if(first&&complete)el('lab').dispatchEvent(new Event('practice-finish'))
};
show(0);el('live').hidden=false
})();
