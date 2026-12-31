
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
const {tasks,rows}={"rows":[["INV-21","Pune",12,6200,"Open"],["INV-22","Delhi",14,5000,"Paid"],["INV-23","Pune",15,2400,"Open"],["INV-21","Pune",12,6200,"Open"],["INV-24","Delhi",17,5000,"Open"],["INV-25","Pune",null,7500,"Open"],["INV-26","Delhi",13,4800,"Open"],["INV-27","Delhi",18,9200,"Paid"]],"tasks":[["Duplicate IDs","Highlight every copy of a repeated invoice ID. Skip empty IDs.","A2:A9","=AND($A2\u003C\u003E\"\",COUNTIF($A$2:$A$9,$A2)\u003E1)",[2,5],"COUNTIF scans the same eight IDs for every row. The criterion changes from A2 to A3 and so on. INV-21 occurs twice, so both copies qualify. The first test keeps blank IDs out.","Compare the count over the full, fixed ID range with 1."],["Later copies","Mark only the second and later occurrences of a non-empty ID.","A2:A9","=AND($A2\u003C\u003E\"\",COUNTIF($A$2:$A2,$A2)\u003E1)",[5],"The first end of the range stays at A2. Its other end moves with the current row. Row 2 sees INV-21 once. By row 5 the running count is two. Sorting can change which copy appears first.","Lock the first row of the COUNTIF range. Let its last row move."],["Amount threshold","Highlight amounts at or above the minimum in G3. Include paid records.","D2:D9","=$D2\u003E=$G$3",[2,3,5,6,7,9],"Both amounts of INR 5,000 qualify because the comparison includes equality. Lock both coordinates in $G$3 so every invoice uses the same minimum. Payment status does not enter this rule.","Use \u003E= and an absolute reference to G3."],["Paid rows","Shade the whole record when its status is Paid.","A2:E9","=$E2=\"Paid\"",[3,9],"Column E holds the decision for every cell in the row. The dollar sign keeps E fixed as Excel moves from A to E. The row number changes, so row 9 checks E9.","Use column E as the test for all five columns."],["Overdue rows","Highlight the whole row for open invoices with a recorded due date before G2.","A2:E9","=AND($E2=\"Open\",$C2\u003C\u003E\"\",$C2\u003C$G$2)",[2,5,8],"Rows 2 and 5 are both copies of INV-21. Row 8 is also late. Row 3 has an earlier date but is Paid. Row 7 has no date and row 4 is due today. Three highlighted records represent only two distinct IDs.","Require Open, a non-empty due date and a date strictly before G2."],["Due today","Highlight only the date cell for open invoices due on G2.","C2:C9","=AND($E2=\"Open\",$C2=$G$2)",[4],"G2 holds 15 April 2026. Comparing with = includes that date only. The status test looks two columns to the right of the coloured cell. These dates do not contain times.","Use AND and equality with the fixed review date."],["Next three days","Highlight open due dates after G2 through the third day after G2.","C2:C9","=AND($E2=\"Open\",$C2\u003E$G$2,$C2\u003C=$G$2+3)",[6],"The window runs from 16 to 18 April inclusive. Row 6 is due on 17 April. Row 9 is due on 18 April but is Paid. The strict lower bound leaves today to its own rule.","Use \u003E at the start, \u003C= at the end and add 3 to G2."],["Missing dates","Mark blank due dates on open invoices.","C2:C9","=AND($E2=\"Open\",$C2=\"\")",[7],"The two quotation marks test for an empty value. INV-25 needs a date before its age can be calculated. A typed dash would be text and would fail this test.","Compare C2 with empty text and test the status."],["Large open invoices","Shade the whole row if the invoice is Open and its amount meets or exceeds G3.","A2:E9","=AND($E2=\"Open\",$D2\u003E=$G$3)",[2,5,6,7],"This rule combines status and amount. Row 6 counts at exactly INR 5,000. Row 9 exceeds the threshold but has been paid. A missing due date does not affect this particular rule.","Join the test on E with the threshold comparison on D."],["Another cell","Highlight the amount only when the corresponding status is Open.","D2:D9","=$E2=\"Open\"",[2,4,5,6,7,8],"Apply the style to D while reading E. Row 4 qualifies even though INR 2,400 is below the minimum. Changing the amount cannot affect this rule.","The coloured column and the tested column are different."],["Pune follow-up","Highlight the entire row for open invoices assigned to Pune.","A2:E9","=AND($B2=\"Pune\",$E2=\"Open\")",[2,4,5,7],"Lock the desk column B and the status column E. All four Pune rows are open in the original data. The status check still matters when a Pune invoice is paid later.","Test both desk and status, even though every Pune record currently looks open."],["High-value arrears","Shade the row only if it is open, has a date before G2 and meets the G3 minimum. Exclude blanks.","A2:E9","=AND($E2=\"Open\",$C2\u003C\u003E\"\",$C2\u003C$G$2,$D2\u003E=$G$3)",[2,5],"Row 8 is overdue but below the minimum. Row 7 is large but undated. Only the two entries for INV-21 remain. Check the repeated ID before treating the highlighted amounts as two debts.","Start with the overdue rule and add the amount test as a fourth condition."]]};
const by=id=>document.getElementById('cf-'+id),field=by('formula'),table=by('body');
const saved=[],done=new Set(),drafts=tasks.map(()=>({area:'A2:E9',formula:'',tone:'Amber'}));
let index=0,practice=false,editor,live;
const tones=['Amber','Green','Blue','Purple'];
const rule=i=>({formula:tasks[i][3],area:tasks[i][2],tone:tones[i%4]});
function read(){return {formula:field.value.trim(),area:by('area').value,tone:by('tone').value}}
function loadRule(r){
 field.value=r.formula;by('area').value=r.area;by('tone').value=r.tone
}
const serial=day=>Date.UTC(2026,3,day)/86400000+25569;
function cells(records,day,limit){
 const raw={G2:String(serial(day)),G3:String(limit)};
 records.forEach((r,i)=>r.forEach((v,c)=>raw['ABCDE'[c]+(i+2)]=v===null?'':String(c===2?serial(v):v)));
 return raw
}
const baseline=cells(rows,15,5000);
const tests=[baseline,cells(rows,13,4800),cells(rows,16,7000),cells(rows,10,6200),cells(rows,21,5000),
 cells([['X1','Pune',12,5100,'Paid'],['X2','Delhi',18,5000,'Open'],['X3','Pune',null,1000,'Paid'],['X4','Pune',13,5000,'Open'],['X3','Delhi',14,4000,'Open'],['','Delhi',15,8000,'Paid'],['','Pune',18,9000,'Open'],['X3','Pune',19,3000,'Open']],15,5000)];
