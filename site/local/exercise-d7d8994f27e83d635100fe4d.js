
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
const groups=['Order totals','Dispatch rules','Price lookup','Clean contact data','Shift dates','MIS reporting'];
const sheets=[
[['Order','City','Status','INR'],['E01','Pune','Paid',600],['E02','Delhi','Pending',900],['E03','Pune','Paid',450],['E04','Delhi','Paid',750],['E05','Pune','Pending',300]],
[['Job','Units','QC','Days'],['J1',18,'Pass',1],['J2',40,'Hold',2],['J3',12,'Pass',4],['J4',30,'Pass',2]],
[['SKU','Item','Price','Stock'],['K14','Pen',15,80],['K07','File',35,12],['K21','Pad',65,0],['K09','Clip',20,55]],
[['Code','Name','Team'],['in-017','  nEHA  ','West'],['uk-082','AJAY','North'],['in-101','Mira','South'],['us-220','Sam','East']],
[['Staff','Start','End'],['P01','2026-03-02','2026-03-06'],['P02','2026-03-06','2026-03-09'],['P03','2026-03-12','2026-03-15'],['P04','2026-03-30','2026-04-02']],
[['Desk','Calls','Solved','Rating'],['East',40,32,4],['West',25,20,5],['East',20,14,3],['West',15,12,4]]
];
const bank=`Find the value of all five orders.|SUM(D2:D6)|3000|Include pending orders in the full range.||The colon includes both endpoints. Add the five amounts in D2 through D6. Do not filter on payment status when the question asks for order value.|600 + 900 + 450 + 750 + 300 = 3,000.
Calculate the mean order amount.|AVERAGE(D2:D6)|600|Divide the gross value by five.||AVERAGE divides the sum by the number of numeric amounts. A zero contributes to that count. An empty cell does not.|3,000 / 5 = 600.
Find the largest order, including pending orders.|MAX(D2:D6)|900|The largest value belongs to E02.||MAX compares values across the whole range. To identify the corresponding order, locate that amount in D and read column A on the same row.|E02 has 900, the largest entry in D.
Count orders marked Paid.|COUNTIF(C2:C6,"Paid")|3|Test the status column against quoted text.||COUNTIF takes a range followed by one condition. Use the quoted word "Paid" to count matching status cells, not the rupee values.|C2, C4 and C5 match.
Add amounts marked Paid.|SUMIF(C2:C6,"Paid",D2:D6)|1800|Check C and sum D on matching rows.||SUMIF tests the status range first. Its third argument holds the amounts to add. Each status must line up with the amount on the same row.|D2 + D4 + D5 = 600 + 450 + 750 = 1,800.
Total paid orders for Pune. Put city first.|SUMIFS(D2:D6,B2:B6,"Pune",C2:C6,"Paid")|1050|Start with the sum range, then add two criteria pairs.|SUMIFS(D2:D6,C2:C6,"Paid",B2:B6,"Pune")|SUMIFS puts the amounts first. Add a pair for city and a pair for payment status. A row contributes only when both tests pass.|E01 and E03 contribute 600 + 450 = 1,050. E05 is in Pune but still pending.
Return "Bulk" if B3 is at least 30, otherwise "Small".|IF(B3>=30,"Bulk","Small")|Bulk|Include the threshold with >=.||IF evaluates B3 against the threshold. The first quoted label is used when the comparison is true and the second when it is false. The equals sign in >= includes 30.|B3 is 40, so the first label applies.
Check whether C2 is "Pass" and D2 is at most 2.|AND(C2="Pass",D2<=2)|TRUE|Both conditions must hold.||AND requires both tests to be true on row 2. Check the QC text first, then compare the number of days with two.|J1 passed QC in one day. Both tests are true.
Check if C4 is "Hold" or D4 exceeds 3.|OR(C4="Hold",D4>3)|TRUE|Only one condition needs to hold.||OR returns TRUE if either condition is met. A row can pass quality control and still trigger the rule because of elapsed days.|J3 passed QC but took four days, so the second test is true.
If C3 is "Pass" and B3 is at least 20, return "Ship", otherwise "Review".|IF(AND(C3="Pass",B3>=20),"Ship","Review")|Review|Place AND inside the first IF argument.||Work from the inside out. AND combines the quality and volume checks. IF chooses Ship only when both checks pass. A large quantity alone cannot release a job.|J2 has 40 units but its QC status is Hold.
Count jobs with QC "Pass" and at most 2 days. Put QC first.|COUNTIFS(C2:C5,"Pass",D2:D5,"<=2")|2|Quote the comparison in a criteria pair.||COUNTIFS takes pairs of equally sized ranges and conditions. Keep the comparison operator and the number together in quotes. A qualifying row counts once.|Only J1 and J4 meet both rules.
Sum units for jobs taking more than 2 days.|SUMIF(D2:D5,">2",B2:B5)|12|Test days before selecting the units range.||Test the days in column D but sum the units in B. The strict greater-than sign excludes jobs taking exactly two days.|Only J3 took more than two days. B4 contains 12 units.
Look up the price of "K07" using the whole A2:D5 table and exact match.|VLOOKUP("K07",A2:D5,3,FALSE)|35|Price is the third column. Use FALSE for an exact match.||Look down the first column of A2:D5. Count columns from A, so the price is column 3. FALSE requires an exact code even when the list is unsorted.|K07 is in A3. C3 contains 35.
Find stock for "K21" using SKU and stock ranges only.|XLOOKUP("K21",A2:A5,D2:D5)|0|Zero is a valid stock balance.||XLOOKUP finds a code in A and returns the cell at the same position in D. It returns zero for a real zero balance. An absent code normally returns #N/A.|K21 is in A4. D4 is zero.
Find the position of "K09" in A2:A5 using exact match.|MATCH("K09",A2:A5,0)|4|Count from the first data row.||MATCH returns a relative position, not the sheet row. The first cell of A2:A5 counts as 1. The final zero requests an exact match.|K09 is on sheet row 5, the fourth data row.
Return the second item from B2:B5.|INDEX(B2:B5,2)|File|The header is outside this range.||INDEX reads a position inside a range. B2 is position 1, so choosing position 2 returns B3. Do not include the header.|B3 contains File.
Find the price for "K14" using INDEX with an exact MATCH.|INDEX(C2:C5,MATCH("K14",A2:A5,0))|15|Use equally long price and SKU ranges.||MATCH resolves the code to a position inside A2:A5. INDEX uses that position in C2:C5. Both ranges must start on the same row.|K14 is first in the range, so read C2.
Return the item name for "K99" or "Missing" if absent.|XLOOKUP("K99",A2:A5,B2:B5,"Missing")|Missing|The fourth argument handles missing codes.||XLOOKUP searches the code range first. The fourth argument supplies a message only when no matching code exists. A found item keeps its actual name.|K99 does not occur in A2:A5, so the fallback text appears.
Remove leading and trailing spaces in B2.|TRIM(B2)|nEHA|B2 has two spaces on each side.||TRIM removes ordinary spaces at each end and collapses repeated internal spaces. It leaves the letters and their case unchanged.|The four spaces around nEHA disappear.
Clean B2 with TRIM, then convert to title case.|PROPER(TRIM(B2))|Neha|Clean the spaces before changing case.||TRIM runs first. PROPER then capitalises the first letter of each word and lowercases the rest. Review names with unusual capitalisation manually.|The intermediate value is nEHA. PROPER changes it to Neha.
Extract the first two characters from A3.|LEFT(A3,2)|uk|Take the region prefix only.||LEFT reads from the beginning of the text. A length of two stops before the separator, even if the suffix is numeric.|The first two characters of uk-082 are uk.
Extract the last three characters from A2, retaining zeros.|RIGHT(A2,3)|017|Keep the result as text.||RIGHT extracts three characters from the end. Keep the result as text so a leading zero survives when you join it to another code.|The suffix of in-017 is 017.
Replace the hyphen in A4 with a slash.|SUBSTITUTE(A4,"-","/")|in/101|Specify old text before replacement text.||SUBSTITUTE takes the original code, the text to replace and the replacement. Omitting an occurrence number changes every matching hyphen.|The hyphen in in-101 becomes a slash.
Measure the length of B2 after trimming.|LEN(TRIM(B2))|4|Apply LEN to the cleaned name.||TRIM removes ordinary padding first. LEN then counts the remaining characters. Applying LEN directly would include the original spaces.|The eight original characters include four spaces. Four letters remain.
Count elapsed days for P01 without including the start day.|DAYS(C2,B2)|4|DAYS takes the end date first.||DAYS requires the end date first and the start date second. Subtracting the dates counts elapsed days and excludes the starting day.|6 March minus 2 March gives four elapsed days.
Count working days for P02 including both endpoints. No holidays.|NETWORKDAYS(B3,C3)|2|Friday and Monday count. Skip Saturday and Sunday.||NETWORKDAYS reads the start date first. It includes both endpoints when they are weekdays and ignores Saturday and Sunday. No holiday list is supplied.|Friday 6 March and Monday 9 March count.
Find the last calendar day of the month containing B4.|EOMONTH(B4,0)|2026-03-31|Use zero for the current month.||EOMONTH uses a month offset of zero for the same month. Format the result as a date in Excel if it appears as a serial number.|12 March falls in a month with 31 days.
Extract the month number of the end date for P04.|MONTH(C5)|4|Use the End column.||MONTH extracts the month number from the end date in C. Check that the source is a date, especially when the shift crosses a month boundary.|P04 starts in March and ends on 2 April. April is month 4.
Find the date two working days after B3.|WORKDAY(B3,2)|2026-03-10|Skip the weekend after Friday.||WORKDAY advances by the specified number of weekdays. Start counting on the next working day. The starting date itself is not day one.|After Friday 6 March, count Monday 9 March and Tuesday 10 March.
Return the weekday number for B2 with Monday as 1.|WEEKDAY(B2,2)|1|Return type 2 starts the week on Monday.||The second argument sets the numbering system. With 2, Monday is 1 and Sunday is 7. Omitting it changes the default to Sunday first.|2 March 2026 is a Monday.
Total solved cases for "East".|SUMIF(A2:A5,"East",C2:C5)|46|Add both East shifts.||Match the desk name in column A, then add solved cases from C. Using B instead would measure incoming calls.|C2 + C4 = 32 + 14 = 46.
Find the average rating for "West".|AVERAGEIF(A2:A5,"West",D2:D5)|4.5|Use ratings, not call volumes.||AVERAGEIF tests the desk column and takes the arithmetic mean of qualifying ratings. Each matching shift has equal weight here.|(5 + 4) / 2 = 4.5.
Find the median number of calls.|MEDIAN(B2:B5)|22.5|Average the middle two sorted counts.||MEDIAN orders the four call volumes. With an even number of values it averages the two central observations, not the two endpoints.|Sorted calls are 15, 20, 25 and 40. The middle pair gives (20 + 25) / 2 = 22.5.
Find the second largest number of solved cases.|LARGE(C2:C5,2)|20|The second argument gives the rank.||LARGE ranks numbers from highest to lowest. Its second argument is the rank. Repeated amounts occupy separate positions.|Solved counts in descending order are 32, 20, 14 and 12.
Divide C4 by B4 and round to two decimal places.|ROUND(C4/B4,2)|0.70|Divide solved cases by calls before rounding.||Divide solved cases by calls before rounding. The second argument is the number of decimal places. Display the ratio as a percentage only after calculation.|14 / 20 = 0.7, displayed as 0.70 with two decimal places.
Calculate total solved divided by total calls using two SUM functions.|SUM(C2:C5)/SUM(B2:B5)|0.78|Use totals so large shifts have the right weight.||Sum all solved cases, then divide by the total calls. Averaging individual shift percentages would give a quiet shift the same weight as a busy one.|78 solved / 100 calls = 0.78, or 78%.
Find the lowest order value.|MIN(D2:D6)|300|Use all five amounts.||MIN compares the five numeric amounts, regardless of their payment status. It returns the amount rather than the order ID.|E05 has the smallest amount, 300.
Sum pending orders in Delhi, status first.|SUMIFS(D2:D6,C2:C6,"Pending",B2:B6,"Delhi")|900|Only E02 meets both criteria.||Start with the amount range. Require both a pending status and a Delhi address on each included row.|E02 contributes 900. E05 is pending but belongs to Pune.
If D4 exceeds 2 return "Late", otherwise "OK".|IF(D4>2,"Late","OK")|Late|J3 took four days.||Compare the days with two. A strict greater-than test leaves an order of exactly two days in the OK group.|D4 is 4, so the rule returns Late.
Check whether B5 is at least 30 and C5 is "Pass".|AND(B5>=30,C5="Pass")|TRUE|Exactly 30 qualifies.||Both tests must pass. Check that the quantity meets the inclusive threshold and that the QC text matches.|B5 is exactly 30 and C5 is Pass.
Find the price of "K09" by SKU.|XLOOKUP("K09",A2:A5,C2:C5)|20|Use the price column as the return array.||Find the SKU in A and take the corresponding value from C. D would return the stock level instead of the price.|K09 is in A5. C5 is 20.
Find stock for "K07" using INDEX and exact MATCH.|INDEX(D2:D5,MATCH("K07",A2:A5,0))|12|Find the position before retrieving the stock.||MATCH locates the exact SKU and INDEX reads stock from D using the same relative position.|K07 is second, so INDEX returns D3, which is 12.
Convert A5 to uppercase.|UPPER(A5)|US-220|Apply UPPER to the full code.||UPPER converts letters to capitals while preserving punctuation, digits and any leading zeros in the code.|us-220 becomes US-220.
Remove the hyphen in A3 by replacing it with empty text.|SUBSTITUTE(A3,"-","")|uk082|Use two quotation marks for empty text.||Use the hyphen as the search string and two quotes with nothing between them as the replacement. A space would leave a gap.|uk-082 becomes uk082.
Count elapsed days for P04 excluding the start day.|DAYS(C5,B5)|3|The shift crosses into April.||DAYS subtracts the start date from the end date across the month boundary. Subtracting only the day numbers would give a negative result.|Count 31 March, 1 April and 2 April.
Count weekdays for P03 inclusive, with no holidays.|NETWORKDAYS(B4,C4)|2|Only Thursday and Friday count.||Count each weekday from the start date through the end date. Exclude weekend dates even when they are endpoints.|12 and 13 March count. The next two days are a weekend.
Sum the West call volume.|SUMIF(A2:A5,"West",B2:B5)|40|Sum calls rather than solved cases.||Select West in the desk range and sum calls in column B. Column C counts resolved cases, a different measure.|B3 + B5 = 25 + 15 = 40.
Count shifts rated at least 4.|COUNTIF(D2:D5,">=4")|3|Include both ratings of four.||COUNTIF tests the rating column against a quoted threshold. The equals sign includes shifts with a rating of exactly four.|Ratings of 4, 5 and 4 qualify. Only the 3 is excluded.`.split('\n').map((l,i)=>{const [q,f,v,h,alt,why,check]=l.split('|');return {q,f,v,h,alt,why,check,g:i<36?Math.floor(i/6):Math.floor((i-36)/2),fn:f.split('(')[0]}});

