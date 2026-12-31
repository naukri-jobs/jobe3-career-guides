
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
const {rates,deals,questions}={"rates":[["SKU","Pune","Delhi","Mumbai"],["BX4",36,40,39],["TP2",105,98,102],["LB7",65,72,68],["PN9",18,20,22],["FL3",88,94,96],["NT6",120,115,118]],"deals":[["SKU","City","Pack","INR","Key"],["LB7","Delhi","Box",680],["BX4","Pune","Box",340],["TP2","Mumbai","Pair",190],["LB7","Pune","Box",610],["PN9","Mumbai","Sample",0],["BX4","Pune","Pair",69],["FL3","Delhi","Box",860],["BX4","Pune","Box",355]],"questions":[["Row position","LB7","Delhi",1,"Find the position of the SKU in the Rates list, starting at 1.","=MATCH(B2,Rates!$A$2:$A$7,0)",3,"Start at A2, not at the column heading. BX4 is first, TP2 second and LB7 third. A4 is the fourth worksheet row but position 3 in the search range.","Use MATCH on Rates column A with 0 as the last argument."],["Column position","NT6","Mumbai",1,"Find the city position within the three price headings.","=MATCH(C3,Rates!$B$1:$D$1,0)",3,"B1 is position 1, C1 is 2 and D1 is 3. Including A1 would shift every price column one place to the right.","Search across B1:D1, excluding the SKU heading."],["One city","TP2","Pune",1,"Look up the Pune unit price. Use the Pune price column as the INDEX range.","=INDEX(Rates!$B$2:$B$7,MATCH(B4,Rates!$A$2:$A$7,0))",105,"MATCH returns 2. The second price in B2:B7 is B3, or INR 105. Both the ID list and the price list start on row 2.","Use one MATCH for the SKU. Return a value from Rates B2:B7."],["Two-way price","LB7","Delhi",1,"Return the unit price using one MATCH for the SKU and one for the city.","=INDEX(Rates!$B$2:$D$7,MATCH(B5,Rates!$A$2:$A$7,0),MATCH(C5,Rates!$B$1:$D$1,0))",72,"The first MATCH gives 3. The second gives 2. Start at B2 and count to the third row and second column inside the price block. C4 contains INR 72.","Use INDEX on B2:D7. Supply the row position before the city position."],["Line total","PN9","Mumbai",12,"Find the unit price, then multiply by the number of units in D6.","=INDEX(Rates!$B$2:$D$7,MATCH(B6,Rates!$A$2:$A$7,0),MATCH(C6,Rates!$B$1:$D$1,0))*D6",264,"PN9 is fourth and Mumbai is third. D5 contains INR 22 per unit. Multiply 22 by 12 to get INR 264. D6 on Practice holds the quantity.","Multiply the complete two-way lookup by the quantity."],["Compare cities","FL3","Delhi",1,"Subtract the Pune unit price from the selected city price for the same SKU.","=INDEX(Rates!$B$2:$D$7,MATCH(B7,Rates!$A$2:$A$7,0),MATCH(C7,Rates!$B$1:$D$1,0))-INDEX(Rates!$B$2:$B$7,MATCH(B7,Rates!$A$2:$A$7,0))",6,"Delhi lists FL3 at INR 94 and Pune lists it at INR 88. Keep the order of subtraction. A negative difference would mean the selected city is cheaper.","Subtract a one-column Pune lookup from your two-way price."],["Three criteria","BX4","Pune","Pair","Find the position of this exact SKU, city and pack in the Deals key list.","=MATCH(B8\u0026\"-\"\u0026C8\u0026\"-\"\u0026D8,Deals!$E$2:$E$9,0)",6,"Join the three inputs in the order used by column E. BX4-Pune-Pair occurs in E7, sixth in E2:E9. A search for BX4 alone would reach the Box price instead.","Build a key with \u0026 and a quoted hyphen between fields, then match it in Deals column E."],["Pack price","LB7","Pune","Box","Return the price for one matching pack. The key is unique.","=INDEX(Deals!$D$2:$D$9,MATCH(B9\u0026\"-\"\u0026C9\u0026\"-\"\u0026D9,Deals!$E$2:$E$9,0))",610,"LB7 also appears in Delhi. The full key selects the fourth deal, D5. INR 610 is the full Box price. Do not multiply it by a unit price.","Use INDEX on Deals D2:D9 with the key position from MATCH."],["Duplicate check","BX4","Pune","Box","Count all matching deals before quoting a price.","=COUNTIF(Deals!$E$2:$E$9,B10\u0026\"-\"\u0026C10\u0026\"-\"\u0026D10)",2,"Rows 3 and 9 both have this key. Their prices are INR 340 and INR 355. An exact MATCH alone would silently select the first one.","Use COUNTIF on the helper keys with all three fields."],["Release rule","BX4","Pune","Box","Return Quote for exactly one match, Missing for none and Review for more than one.","=IF(COUNTIF(Deals!$E$2:$E$9,B11\u0026\"-\"\u0026C11\u0026\"-\"\u0026D11)=1,\"Quote\",IF(COUNTIF(Deals!$E$2:$E$9,B11\u0026\"-\"\u0026C11\u0026\"-\"\u0026D11)=0,\"Missing\",\"Review\"))","Review","Two matches fail both the one-match test and the zero-match test. Review is the only safe label until the price list owner resolves the conflict.","Test the count with IF. Keep the three labels in quotes."],["Missing pack","NT6","Mumbai","Pair","Return Missing when no deal matches and Listed when at least one does.","=IF(COUNTIF(Deals!$E$2:$E$9,B12\u0026\"-\"\u0026C12\u0026\"-\"\u0026D12)=0,\"Missing\",\"Listed\")","Missing","NT6 has a unit price on Rates, but Deals has no matching Pair. The count is zero. A missing contract price does not mean the pack is free.","Count the composite key in Deals, not the SKU in Rates."],["Valid zero","PN9","Mumbai","Sample","Return the numeric price of the matching sample. This key is unique.","=INDEX(Deals!$D$2:$D$9,MATCH(B13\u0026\"-\"\u0026C13\u0026\"-\"\u0026D13,Deals!$E$2:$E$9,0))",0,"The fifth deal matches. D6 is a numeric zero for a sample. A lookup succeeded. Replacing missing prices with zero would hide the difference between this case and Q11.","Use the matching row in Deals column D. Do not type a constant zero."]]};
const mx=id=>document.getElementById('mx-'+id),quiz=document.getElementById('match-quiz'),grid=mx('rates'),list=mx('deals');
let packs=false;
const dealRows=deals.slice(1).map(r=>[...r,r.slice(0,3).join('-')]);
function quote(){
 const sku=mx('sku').value,city=mx('city').value,pack=mx('pack').value;
 const row=rates.findIndex(r=>r[0]===sku),col=rates[0].indexOf(city);
 mx('units').setAttribute('aria-pressed',String(!packs));mx('packs').setAttribute('aria-pressed',String(packs));
 mx('pack-label').hidden=list.hidden=mx('help').hidden=!packs;
 grid.hidden=packs;
 if(!packs){
  Array.from(grid.rows).forEach((tr,j)=>Array.from(tr.cells).forEach((td,k)=>{
   td.className=j===row&&k===col+1?'mx-hit':j===row||k===col+1?'mx-band':''
  }));
  mx('total').textContent='INR '+rates[row][col]+' per unit';
  mx('trace').textContent='MATCH returns row '+row+' and column '+col+' within the price block. INDEX reads Rates!'+'ABCD'[col]+(row+1)+'.';
  mx('fx').textContent='=INDEX(Rates!$B$2:$D$7,MATCH("'+sku+'",Rates!$A$2:$A$7,0),MATCH("'+city+'",Rates!$B$1:$D$1,0))';
  mx('tip').textContent='Select a price in the grid to trace it back to its SKU and city. The formula uses your current selections as text.';
 }else{
  const key=[sku,city,pack].join('-'),hits=[];
  dealRows.forEach((r,j)=>{
   const hit=r[4]===key;
   if(hit)hits.push(j+2);
   for(const td of list.rows[j+1].cells)td.className=hit?'mx-hit':''
  });
  if(hits.length>1)for(const n of hits)for(const td of list.rows[n-1].cells)td.className='mx-warn';
  mx('total').textContent=!hits.length?'Missing pack price':hits.length>1?'Review both prices':'INR '+dealRows[hits[0]-2][3]+' per pack';
  const count='COUNTIF(Deals!$E$2:$E$9,"'+key+'")';
  mx('trace').textContent=key+' / '+(hits.length===1?'One match in row '+hits[0]+'. Read D'+hits[0]+'.':hits.length?'Rows '+hits.join(' and ')+' disagree. Confirm the current offer before quoting.':'No matching row. Leave the quote open.');
  mx('fx').textContent=hits.length===1?'=INDEX(Deals!$D$2:$D$9,MATCH("'+key+'",Deals!$E$2:$E$9,0))':'='+count;
  mx('tip').textContent=hits.length===1?'The exact key occurs once. The formula returns the full pack price, including a valid zero.':'The formula counts matching rows. Only a count of one allows a pack quote.'
 }
}
function choose(sku,city,pack){
 mx('sku').value=sku;mx('city').value=city;
 if(pack)mx('pack').value=pack;
 quote()
}
function makeCell(cell,action,label){
 const button=document.createElement('button');button.type='button';button.textContent=cell.textContent;
 button.setAttribute('aria-label',label);cell.replaceChildren(button);button.onclick=action
}
rates.slice(1).forEach((r,j)=>r.slice(1).forEach((val,k)=>{
 const city=rates[0][k+1];makeCell(grid.rows[j+1].cells[k+2],()=>choose(r[0],city),r[0]+' '+city+' INR '+val)
}));
dealRows.forEach(([sku,city,pack,v],j)=>makeCell(list.rows[j+1].cells[4],()=>choose(sku,city,pack),sku+' '+city+' '+pack+' INR '+v));
mx('units').onclick=()=>{packs=false;quote()};
mx('packs').onclick=()=>{packs=true;quote()};
mx('choices').onchange=quote;choose('LB7','Delhi','Box');
mx('controls').hidden=false;
const field=mx('field'),solved=new Set(),drafts=questions.map(()=>'');
let q=0;
function feedback(text,ok=false){
 mx('result').textContent=text;mx('result').classList.toggle('good',ok);mx('answerbox').replaceChildren()
}
function solution(){mx('answerbox').replaceChildren(document.querySelector('#worked-q'+(q+1)+' .wg-step').cloneNode(true))}
function score(){
 questions.forEach((item,i)=>mx('pick').options[i].textContent=(solved.has(i)?'\u2713 ':'')+(i+1)+'. '+item[0]);
 mx('score').textContent=solved.size+' / '+questions.length+' solved';
 mx('next').textContent=q<questions.length-1?'Next question \u2192':solved.size===questions.length?'Start again':'Find unsolved'
}
function insert(token){
 if(!field.value.trim()&&token.endsWith('('))token='='+token;
 if(field.value.length+token.length-(field.selectionEnd-field.selectionStart)>field.maxLength)return;
 field.setRangeText(token,field.selectionStart,field.selectionEnd,'end');field.dispatchEvent(new Event('input',{bubbles:true}));field.focus({preventScroll:true})
}
function task(i){
 q=i;const n=q+2,t=questions[q],isRate=q<6;
 mx('pick').value=String(q);mx('prev').disabled=q===0;mx('rule').textContent=t[4];
 mx('case').textContent=(isRate?'Rates':'Deals')+'   /   B'+n+' = '+t[1]+'   /   C'+n+' = '+t[2]+'   /   D'+n+' = '+t[3]+(isRate?' units':'');
 mx('cell').textContent='Practice!E'+n;
 const source=isRate?rates:[deals[0],...dealRows];
 const table=document.createElement('table');table.className='mx-grid';
 mx('reference-name').textContent='View '+(isRate?'Rates':'Deals')+' source rows';
 source.forEach((row,index)=>{
  const line=table.insertRow();
  const title=document.createElement('th');title.scope='row';title.textContent=String(index+1);line.append(title);
  for(const col of (isRate?[0,1,2,3]:[4,3])){
   const cell=document.createElement(index?'td':'th');
   if(!index){cell.scope='col';const name=document.createElement('small');name.textContent='ABCDE'[col];cell.append(name)}
   cell.append(String(row[col]));line.append(cell)
  }
 });
 mx('source').replaceChildren(table);
 field.value=drafts[q];feedback(solved.has(q)?'Already solved. You can test another formula.':'',solved.has(q));score();
 const tokens=isRate?['INDEX(','MATCH(','B'+n,'C'+n,'D'+n,'Rates!$A$2:$A$7','Rates!$B$1:$D$1','Rates!$B$2:$D$7','Rates!$B$2:$B$7','*','-']:['INDEX(','MATCH(','COUNTIF(','IF(','B'+n,'C'+n,'D'+n,'&"-"&','1','Deals!$E$2:$E$9','Deals!$D$2:$D$9','"'];
 mx('pad').replaceChildren();
 for(const token of [...tokens,'=',',','0',')']){
  const b=document.createElement('button');b.type='button';b.textContent=token;b.onclick=()=>insert(token);mx('pad').append(b)
 }
 mx('pad').append(clearDraft)
}
function go(i){task(i);quiz.scrollIntoView({block:'start'})}
const clearDraft=document.createElement('button');
clearDraft.type='button';clearDraft.className='mx-clear';clearDraft.textContent='Clear';
clearDraft.onclick=()=>{field.value='';field.dispatchEvent(new Event('input'));field.focus({preventScroll:true})};
document.querySelectorAll('#worked-guide details[id^="worked-q"]').forEach((step,i)=>{
 const link=step.querySelector('a[href="#match-quiz"]');
 if(link){link.textContent='Practise question '+(i+1);link.onclick=()=>task(i)}
});
questions.forEach((_,i)=>mx('pick').add(new Option('',i)));
mx('pick').onchange=()=>task(+mx('pick').value);
mx('prev').onclick=()=>go(q-1);
mx('next').onclick=()=>{
 if(q<questions.length-1)go(q+1);
 else if(solved.size<questions.length)go(questions.findIndex((_,i)=>!solved.has(i)));
 else if(confirm('Clear your answers and restart?')){solved.clear();drafts.fill('');go(0)}
};
field.oninput=()=>{drafts[q]=field.value;feedback('')};
field.onkeydown=e=>{if(e.ctrlKey&&e.key==='Enter'){e.preventDefault();quiz.requestSubmit()}};
mx('hint').onclick=()=>feedback(questions[q][8]);
mx('answer').onclick=()=>{feedback('Check your own formula to mark this question solved.');solution()};
// Map the two small source sheets into the existing single-sheet practice evaluator.
// A:E hold the source, G:I hold the three inputs on the current Practice row.
function compile(source,n,isRate){
 if(!source.startsWith('=')||source.length>300)throw Error('Start your formula with = and use the indicated input cells.');
 const parts=source.replace(/[\u201c\u201d]/g,'"').split(/("[^"]*")/);
 const fn=new Set(),refs=new Set(),stack=[];
 const expr=parts.map((part,k)=>{
  if(k%2)return part;
  const s=part.toUpperCase().replace(/;/g,',').replace(/'/g,'');
  if(/["#]/.test(s))throw Error('Check your double quotes and cell references.');
  const mapped=s.replace(/(?:[A-Z]+!)?\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?/g,token=>{
   const addr=token.replaceAll('$',''),bits=addr.split('!');
   if(bits.length===1){
    const j=['B'+n,'C'+n,'D'+n].indexOf(addr);
    if(j===-1)throw Error('Use Practice row '+n+' for the inputs. Prefix source ranges with '+(isRate?'Rates!':'Deals!'));
    refs.add(j);return 'GHI'[j]+n
   }
   if(bits[0]!== (isRate?'RATES':'DEALS')||!(/^[A-E][1-9](:[A-E][1-9])?$/).test(bits[1]))throw Error('Check the source sheet name and the range boundaries.');
   return bits[1]
  });
  let prev='';
  for(const [t] of mapped.matchAll(/[A-Z]+\d*|[(),]/g)){
   if(t==='('){if(/^[A-Z]+$/.test(prev))fn.add(prev);stack.push({name:prev,argc:1})}
   if(t===','&&stack.length)stack.at(-1).argc++;
   if(t===')'){
    const call=stack.pop();
    if(!call)throw Error('Check the closing parentheses.');
    const arity={INDEX:[2,3],MATCH:[3],IF:[3],COUNTIF:[2]}[call.name];
    if(arity&&!arity.includes(call.argc))throw Error(call.name==='MATCH'?'Supply a lookup value, one range and 0 for an exact match.':'Check the number of arguments in '+call.name+'.')
   }
   prev=t
  }
  return mapped
 }).join('');
 if(stack.length)throw Error('A closing parenthesis is missing.');
 if([...fn].some(f=>!['INDEX','MATCH','COUNTIF','IF'].includes(f)))throw Error('Use INDEX, MATCH, IF or COUNTIF in this exercise.');
 const target=questions[q][5];
 for(const f of ['INDEX','MATCH','COUNTIF'])if(target.includes(f+'(')&&!fn.has(f))throw Error('Use '+f+' for this step. '+questions[q][8]);
 for(let j=0;j<3;j++)if(new RegExp('\\b'+'BCD'[j]+n+'\\b').test(target)&&!refs.has(j))throw Error('Use '+'BCD'[j]+n+' as an input so the rule still works when the request changes.');
 return expr
}
function cases(i){
 const rows=[];
 if(i<6){
  for(const [ri,r] of rates.slice(1).entries())for(const [ci,c] of rates[0].slice(1).entries()){
   if(i===2&&ci!==0)continue;
   for(const qty of i===4?[1,7,12]:[1]){
    const v=r[ci+1];rows.push([r[0],c,qty,[ri+1,ci+1,r[1],v,v*qty,v-r[1]][i]])
   }
  }
 }else{
  for(const [sku] of rates.slice(1))for(const c of rates[0].slice(1))for(const pack of ['Box','Pair','Sample']){
   const hits=dealRows.filter(r=>r[0]===sku&&r[1]===c&&r[2]===pack),count=hits.length;
   if([6,7,11].includes(i)&&count!==1)continue;
   const v=[dealRows.indexOf(hits[0])+1,hits[0]?.[3],count,count===0?'Missing':count===1?'Quote':'Review',count?'Listed':'Missing',hits[0]?.[3]][i-6];
   rows.push([sku,c,pack,v])
  }
 }
 return rows
}
quiz.onsubmit=e=>{
 e.preventDefault();
 const t=questions[q],n=q+2,raw={};
 drafts[q]=field.value;
 try{raw.J1=compile(field.value.trim(),n,q<6)}catch(err){feedback(err.message);return}
 const data=q<6?rates:[deals[0],...dealRows];
 data.forEach((row,k)=>row.forEach((v,j)=>raw['ABCDE'[j]+(k+1)]=String(v)));
 const checks=cases(q);
 for(const [sku,city,size,expected] of [[t[1],t[2],t[3],t[6]],...checks]){
  raw['G'+n]=sku;raw['H'+n]=city;raw['I'+n]=String(size);
  const actual=calculateSheet(raw)('J1');
  if(actual.toUpperCase()!==String(expected).toUpperCase()){
   const why={'#MODE!':'Use 0 at the end of MATCH.','#N/A':'No exact match. Check the key, separators and lookup range.','#REF!':'Check that INDEX starts at the first data cell and that the requested row and column exist.','#FORMULA!':'Check your commas and parentheses.','#NAME?':'Check the function name and put text labels inside double quotes.'};
   feedback('For '+[sku,city,size].join(' / ')+', your result is '+(actual||'blank')+'. Expected '+expected+'. '+(why[actual]||t[8]));return
  }
 }
 const fresh=!solved.has(q);
 solved.add(q);score();feedback('Correct. E'+n+' returns '+t[6]+'. Your formula passed all '+checks.length+' test requests.',true);solution();
 if(fresh&&solved.size===questions.length)document.getElementById('match-lab').dispatchEvent(new Event('practice-finish'))
};
task(0);quiz.hidden=false;
})();