// Translate relative references from the first cell of Applies to, skipping quoted text.
function compile(source){
 if(!source.startsWith('=')||source.length>230)throw Error('Start with = and enter a rule that returns TRUE or FALSE.');
 const parts=source.replace(/[\u201c\u201d]/g,'"').split(/("[^"]*")/);
 const expr=parts.filter((_,i)=>i%2===0).join('TEXT').toUpperCase().replace(/;/g,',');
 if(expr.includes('"'))throw Error('Close the text with a second double quote.');
 if(/\bTODAY\s*\(/.test(expr))throw Error('Use $G$2 instead of TODAY() in this fixed-date exercise.');
 if(/[^A-Z0-9$).,(=:<>+\-*/\s]/.test(expr)||/,\s*[,)]|\(\s*[,)]/.test(expr))throw Error('Check the arguments and comparison signs.');
 if(/\b[A-Z]+\s*\(/g.test(expr.replace(/\b(?:COUNTIF|AND|OR)\s*\(/g,'(')))throw Error('This preview supports AND, OR and COUNTIF. Use a comparison for a simple test.');
 if(expr.replace(/\$?[A-G]\$?[2-9]\b/g,'').includes('$'))throw Error('Use $ before the column letter or row number, as in $E2 or $G$2.');
 const prepared=parts.map((part,i)=>i%2?part:part.toUpperCase().replaceAll(';',','));
 return (dr,dc)=>prepared.map((part,i)=>i%2?part:part.replace(/(\$?)([A-Z])(\$?)(\d+)/g,(_,cx,col,rx,num)=>{
  const c=col.charCodeAt(0)+(cx?0:dc),r=Number(num)+(rx?0:dr);
  if(c>71||r>9||r<2)throw Error('A reference moved outside the practice cells. Check the $ locks on columns, ranges and settings.');
  return String.fromCharCode(c)+r
 })).join('')
}
function evaluate(r,data){
 const fn=compile(r.formula),start='ABCDE'.indexOf(r.area[0]),end='ABCDE'.indexOf(r.area[3]);
 const keys=new Set();
 const raw={...data};
 for(let i=0;i<8;i++)for(let c=start;c<=end;c++){
  const id='ABCDE'[c]+(i+2);
  raw.H1=fn(i,c-start);
  const val=calculateSheet(raw)('H1');
  if(val==='#REF!')throw Error('At '+id+' the test points outside the sheet. Lock the test column with $ and use $G$2 or $G$3 for settings.');
  if(val!=='TRUE'&&val!=='FALSE')throw Error('At '+id+' the rule must return TRUE or FALSE. Check the comparison, quotes and brackets.');
  if(val==='TRUE')keys.add(id)
 }
 return keys
}
function resetMessage(text='',good=false){
 by('feedback').classList.toggle('cf-error',!good);by('feedback').textContent=text;by('lesson').replaceChildren()
}
// Report the same relative references and fill precedence used in the preview.
let selected=null;
function inspectCell(active,data,message){
 const panel=by('trace');panel.replaceChildren();panel.hidden=!selected;
 if(!selected)return;
 const tr=selected.parentElement.parentElement,row=tr.sectionRowIndex+2,col=selected.parentElement.cellIndex-1;
 const key='ABCDE'[col]+row;
 const label=document.createElement('strong');
 label.textContent=key+' / '+(selected.parentElement.dataset.tone||'No fill');
 panel.append(label);
 if(message){panel.append(' / '+message);return}
 const rules=practice?[]:saved.slice();
 if(active.formula)rules.unshift(active);
 let winner=false;
 rules.forEach((r,n)=>{
  const line=document.createElement('div');
  const prefix=(n===0&&active.formula?'Preview':'Rule '+(n+(active.formula?0:1)))+' / '+r.tone;
  const delta=col-'ABCDE'.indexOf(r.area[0]);
  if(delta<0||'ABCDE'.indexOf(r.area[3])<col)line.textContent=prefix+' / Outside '+r.area;
  else{
   const fx=compile(r.formula)(row-2,delta);
   const ok=calculateSheet({...data,H1:fx})('H1')==='TRUE';
   line.textContent=prefix+(ok?winner?' / TRUE, lower priority':' / TRUE, fill applied':' / FALSE');
   const code=document.createElement('code');code.textContent=fx;line.append(code);
   if(ok)winner=true
  }
  panel.append(line)
 });
 if(!rules.length)panel.append(' / Enter a rule to inspect its references.')
}
const cellButtons=[];
for(const tr of table.rows){
 for(let j=1;j<=5;j++){
  const td=tr.cells[j],b=document.createElement('button'),n=cellButtons.length;
  cellButtons.push(b);
  b.type='button';b.textContent=td.textContent;b.tabIndex=n===0?0:-1;
  b.setAttribute('aria-label','Inspect '+'ABCDE'[j-1]+(tr.sectionRowIndex+2)+' / '+(b.textContent==='\u2014'?'blank':b.textContent));
  b.setAttribute('aria-pressed','false');
  b.onclick=()=>{
   if(selected)selected.setAttribute('aria-pressed','false');
   cellButtons.forEach(x=>x.tabIndex=x===b?0:-1);
   selected=selected===b?null:b;
   b.setAttribute('aria-pressed',String(!!selected));preview()
  };
  b.onkeydown=e=>{
   const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key];
   if(delta&&cellButtons[n+delta]){e.preventDefault();cellButtons[n+delta].focus();cellButtons[n+delta].click()}
  };
  td.replaceChildren(b)
 }
}
function preview(){
 const data=practice?baseline:cells(rows,+by('date').value,by('limit').valueAsNumber);
 const active=read(),fills=new Map(),hits=new Set();
 let message='';
 live=null;
 try{
  if(!practice&&(!by('limit').value||!by('limit').validity.valid))throw Error('Enter a whole minimum from 0 to 999999.');
  for(const r of (practice?[]:saved).slice().reverse())for(const key of evaluate(r,data))fills.set(key,r.tone)
  if(active.formula)live=evaluate(active,data);
 }catch(e){message=e.message}
 if(live)for(const key of live)fills.set(key,active.tone);
 Array.from(table.rows).forEach((tr,i)=>{
  for(let j=0;j<5;j++){
   const td=tr.cells[j+1],key='ABCDE'[j]+(i+2);
   if(fills.has(key)){td.dataset.tone=fills.get(key);hits.add(i+2);td.title=key+' / '+fills.get(key)}
   else{delete td.dataset.tone;td.title=key}
  }
 });
 inspectCell(active,data,message);
 by('status').classList.toggle('cf-error',!!message);
 by('status').textContent=message||(!active.formula&&!fills.size?(practice?'Enter a rule to preview your answer.':'Choose a preset or type a formula.'):
  (live&&saved.length&&!practice?'Preview matches '+live.size+' cells. ':'')+fills.size+' highlighted cells'+(hits.size?' in '+(hits.size===1?'row ':'rows ')+[...hits].join(', '):'')+'.');
 by('add').disabled=!live||!!message||saved.length>=6;
 by('copy').disabled=!active.formula;
}
function stack(){
 const list=by('list');list.replaceChildren();
 saved.forEach((r,i)=>{
  const box=document.createElement('div');box.className='cf-item';box.dataset.tone=r.tone;
  const strong=document.createElement('strong');strong.textContent=(i+1)+'. '+r.area+' / '+r.tone;
  const code=document.createElement('code');code.textContent=r.formula;
  const copy=document.createElement('button');copy.className='wg-copy';copy.type='button';copy.textContent='Copy formula';
  const actions=document.createElement('div');actions.className='cf-flex';
  function add(title,handler,disabled=false){
   const b=document.createElement('button');b.type='button';b.textContent=title;b.disabled=disabled;
   b.setAttribute('aria-label',title+' rule '+(i+1));b.onclick=()=>{handler();stack();preview()};
   actions.append(b)
  }
  add('Move up',()=>{[saved[i-1],saved[i]]=[r,saved[i-1]]},i===0);
  add('Move down',()=>{[saved[i],saved[i+1]]=[saved[i+1],r]},i===saved.length-1);
  add('Edit',()=>{saved.splice(i,1);loadRule(r);by('preset').value='';field.focus()});
  add('Remove',()=>saved.splice(i,1));
  box.append(strong,code,copy,actions);list.append(box)
 });
 if(saved.length===6)list.append('Six active rules. Remove a rule before adding another.')
}
function clearDraft(){
 by('preset').value='';loadRule({area:'A2:E9',tone:'Amber',formula:''})
}
by('add').onclick=()=>{if(live&&saved.length<6){saved.unshift(read());clearDraft();stack();preview()}};
by('example').onclick=()=>{
 saved.splice(0,saved.length,rule(4),rule(3),rule(2));
 saved[1].tone='Green';clearDraft();stack();preview()
};
function reset(){
 saved.length=0;by('date').value='15';by('limit').value='5000';by('preset').value='4';loadRule(rule(4));stack();preview()
}
by('reset').onclick=reset;
by('preset').add(new Option('Custom formula',''));
tasks.forEach(([name],i)=>{by('preset').add(new Option((i+1)+'. '+name,i));by('pick').add(new Option(name,i))});
by('preset').onchange=()=>{if(by('preset').value==='')clearDraft();else loadRule(rule(+by('preset').value));preview()};
by('date').onchange=by('limit').oninput=preview;
by('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(field.value);by('copy').textContent='Copied'}
 catch{field.select();by('copy').textContent='Selected for copying'}
 setTimeout(()=>by('copy').textContent='Copy formula',1600)
};
function score(){
 by('score').textContent=done.size+' / '+tasks.length+' solved';
 tasks.forEach(([name],i)=>by('pick').options[i].text=(done.has(i)?'\u2713 ':'')+(i+1)+'. '+name);
 by('next').textContent=index<tasks.length-1?'Next question \u2192':done.size===tasks.length?'Review from start':'Next unsolved';
}
function question(i){
 index=i;by('pick').value=i;by('task').textContent=tasks[i][1];by('prev').disabled=i===0;
 loadRule(drafts[i]);score();resetMessage();preview()
}
function mode(quiz,i=index){
 if(!practice&&quiz)editor=read();
 if(practice&&!quiz)loadRule(editor);
 practice=quiz;
 for(const id of ['settings','design','stack'])by(id).hidden=quiz;
 for(const id of ['practice','test'])by(id).hidden=!quiz;
 by('build').setAttribute('aria-pressed',String(!quiz));by('quiz').setAttribute('aria-pressed',String(quiz));
 if(quiz)question(i);else preview()
}
by('build').onclick=()=>mode(false);by('quiz').onclick=()=>mode(true);
by('pick').onchange=()=>question(+by('pick').value);
by('prev').onclick=()=>question(index-1);
by('next').onclick=()=>question(index<tasks.length-1?index+1:done.size===tasks.length?0:tasks.findIndex((_,i)=>!done.has(i)));
function reveal(){
 by('lesson').replaceChildren(document.querySelector('#worked-q'+(index+1)+' .wg-step').cloneNode(true))
}
by('hint').onclick=()=>resetMessage(tasks[index][6],true);
by('show').onclick=()=>{resetMessage('Worked answer. Try the rule above to check your result.',true);reveal()};
tasks.forEach((_,i)=>document.querySelectorAll('#worked-q'+(i+1)+' a[href="#cf-lab"]').forEach(a=>a.addEventListener('click',()=>mode(true,i))));
by('form').noValidate=true;
by('form').onsubmit=e=>{
 e.preventDefault();
 if(!practice)return;
 const r=read(),t=tasks[index];
 if(r.area!==t[2])return resetMessage('Choose '+t[2]+' in Applies to. '+t[1]);
 if(!r.formula)return resetMessage('Type a formula starting with = or try Hint.');
 try{
  for(const data of tests){
   const expected=evaluate(rule(index),data),actual=evaluate(r,data);
   const missed=[...expected].find(k=>!actual.has(k)),extra=[...actual].find(k=>!expected.has(k));
   if(missed||extra)return resetMessage((data===baseline?(missed?missed+' should be highlighted. ':extra+' should be clear. '):'The original sheet matches, but the rule fails with different settings or records. ')+t[6])
  }
 }catch(err){return resetMessage(err.message)}
 const first=!done.has(index);done.add(index);score();
 const all=done.size===tasks.length;
 resetMessage(all?'All 12 solved. Try the priority example in Rule editor.':'Correct across all six checks. Compare your rule with the worked answer.',true);
 reveal();
 if(first&&all)by('lab').dispatchEvent(new Event('practice-finish'))
};
function changed(){
 if(practice){drafts[index]=read();resetMessage()}
 else by('preset').value='';
 preview()
}
by('area').onchange=field.oninput=changed;
by('tone').onchange=()=>{if(practice)drafts[index]=read();preview()};
for(const label of ['AND(','COUNTIF(','$C2','$E2','$G$2','$G$3','$','"',',','=', '<','>',')','Clear']){
 const b=document.createElement('button');b.type='button';b.textContent=label;
 b.onclick=()=>{
  if(label==='Clear')field.value='';
  else field.setRangeText((!field.value&&label!=='='?'=':'')+label,field.selectionStart,field.selectionEnd,'end');
  field.focus({preventScroll:true});changed()
 };
 by('tools').append(b)
}
by('controls').hidden=by('editor').hidden=false;
reset();
})();