const norm=s=>s.trim().toUpperCase().replace(/[\u201c\u201d]/g,'"').split(/("[^"]*")/).map((p,i)=>i%2?p:p.replace(/;/g,',').replace(/\$?([ABCD])\$?([2-6])/g,'$1$2').replace(/\s*([=():,<>/])\s*/g,'$1')).join('');
// Generate only known equivalents of our authored solutions. Never execute input.
const keys=new Map();
function variants(t){
 const base=norm('='+t.f),set=new Set([base]);
 if(t.alt)set.add(norm('='+t.alt));
 const add=(pattern,fn)=>{for(const a of [...set])if(pattern.test(a))set.add(a.replace(pattern,fn))};
 add(/,FALSE\)$/,',0)');
 add(/^=XLOOKUP\(([^,]+,[^,]+,[^,]+)\)$/,'=XLOOKUP($1,,0)');
 add(/^=XLOOKUP\(([^,]+,[^,]+,[^,]+)\)$/,'=XLOOKUP($1,"",0)');
 add(/,"MISSING"\)$/ ,',"MISSING",0)');
 add(/(AND|OR)\(([^,()]+),([^,()]+)\)/,'$1($3,$2)');
 add(/COUNTIFS\(([^,]+,[^,]+),([^,]+,[^,]+)\)/,'COUNTIFS($2,$1)');
 add(/SUMIFS\(([^,]+),([^,]+,[^,]+),([^,]+,[^,]+)\)/,'SUMIFS($1,$3,$2)');
 add(/INDEX\(([^,]+),(.+)\)$/,'INDEX($1,$2,1)');
 add(/^=([A-Z]+)\(([BCD])2:\2([56])\)$/, (all,fn,col,n)=>['SUM','MIN','MAX','MEDIAN','AVERAGE'].includes(fn)?'='+fn+'('+Array.from({length:n-1},(_,i)=>col+(i+2)).join(',')+')':all);
 for(const a of [...set]){
  if(/(COUNTIF|SUMIF|AVERAGEIF)/.test(a)){
   set.add(a.replace(/"(PAID|PENDING|WEST|EAST|PUNE|DELHI|PASS)"/g,'"=$1"'));
   set.add(a.replace(/"(>=|<=|>)(\d+)"/g,'"$1"&$2'));
  }
  if(/(AND|OR|IF)\(/.test(a))set.add(a.replace(/([BCD]\d)(>=|<=|>|<|=)(\d+|"[A-Z]+")/g,(_,c,o,v)=>v+({'<':'>','>':'<','=':'=','>=':'<=','<=':'>='})[o]+c));
 }
 return set
}
function valid(t,s){
 if(!keys.has(t))keys.set(t,variants(t));
 const a=norm(s);return keys.get(t).has(a)||a.startsWith('=(')&&a.endsWith(')')&&keys.get(t).has('='+a.slice(2,-1))
}
function diagnose(t,s){
 const a=norm(s);
 if(!a.startsWith('='))return 'Start with = and enter a formula rather than a value.';
 if(!a.startsWith('='+t.fn+'(')&&!a.startsWith('=('))return 'Use '+t.fn+' for this exercise.';
 if((a.match(/"/g)||[]).length%2)return 'Close the double quotes around the text.';
 if(a.split('(').length!==a.split(')').length)return 'Check the opening and closing parentheses.';
 if(/\b[A-D]1\b/.test(a))return 'Row 1 contains headers. Start with the first data row.';
 if(t.fn==='VLOOKUP'&&/,(TRUE|1)\)$/.test(a))return 'This lookup needs an exact match. Use FALSE or 0.';
 if(t.fn==='SUMIFS'&&!a.startsWith('=SUMIFS(D2:D6,'))return 'SUMIFS takes the amount range first. Which column contains INR?';
 if(t.fn==='COUNTIF'&&a.includes('C2:C5')&&t.g===0)return 'Include all five orders, even when the last one is pending.';
 return 'Formula not recognised for this task. '+t.h+' Check the cell references and text criteria.'
}
const get=id=>document.getElementById(id),pick=get('question'),bar=get('bar'),root=get('mini-sheet'),grid=root.querySelector('table'),out=root.querySelector('output'),guide=root.querySelector('details');
const states=[],done=new Set(),inputs={};
let raw,base,active,t,i;
const extraTasks=`Total Delhi orders before payment checks|SUMIF(B2:B6,"Delhi",D2:D6)|1650|Add D3 and D5, regardless of status.
Mean of settled orders|AVERAGEIF(C2:C6,"Paid",D2:D6)|600|Divide the three paid amounts by three.
Count orders above 600|COUNTIF(D2:D6,">600")|2|A strict threshold excludes 600.
Median invoice|MEDIAN(D2:D6)|600|Sort the five amounts and take the third.
Count paid orders in Pune|COUNTIFS(B2:B6,"Pune",C2:C6,"Paid")|2|Only rows 2 and 4 meet both tests.
Second largest invoice|LARGE(D2:D6,2)|750|Sort descending and skip the first.
Count order IDs|COUNTA(A2:A6)|5|Text IDs require a nonempty count.
Total of the first three orders|SUM(D2:D4)|1950|The header is excluded.
Smallest invoice|SMALL(D2:D6,1)|300|Rank 1 starts at the smallest value.
Difference between highest and lowest|MAX(D2:D6)-MIN(D2:D6)|600|Subtract 300 from 900.
Total units in jobs passing QC|SUMIF(C2:C5,"Pass",B2:B5)|60|Exclude the held job.
Mean days for passing jobs|AVERAGEIF(C2:C5,"Pass",D2:D5)|2.33333333333|The three passing jobs took seven days in total.
Largest dispatch by units|MAX(B2:B5)|40|Include held jobs.
Count jobs taking more than two days|COUNTIF(D2:D5,">2")|1|Only J3 takes four days.
Classify J2 as Stop on Hold, else Go|IF(C3="Hold","Stop","Go")|Stop|Test the status cell, not the day count.
Are all four jobs complete in two days or less?|MAX(D2:D5)<=2|FALSE|Compare the maximum duration to two.
Total units for two-day jobs|SUMIF(D2:D5,2,B2:B5)|70|Count J2 and J4, including the held job.
Minimum units dispatched|MIN(B2:B5)|12|Find the smallest number in column B.
Count QC holds|COUNTIF(C2:C5,"Hold")|1|Only J2 is held.
Mean units rounded to whole units|ROUND(AVERAGE(B2:B5),0)|25|Divide 100 by four before rounding.
Find the stock for K14|VLOOKUP("K14",A2:D5,4,FALSE)|80|Stock is the fourth column.
Retrieve K21 item name|XLOOKUP("K21",A2:A5,B2:B5)|Pad|Return column B, not the code.
Find the dearest unit price|MAX(C2:C5)|65|Use prices, not quantities.
Count products out of stock|COUNTIF(D2:D5,0)|1|A numeric zero is a valid stock value.
Retrieve third stock count|INDEX(D2:D5,3)|0|Position three is row four.
Find K07 position|MATCH("K07",A2:A5,0)|2|Start counting at A2.
Total units available|SUM(D2:D5)|147|Add the four stock levels.
Median price|MEDIAN(C2:C5)|27.5|Average the middle prices 20 and 35.
Find unit price for K14|VLOOKUP("K14",A2:D5,3,FALSE)|15|Column three holds prices.
Second lowest price|SMALL(C2:C5,2)|20|Sort from the lowest price.
Lowercase the team in C3|LOWER(C3)|north|Apply case conversion to the team.
Clean B3 for a greeting|PROPER(B3)|Ajay|Capitalise the first letter.
Length of code A4|LEN(A4)|6|Include the separator.
Read the region in A5|LEFT(A5,2)|us|Keep the first two characters.
Read the suffix of A3|RIGHT(A3,3)|082|Text preserves the leading zero.
Remove outer spaces from B2 only|TRIM(B2)|nEHA|Do not change case.
Count West contacts|COUNTIF(C2:C5,"West")|1|Only C2 matches West.
Uppercase A3|UPPER(A3)|UK-082|Punctuation stays unchanged.
Combine B4 with C4 using a space|CONCAT(B4," ",C4)|Mira South|Insert a literal space between the cells.
Replace the dash in A5 with a slash|SUBSTITUTE(A5,"-","/")|us/220|Use quoted text for both separators.
Start month for P04|MONTH(B5)|3|Use the start date in March.
Year of P01 start|YEAR(B2)|2026|Read year from the ISO date.
Day of month for P04 end|DAY(C5)|2|The end date is 2 April.
Elapsed days for P02|DAYS(C3,B3)|3|Elapsed time includes the weekend.
Weekday number for P02 start, Monday is 1|WEEKDAY(B3,2)|5|Friday is the fifth day.
Next workday after P01 end|WORKDAY(C2,1)|2026-03-09|Skip Saturday and Sunday.
Last day of April using C5|EOMONTH(C5,0)|2026-04-30|Zero means the current month.
Count working days for P01|NETWORKDAYS(B2,C2)|5|Both endpoints count.
Elapsed days for P03|DAYS(C4,B4)|3|Subtract Thursday from Sunday.
Last day before P01 start month|EOMONTH(B2,-1)|2026-02-28|Offset by one month backwards.
Total calls resolved|SUM(C2:C5)|78|Use solved calls in C.
Unresolved calls for East|SUMIF(A2:A5,"East",B2:B5)-SUMIF(A2:A5,"East",C2:C5)|14|Subtract East resolutions from East volume.
Mean quality rating|AVERAGE(D2:D5)|4|Each shift has equal weight.
Minimum shift rating|MIN(D2:D5)|3|Read ratings in D.
Highest solved count|MAX(C2:C5)|32|Compare all four shifts.
Count shifts rated five|COUNTIF(D2:D5,5)|1|Only one shift scored five.
Resolution fraction on row 2|ROUND(C2/B2,2)|0.8|Divide solved by calls.
West resolutions|SUMIF(A2:A5,"West",C2:C5)|32|Add C3 and C5.
Count shifts below four|COUNTIF(D2:D5,"<4")|1|Exclude shifts rated exactly four.
Absolute gap between calls on rows 2 and 3|ABS(B2-B3)|15|Subtract the two volumes and remove the sign.`;
extraTasks.split('\n').forEach((line,j)=>{
 const [q,f,v,why]=line.split('|');bank.push({q,f,v,why,h:why,check:'Expected result: '+v,g:Math.floor(j/10),fn:f.split('(')[0]})
});
const {config:cfg,seed}=lab,exam=cfg.mode==='Exam',free=cfg.mode==='Free sheet';
const book=cfg.mode==='Workbook',tabs=['Summary','Sales','Returns'];
const models=[
 [['Store','Sales','Returns','Net','Share'],['Pune'],['Delhi'],['Mumbai'],['Total']],
 [['Store','Order','Channel','Units','Amount'],['Pune','S01','Web',4,800],['Delhi','S02','Shop',2,450],['Mumbai','S03','Web',3,600],['Pune','S04','Shop',2,300],['Delhi','S05','Web',5,900]],
 [['Store','Order','Reason','Units','Amount'],['Pune','S01','Size',1,200],['Mumbai','S03','Fault',1,150],['Delhi','S05','Size',1,100],['Pune','S04','Fault',1,150],['Delhi','S02','Fault',1,225]]
];
const answers={};
for(let n=2;n<=4;n++){
 answers['B'+n]='=SUMIF(Sales!$A$2:$A$6,A'+n+',Sales!$E$2:$E$6)';
 answers['C'+n]='=SUMIF(Returns!$A$2:$A$6,A'+n+',Returns!$E$2:$E$6)';
 answers['D'+n]='=B'+n+'-C'+n;
 answers['E'+n]='=ROUND(D'+n+'/$D$5*100,2)'
}
for(const c of 'BCD')answers[c+5]='=SUM('+c+'2:'+c+'4)';
function model(index){
 const values={};
 for(let r=1;r<=6;r++)for(const [j,c] of [...'ABCDE'].entries())values[c+r]=String(models[index][r-1]?.[j]??'');
 return values
}
if(book)states.push(...tabs.map((_,n)=>model(n)));
function compute(values){return book?calculateSheet(values,states,i):calculateSheet(values)}
function checkBook(){
 const misses=new Set();
 for(const delta of [0,17]){
  const trial=states.map(v=>({...v}));
  for(const n of [1,2])for(let row=2;row<=6;row++)trial[n]['E'+row]=String(Number(trial[n]['E'+row])+delta*(n+row));
  const expected={...trial[0],...answers};
  const calc=calculateSheet(trial[0],trial,0),ideal=calculateSheet(expected,[expected,...trial.slice(1)],0);
  for(const [id,fx] of Object.entries(answers)){
   const v=calc(id),want=ideal(id);
   if(!trial[0][id].startsWith('=')||v===''||!Number.isFinite(+v)||!Number.isFinite(+want)||Math.abs(+v- +want)>.00001)misses.add(id)
  }
 }
 const errors=[...misses];out.textContent=(15-errors.length)+'/15 linked formulas · '+(errors.length?'Review '+errors.join(', '):'All formulas update with the source data.');
 lab.score(15-errors.length,15,'Branch reconciliation',0,errors.map(id=>id+' '+answers[id]));
 if(errors.length){pick.selectedIndex=0;show();select(errors[0]);out.textContent=(15-errors.length)+'/15 · Review '+errors.join(', ');inputs[errors[0]].scrollIntoView({block:'nearest'})}
}
const categories={'Accounts':[0,2],'Data entry':[1,3],'MIS':[4,5]};
const depth=['Beginner','Intermediate','Advanced'];
const tier=q=>/IFS|INDEX|MATCH|LOOKUP|WORKDAY|NETWORK|EOMONTH|\)\s*[-/]|\(\w+\(/.test(q.f)?2:/IF|AND|OR|SUBSTITUTE|WEEKDAY|LARGE|ROUND|CONCAT/.test(q.fn)?1:0;
let pool=bank.filter(q=>(!categories[cfg.role]||categories[cfg.role].includes(q.g))&&(cfg.level==='All'||depth[tier(q)]===cfg.level));
if(!pool.length)pool=bank.slice(0,1);
if(lab.daily){const n=seed%pool.length;pool=pool.slice(n).concat(pool.slice(0,n+1)).slice(0,Math.min(pool.length,3))}
if(cfg.count!=='All')pool=pool.slice(0,Number(cfg.count));
if(book)pool=tabs.map((name,g)=>({g,fn:name,q:name+' · Branch reconciliation'}));if(free)pool=[{q:'Free worksheet · edit any cell below the headings.',g:0,fn:'Sandbox'}];
const attempted=new Set();let finished=false,deadline=0,clockId,start=performance.now();
function submit(){
 if(finished||free)return;
 finished=true;clearInterval(clockId);
 const wrong=[],skills=new Map();done.clear();
 pool.forEach((q,j)=>{
  const ok=valid(q,states[j]?.E2||'');
  const s=skills.get(q.g)||[0,0];s[1]++;if(ok){done.add(j);s[0]++}else wrong.push(j);skills.set(q.g,s)
 });
 get('exam-clock').textContent='Round complete';get('finish-round').hidden=true;
 get('skill-review').replaceChildren();
 for(const [g,[a,b]] of skills){const p=document.createElement('p');p.textContent=groups[g]+' · '+a+' / '+b;get('skill-review').append(p)}
 for(const j of wrong){const b=document.createElement('button');b.textContent='Review Q'+(j+1);b.onclick=()=>{pick.selectedIndex=j;show();guide.open=true;pick.scrollIntoView()};get('skill-review').append(b)}
 lab.score(done.size,pool.length,done.size+' / '+pool.length+' formulas',(performance.now()-start)/1000,wrong.map(j=>'Q'+(j+1)+' · '+pool[j].fn));
 show();get('skill-review').scrollIntoView({block:'nearest'})
}
function beginRound(){
 start=performance.now();deadline=start+Number(cfg.limit)*60000;
 const tick=()=>{const n=Math.ceil((deadline-performance.now())/1000);if(n<=0)submit();else get('exam-clock').textContent='Time left · '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')};
 clockId=setInterval(tick,200);tick();get('begin-round').hidden=true;show();inputs.E2.focus()
}
pool.forEach((q,j)=>pick.add(new Option((j+1)+' · '+groups[q.g]+' · '+q.fn,j)));
function progress(){if(book){get('count').textContent=tabs[i];return}get('count').textContent=(exam&&!finished?attempted.size+' / '+pool.length+' attempted':done.size+' / '+pool.length+' solved')}
function paint(){
 const calc=compute(raw);
 for(const [id,input] of Object.entries(inputs)){
  if(input!==document.activeElement)input.value=calc(id);
  input.classList.toggle('selected',id===active);
 }
 const answer=calc('E2');
 const shown=answer!==''&&Number(answer)===Number(t.v)?t.v:answer;
 if(book||free){get('preview').textContent=tabs[i]+' · '+active+' = '+(calc(active)||'—');if(free)get('preview').textContent=active+' = '+(calc(active)||'—');return}
 get('preview').textContent=(active==='E2'?'':active+' = '+(calc(active)||'—')+'   ·   ')+'E2 = '+(shown||'—');
}
function select(id){
 active=id;bar.readOnly=inputs[id].readOnly;get('address').textContent='Formula bar · '+id;bar.value=raw[id];paint();assist()
}
function edit(value){
 if(exam&&deadline&&performance.now()>=deadline&&!finished){submit();return}
 if(active==='E2')value.trim()?attempted.add(i):attempted.delete(i);
 remember();raw[active]=value;if(bar.value!==value)bar.value=value;done.delete(i);progress();out.textContent='';paint();assist()
}
function grade(){if(book)return checkBook();
 if(exam&&!finished){out.textContent='Answer saved. Submit the round for feedback.';return}
 guide.hidden=false;
 const changed=Object.keys(base).find(k=>k[0]!=='E'&&base[k]!==raw[k]);
 if(changed){out.textContent=changed+' changed. Restore data to keep your E2 formula and check it.';return}
 const ok=valid(t,raw.E2);
 out.textContent=ok?'Correct. '+t.check:diagnose(t,raw.E2);
 if(ok){done.add(i);guide.open=true}progress()
}
function key(e){
 if(e.isComposing||e.key!=='Enter')return;
 e.preventDefault();e.target.blur();if(free)select(active);else if(book)inputs[active[0]+Math.min(6,+active[1]+1)].focus();else if(active==='E2')grade();else inputs.E2.focus()
}
function show(){
 stack=[];i=pick.selectedIndex;t=pool[i];anchor=end=drag='';get('fill').textContent='Fill down';
 const locked=exam&&(!deadline||finished);
 bar.readOnly=locked;get('finish-round').disabled=locked;
 get('grade').hidden=free||exam;get('fill').hidden=exam;get('clear').hidden=locked;get('restore').hidden=exam;
 guide.hidden=free||(!finished&&(exam||cfg.reveal==='After attempt'&&!attempted.has(i)));base={};grid.replaceChildren();
 get('prompt').textContent=t.q;get('back').disabled=!i;get('forward').disabled=i===pool.length-1;
 for(let r=0;r<=6;r++){
  const row=grid.insertRow();
  for(let c=-1;c<5;c++){
   const td=row.insertCell(),col='ABCDE'[c],id=col+r;
   if(!r||c<0){td.textContent=!r?col||'':r;continue}
   base[id]=book?String(models[i][r-1]?.[c]??''):free?(r===1?col:''):String(sheets[t.g][r-1]?.[c]??(id==='E1'?'Answer':''));
   if(r===1){td.textContent=base[id];continue}
   const field=inputs[id]=document.createElement('input');td.append(field);
   field.readOnly=book?(i===0?!(id in answers):id[0]!=='E'):locked||(exam&&id!=='E2');field.setAttribute('aria-label',id);field.spellcheck=false;field.autocapitalize='off';field.maxLength=150;
   field.onfocus=()=>{select(id);field.value=raw[id];field.select()};
   field.oninput=()=>edit(field.value);field.onblur=()=>field.value=compute(raw)(id);field.onkeydown=key
  }
 }
 raw=states[i]??={...base};select(book&&!i?'B2':'E2');grid.parentElement.scrollLeft=book?0:grid.scrollWidth;out.textContent='';guide.open=false;
 if(book){
  guide.hidden=false;guide.querySelector('code').style.whiteSpace='pre-wrap';guide.querySelector('code').textContent=Object.entries(answers).map(([id,v])=>id+' '+v).join('\n');
  get('why').textContent='SUMIF matches the store in column A and adds amounts in column E. Subtract returns from sales. Keep $D$5 fixed when copying the percentage formula.';
  get('math').textContent='Original amounts · sales 3,050 minus returns 825 gives 2,225 net. Checks also vary the amounts to detect fixed answers.';
  get('grade').textContent='Check workbook';get('count').textContent=tabs[i];get('finish-round').hidden=true;
  [...root.querySelectorAll('.book-tab')].forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));return
 }
 guide.querySelector('code').textContent='='+t.f+' → '+t.v;get('why').textContent=t.why;get('math').textContent=t.check;progress()
}
get('begin-round').hidden=!exam;get('begin-round').onclick=beginRound;
get('finish-round').hidden=free||book;get('finish-round').onclick=()=>{if(confirm('Score this round? Unanswered questions count as missed.'))submit()};
get('new-round').onclick=()=>location.reload();
get('upload-grid').hidden=!free;
get('import-grid').onclick=()=>{
 const rows=get('paste-grid').value.trimEnd().split(/\r?\n/).map(s=>s.split('\t'));
 if(rows.length>5||rows.some(r=>r.length>5||r.some(c=>c.length>150))){out.textContent='Use up to 5 rows and 5 columns, 150 characters per cell.';return}
 rows.forEach((r,y)=>r.forEach((v,x)=>raw['ABCDE'[x]+(y+2)]=v));show()
};
get('download-sheet').onclick=()=>{const calc=compute(raw);saveOffice('practice-sheet',Array.from({length:6},(_,j)=>[...'ABCDE'].map(c=>calc(c+(j+1)))))};
let anchor='',end='';
function mark(){
 for(const [id,e] of Object.entries(inputs))e.parentNode.classList.toggle('range',!!anchor&&id[0]>=anchor[0]&&id[0]<=end[0]&&id[1]>=anchor[1]&&id[1]<=end[1]);
 get('fill').textContent=anchor?'Fill '+anchor+':'+end:'Fill down';
}
function fill(){
 const source=anchor||active,last=end||source[0]+(book&&!i?'4':'6');
 const fx=raw[source];
 if(inputs[source].readOnly)return;if(!fx){out.textContent='Enter a value or formula first.';return}
 remember();for(const id of Object.keys(inputs)){
  if(inputs[id].readOnly||id[0]<source[0]||id[0]>last[0]||id[1]<source[1]||id[1]>last[1])continue;
  raw[id]=!fx.startsWith('=')?fx:fx.split(/("[^"]*")/).map((part,k)=>k%2?part:part.replace(/(\$?)([A-E])(\$?)([1-6])\b/gi,(_,a,c,b,r)=>a+String.fromCharCode(c.toUpperCase().charCodeAt(0)+(a?0:id.charCodeAt(0)-source.charCodeAt(0)))+b+(+r+(b?0:id[1]-source[1])))).join('')
 }
 done.delete(i);progress();select(source);anchor=end='';mark();out.textContent='Filled through '+last
}
get('fill').onclick=fill;
let drag='';
grid.addEventListener('pointerdown',e=>{if(e.target.tagName==='INPUT'&&!e.target.readOnly){drag=e.target.getAttribute('aria-label');anchor=end='';mark()}});
grid.addEventListener('pointermove',e=>{
 if(!drag||!e.buttons)return;
 const id=document.elementFromPoint(e.clientX,e.clientY)?.getAttribute('aria-label');
 if(!inputs[id]||id[0]<drag[0]||id[1]<drag[1]||id===drag)return;
 anchor=drag;end=id;mark()
});
window.addEventListener('pointerup',()=>{if(drag&&anchor){get('fill').textContent='Fill '+anchor+':'+end;}drag=''});
window.addEventListener('pointercancel',()=>drag='');
const fxMenu=document.createElement('div'),fxTools=document.createElement('div'),fxHelp=document.createElement('small');
fxTools.className=fxMenu.className='bar';
bar.parentElement.after(fxTools,fxMenu,fxHelp);
function tool(parent,title,fn){
 const b=document.createElement('button');b.type='button';b.textContent=title;b.onclick=fn;parent.append(b);return b
}
let stack=[],rangeStart='',before='',after='',sourceField=null;
const backEdit=tool(fxTools,'↶ Undo',()=>{
 if(!stack.length||bar.readOnly)return;
 const item=stack.pop();Object.assign(raw,item.data);done.delete(i);progress();select(item.id);assist()
});
function remember(){
 stack.push({data:{...raw},id:active});if(stack.length>80)stack.shift()
}
const names=[...new Set(bank.map(x=>x.f?.match(/^[A-Z]+/)?.[0]).filter(Boolean))].sort();
const sym=tool(fxTools,'fx Functions',()=>{if(!bar.value)edit('=');bar.focus();assist(true)});
tool(fxTools,'Finish )',()=>{if(!bar.readOnly&&bar.value.startsWith('=')){edit(bar.value+')');bar.focus();assist()}});
function assist(all=false){
 fxMenu.replaceChildren();sym.disabled=bar.readOnly;backEdit.disabled=bar.readOnly||!stack.length;
 for(const input of Object.values(inputs))input.style.boxShadow='';
 const s=bar.value,m=s.match(/(?:^=|[(,])([A-Z]*)$/i);
 fxHelp.textContent='';
 if(!s.startsWith('='))return;
 if(book&&!i&&!bar.readOnly&&/[(,+=]$/.test(s)){
  for(const tab of tabs.slice(1))for(const col of ['A','E']){
   const ref=tab+'!'+col+'2:'+col+'6';tool(fxMenu,ref,()=>{edit(s+ref.replace(/([AE])([26])/g,(_,c,r)=>'$'+c+'$'+r));bar.focus();assist()})
  }
 }
 if((all||m?.[1])&&!bar.readOnly){
  for(const name of names.filter(n=>n.startsWith(m?.[1]?.toUpperCase()||'')).slice(0,all?40:6))
   tool(fxMenu,name,()=>{edit(s.slice(0,s.length-(m?.[1]?.length||0))+name+'(');bar.focus();assist()})
 }
 let idx=0;
 for(const [,a,b=a] of s.toUpperCase().replace(/"[^"]*"/g,'').replaceAll('$','').matchAll(/([A-E][2-6])(?::([A-E][2-6]))?/g)){
  const color=['#2180c5','#c47813','#0b937a'][idx++%3];
  for(const [id,field] of Object.entries(inputs))if(id[0]>=a[0]&&id[0]<=b[0]&&id[1]>=a[1]&&id[1]<=b[1])field.style.boxShadow='inset 0 0 0 2px '+color
 }
 const error=compute(raw)(active);
 fxHelp.textContent=/[(,]$/.test(s)?'Select a cell or drag across a range, then close the bracket.':({'#DIV/0!':'Check the divisor for zero or an empty cell.','#REF!':'Use cells inside A1:E6.','#NAME?':'Check the function name or quote text.','#VALUE!':'Check brackets, arguments and data types.','#N/A':'Check the lookup value and range.'}[error]||'')
}
grid.addEventListener('pointerdown',e=>{
 const editor=document.activeElement;
 if(bar.readOnly||!(editor===bar||editor===inputs[active])||!e.target.matches('input'))return;
 const prefix=editor.value.slice(0,editor.selectionStart);
 if(!prefix.startsWith('=')||!/[=(,+*/:-]$/.test(prefix))return;
 e.preventDefault();e.stopImmediatePropagation();
 before=prefix;after=editor.value.slice(editor.selectionEnd);sourceField=editor;rangeStart=e.target.getAttribute('aria-label');remember();
 e.target.setPointerCapture?.(e.pointerId);refRange(rangeStart)
},true);
function refRange(id){
 const a=rangeStart;
 const ref=id===a?id:[a[0],id[0]].sort()[0]+Math.min(a[1],id[1])+':'+[a[0],id[0]].sort()[1]+Math.max(a[1],id[1]);
 raw[active]=sourceField.value=bar.value=before+ref+after;
 sourceField.setSelectionRange(before.length+ref.length,before.length+ref.length);
 done.delete(i);progress();paint();assist()
}
grid.addEventListener('pointermove',e=>{if(rangeStart){const id=document.elementFromPoint(e.clientX,e.clientY)?.getAttribute('aria-label');if(inputs[id])refRange(id)}});
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>{rangeStart=''});
get('mini-sheet').addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&(e.target===bar||grid.contains(e.target))){e.preventDefault();e.target.blur();backEdit.click();bar.focus()}});
bar.oninput=()=>edit(bar.value);bar.onkeydown=key;pick.onchange=show;get('grade').onclick=grade;
get('restore').onclick=()=>{const answer=raw.E2;states[i]={...base,E2:answer};show()};
get('clear').onclick=()=>{delete states[i];done.delete(i);attempted.delete(i);show();inputs.E2.focus()};
if(book){
 get('download-sheet').textContent='Export all sheets · values (.xlsx)';
 get('download-sheet').onclick=()=>saveOffice('branch-reconciliation',Object.fromEntries(tabs.map((name,j)=>{
  const calc=calculateSheet(states[j],states,j);
  return [name,Array.from({length:6},(_,r)=>[...'ABCDE'].map(c=>{const v=calc(c+(r+1));return v!==''&&Number.isFinite(+v)?Number(v):v}))]
 })));
 const nav=document.createElement('div');nav.className='bar';pick.parentElement.before(nav);pick.parentElement.hidden=true;
 tabs.forEach((name,j)=>tool(nav,name,()=>{pick.selectedIndex=j;show()}).classList.add("book-tab"));
 root.querySelector('p').textContent='Complete Summary B2:E4 and B5:D5. Use the store name to total sales and refunds, then calculate net revenue and each branch’s percentage of total net revenue. Round shares to two decimals.';
 guide.querySelector('summary').textContent='Worked formulas · all 15 cells';
 get('restore').textContent='Reset this sheet';get('restore').onclick=()=>{if(confirm('Replace this sheet with the original values?')){states[i]=model(i);show()}};
 get('clear').onclick=()=>{if(!bar.readOnly){edit('');assist()}};get('clear').textContent='Clear cell';
}
for(const [id,n] of [['back',-1],['forward',1]])get(id).onclick=()=>{pick.selectedIndex+=n;show();pick.scrollIntoView({block:'nearest'})};
show()
})();
