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
(()=>{
const root=document.getElementById('excel-lab'),el=id=>root.querySelector('#xl-'+id);
const prefix='jobe3.excel.v2.',pick=el('pick'),topic=el('topic'),field=el('formula'),out=el('result');
const safe=s=>String(s).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';');
function warn(){el('note').textContent='Browser storage is unavailable. Keep this tab open to retain your progress.'}
function read(key,other){try{return JSON.parse(localStorage.getItem(prefix+key))??other}catch{warn();return other}}
function save(key,value){try{localStorage.setItem(prefix+key,JSON.stringify(value))}catch{warn()}}
function fresh(){return {i:0,a:Array(36).fill(''),done:[]}}
let pr=read('practice',fresh()),ex=read('active',null),history=read('scores',[]),current,mode;
// One-based IDs mirror the numbered exercises in the workbook.
const routes={
 beginner:['Beginner',[1,2,3,19,21,22,24,28,4,7,16,25],'Read an order sheet, tidy text and write your first conditions.'],
 intermediate:['Intermediate',[20,23,5,8,9,13,14,15,26,30,31,33],'Clean a roster, check dispatch rules and look up prices.'],
 advanced:['Advanced',[6,10,11,12,17,18,27,29,32,34,35,36],'Combine conditions, handle missing codes and audit a report.'],
 entry:['Data Entry',[19,20,21,22,23,24,4,13,18],'Prepare a contact list, count paid records and flag missing product codes.'],
 accounts:['Accountant',[1,4,5,6,13,17,25,27,31,35],'Reconcile receipts, verify prices and close a reporting period.'],
 analyst:['Data Analyst',[10,11,14,15,17,31,32,33,34,35,36],'Test dispatch rules and compare team performance with weighted totals.']
};
// Briefs follow each job's route order. Keep the workbook question IDs stable.
const briefs={
 entry:[
  'Prepare the customer import. Strip extra spaces before comparing names.',
  'Create a mailing label. Review the capitalisation before sending it.',
  'Split the reference into a branch prefix and a serial number. Start with the prefix.',
  'Keep the serial as text so the import preserves its leading zeros.',
  'Match the separator required by the receiving system.',
  'Check the cleaned name length against the field limit.',
  'Count the rows to send to the paid orders queue.',
  'Validate the unit price before entering a catalogue line.',
  'Route unknown product codes to manual review instead of entering zero.'
 ],
 accounts:[
  'Record the full order total before separating receipts from pending amounts.',
  'Count paid orders for the receipt register.',
  'Calculate the amount collected. Leave pending orders out.',
  'Reconcile the Pune branch against the paid receipts only.',
  'Compare the invoice unit price with the price list.',
  'Retrieve a second price without relying on a fixed column number.',
  'Check elapsed days between the two dates for the first record.',
  'Determine which month-end date to use as the reporting cut-off.',
  'Audit the East desk activity figure before it goes into the weekly report.',
  'Report the resolution ratio to two decimal places. Keep it as a decimal.'
 ],
 analyst:[
  'Classify each dispatch using both the quantity and quality checks.',
  'Count jobs that passed inspection within the service window.',
  'Check stock before recommending a dispatch.',
  'Locate the matching row before extracting a value.',
  'Return the unit price using a position rather than a fixed row.',
  'Prepare the East desk subtotal for your dashboard.',
  'Compare West service ratings with the team target.',
  'Report a typical call volume without letting one busy shift dominate.',
  'Find the runner-up by solved cases, not calls received.',
  'Compute one shift’s resolution ratio before comparing it with the team.',
  'Divide totals for a volume-weighted result. Do not average individual rates.'
 ]
};
const ids=Array.from({length:36},(_,i)=>i);
const mistakes=()=>Object.keys(pr.errors||{}).map(Number).filter(i=>ids.includes(i));
let retryList=mistakes();
if(!Object.hasOwn(routes,pr.route)&&!(pr.route==='retry'&&retryList.length))pr.route='all';
const track=()=>pr.route==='retry'?retryList:routes[pr.route]?.[1].map(n=>n-1)||ids;
const pending=i=>!pr.done.includes(i)||!!pr.errors?.[i];
function nextInPath(){
 const list=track(),pos=list.indexOf(pr.i);
 return [...list.slice(pos+1),...list.slice(0,pos+1)].find(pending)
}
function choosePath(key,index){
 if(ex)return;
 if(key==='retry'){retryList=mistakes();if(!retryList.length)return}
 pr.route=key;
 const list=track();
 el('progress').open=false;
 show(index??list.find(pending)??list[0])
}
for(const [key,[name]] of Object.entries(routes)){
 const b=document.createElement('button');b.type='button';b.dataset.route=key;
 b.innerHTML='<span>'+name+'</span><small></small>';
 b.onclick=()=>choosePath(key);
 el(['beginner','intermediate','advanced'].includes(key)?'levels':'jobs').append(b)
}
el('all').onclick=()=>choosePath('all',pr.i);
el('retry').onclick=()=>choosePath('retry');
el('retries').onclick=e=>{
 const b=e.target.closest('[data-retry-id]');
 if(b)choosePath('retry',Number(b.dataset.retryId))
};
function continuePath(){
 const next=nextInPath();
 if(next!==undefined)show(next);
 else if(pr.route==='beginner')choosePath('intermediate');
 else if(pr.route==='intermediate')choosePath('advanced');
 else if(pr.done.length===36)section('intro');
 else choosePath('all')
}
el('resume').onclick=()=>{
 continuePath();
 (mode==='intro'?el('intro'):el('task')).scrollIntoView({block:'center'})
};
function renderPath(){
 const left=mistakes(),list=track(),pos=list.indexOf(pr.i),n=pr.done.length;
 for(const b of root.querySelectorAll('[data-route]')){
  const key=b.dataset.route,nums=routes[key][1];
  b.querySelector('small').textContent=nums.filter(x=>pr.done.includes(x-1)).length+' / '+nums.length+' solved';
  b.setAttribute('aria-pressed',String(key===pr.route))
 }
 el('all').setAttribute('aria-pressed',String(pr.route==='all'));
 el('retry').textContent='Review mistakes ('+left.length+')';el('retry').disabled=!left.length;
 el('retry').setAttribute('aria-pressed',String(pr.route==='retry'));
 const route=routes[pr.route];
 const next=nextInPath();
 const message=route?route[2]:pr.route==='retry'?'Correct the saved formulas. Each successful retry leaves the queue.':'Choose a level or try a job task. You can switch without losing work.';
 el('route-copy').textContent=next===undefined?'Route complete. '+(left.length?'Review remaining mistakes or choose another path.':'Choose another path or try the mock test.'):message;
 const brief=briefs[pr.route]?.[pos];
 el('brief').hidden=!brief;
 el('brief').textContent=brief?route[0]+' · '+brief:'';
 el('resume').textContent=next!==undefined?'Continue · Q'+(next+1):pr.route==='beginner'?'Start Intermediate':pr.route==='intermediate'?'Start Advanced':n===36?'Try mock test':'Continue all';
 el('progress-label').textContent='Skills & mistakes · '+n+'/36 solved · '+Math.round(n/36*100)+'%';
 el('meters').innerHTML=groups.map((g,j)=>{
  const count=pr.done.filter(x=>bank[x].g===j).length;
  return '<div>'+g+' · '+count+'/6<progress aria-label="'+g+'" max="6" value="'+count+'"></progress></div>'
 }).join('');
 el('retries').innerHTML=left.map(i=>{
  const err=pr.errors[i];
  return '<button type="button" data-retry-id="'+i+'">Retry Q'+(i+1)+' · '+bank[i].fn+' · '+err.count+' missed<small>'+safe(err.value)+' — '+safe(err.reason)+'</small></button>'
 }).join('');
 el('topic').hidden=pr.route!=='all';
 el('skip').disabled=next===undefined;
 el('prev').disabled=pos===0;el('next').disabled=pos===list.length-1;
 el('group').textContent=groups[current.g]+(pr.route==='all'?'':' · '+(pos+1)+'/'+list.length);
}
function feedback(t,s){
 const a=norm(s);
 const rng=a.match(/[A-D][2-6]:[A-D][2-6]/g)||[];
 const expected=t.f.match(/[A-D][2-6]:[A-D][2-6]/g)||[];
 if(t.fn==='VLOOKUP'&&/,(TRUE|1)\)$/.test(a))return diagnose(t,s);
 if(t.fn==='SUMIFS'&&!a.startsWith('=SUMIFS(D2:D6,'))return diagnose(t,s);
 if(!a.startsWith('='+t.fn+'(')||a.includes('1:')||a.split('(').length!==a.split(')').length)return diagnose(t,s);
 const wrong=rng.find(r=>!expected.includes(r));
 if(wrong&&expected.length){
  const match=expected.find(r=>r[0]===wrong[0]);
  if(match&&match.slice(0,4)===wrong.slice(0,4)&&match[4]>wrong[4])
   return wrong+' stops early. Include row '+match[4]+' as well. '+t.h;
  return 'Check '+wrong+' against the sheet. '+t.h
 }
 return diagnose(t,s)
}
let liveWait;
function liveHelp(){
 clearTimeout(liveWait);el('live').textContent='';
 if(ex||active!=='E2'||modified()||!raw.E2.trim()||valid(current,raw.E2))return;
 liveWait=setTimeout(()=>{
  if(!ex&&mode==='work'&&active==='E2'&&!modified()&&raw.E2.trim()&&!valid(current,raw.E2))
   el('live').textContent=feedback(current,raw.E2)
 },550)
}
function worked(t,i=null){
 return '<div class="xl-solution"><strong>Answer &middot; '+safe(t.v)+'</strong><code>='+safe(t.f)+'</code><p>'+safe(t.why)+'</p>'+(t.check?'<p><b>Check the data</b> &middot; '+safe(t.check)+'</p>':'')+'<button type="button" data-copy-fx>Copy formula</button>'+
 (i===null?'':'<button type="button" data-try="'+i+'">Practise Q'+(i+1)+'</button>')+'</div>'
}
function lessons(g){
 el('find').value=String(g);
 el('lessons').innerHTML=bank.slice(g*6,g*6+6).map((t,n)=>{
  const i=g*6+n;
  return '<details><summary>Q'+(i+1)+'. '+safe(t.fn)+' &middot; '+safe(t.q)+'</summary>'+worked(t,i)+'</details>'
 }).join('')
}
groups.forEach((name,g)=>el('find').add(new Option(name,g)));
el('find').onchange=()=>lessons(Number(el('find').value));
root.addEventListener('click',async e=>{
 const btn=e.target.closest('[data-copy-fx]');
 if(!btn)return;
 const code=btn.parentElement.querySelector('code');
 try{await navigator.clipboard.writeText(code.textContent);btn.textContent='Copied'}
 catch{window.getSelection().selectAllChildren(code);btn.textContent='Selected for copying'}
 setTimeout(()=>btn.textContent='Copy formula',1800)
});
el('lessons').onclick=e=>{
 const btn=e.target.closest('[data-try]');
 if(!btn||ex)return;
 el('reference').open=false;
 show(Number(btn.dataset.try));field.focus({preventScroll:true});el('task').scrollIntoView({block:'start'})
};
function tell(s,ok=false,reveal=false){
 out.textContent=s;out.classList.toggle('good',ok);
 const walk=el('walk');
 walk.hidden=!!ex||!(ok||reveal);
 walk.innerHTML=walk.hidden?'':worked(current)
}
function finishEvent(){root.dispatchEvent(new Event('practice-finish'))}
function section(m){
 mode=m;
 clearTimeout(liveWait);el('live').textContent='';
 el('brief').hidden=true;
 el('paths').hidden=!!ex||m!=='work';
 for(const id of ['intro','work','review','records','daily-panel'])el(id).hidden=m!==id;
 for(const [id,state] of [['practice','work'],['exam','intro'],['history','records'],['daily','daily-panel']]){
  el(id).disabled=!!ex;el(id).setAttribute('aria-pressed',String(ex?id==='exam':m===state))
 }
 el('file').hidden=m!=='work'||!!ex;
 el('heading').textContent=m==='records'?'Test history':m==='review'?'Mock test results':ex?'Recruitment test':m==='intro'?'Timed mock recruitment test':'Excel practice online';
}
function score(){
 const n=ex?ex.a.filter(x=>x.trim()).length:pr.done.length;
 el('score').textContent=n+(ex?' of 12 answered':' of 36 solved');
 el('bar').max=ex?12:36;el('bar').value=n;
 if(ex)pick.options[ex.i].textContent=label(ex.i);
 el('skip').disabled=n===(ex?12:36);
 el('skip').textContent=ex?'Next unanswered':'Next unsolved';
 if(!ex)renderPath();
 if(!ex)groups.forEach((g,i)=>topic.options[i].textContent=g+' ('+pr.done.filter(n=>Math.floor(n/6)===i).length+'/6)')
}
function label(i){return (ex?ex.a[i].trim():pr.done.includes(i))?'\u2713 '+(i+1)+' - '+bank[(ex?36:0)+i].fn:(i+1)+' - '+bank[(ex?36:0)+i].fn}
groups.forEach((g,j)=>topic.add(new Option((j+1)+'. '+g,j)));
function tableRows(s){return '<thead><tr><th></th>'+s[0].map((x,j)=>'<th>'+String.fromCharCode(65+j)+'</th>').join('')+'</tr></thead><tbody>'+s.map((r,j)=>'<tr><th scope="row">'+(j+1)+'</th>'+r.map(x=>'<td>'+safe(x)+'</td>').join('')+'</tr>').join('')+'</tbody>';}
let active='E2',raw={},baseline={},cells={},gridState={},draft='';
const addr=(c,r)=>'ABCDE'[c]+r;
const isSource=id=>Object.hasOwn(baseline,id);
function modified(){return Object.keys(baseline).some(id=>baseline[id]!==raw[id])}
function drawGrid(){
 const calc=calculateSheet(raw);
 for(const [id,input] of Object.entries(cells)){
  const value=calc(id);
  if(input!==document.activeElement)input.value=value;
  input.title=id+'   '+raw[id]+(raw[id].startsWith('=')?'   -> '+value:'');
  input.classList.toggle('chosen',id===active);
  input.classList.toggle('changed',isSource(id)&&raw[id]!==baseline[id]);
  input.classList.toggle('err',value.startsWith('#'));
 }
 const value=calc(active);
 el('value').textContent=active+'  =  '+(value||'-');
 el('dirty').hidden=!modified();
 el('reset-sheet').hidden=!!ex;
 el('where').textContent=active;
 el('go').textContent='Edit '+active;
 el('go').hidden=active==='E2'&&!ex;
 el('back-answer').hidden=active==='E2';
 el('check').textContent=active==='E2'?'Check formula':'Check answer (E2)';
 const solved=!ex&&!modified()&&valid(current,raw.E2);
 el('action').hidden=!!ex;
 el('check').hidden=!!ex||solved;
 el('advance').hidden=!solved;
 el('step').textContent=ex?'':(solved?'Correct!  ':'')+'Question '+(pr.i+1)+' / 36';
 if(solved){
  markSolved();
  el('advance').textContent=nextInPath()===undefined?el('resume').textContent:'Next question →';
  if(out.textContent===''||out.textContent==='Previously solved.')tell('Correct! '+current.v+'. '+current.h,true)
 }
 
}
function selectCell(id){
 clearTimeout(liveWait);el('live').textContent='';
 active=id;field.value=raw[id];draft=raw[id];drawGrid()
}
function editCell(s,fromBar=false){
 if(ex&&Date.now()>=ex.end)return finish(true);
 raw[active]=s;
 if(!fromBar){field.value=s;field.scrollLeft=field.scrollWidth}
 if(active==='E2'){
  const st=ex||pr;st.a[st.i]=s;save(ex?'active':'practice',st);if(ex)score()
 }
 tell('');drawGrid();liveHelp()
}
function focusCell(id){
 const node=cells[id];if(!node||node.readOnly)return;
 node.focus({preventScroll:true});node.select();node.scrollIntoView({block:'nearest',inline:'nearest'})
}
function buildGrid(s){
 baseline={};cells={};active='E2';
 const key=ex?'exam':pr.i;
 if(ex)gridState.exam={};
 raw=gridState[key]??={};
 let html='<thead><tr><th></th>'+[...'ABCDE'].map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>';
 for(let r=1;r<=6;r++){
  html+='<tr><th scope="row">'+r+'</th>';
  for(let c=0;c<5;c++){
   const id=addr(c,r),src=s[r-1]?.[c];
   if(src!==undefined)baseline[id]=String(src);
   raw[id]??=baseline[id]??(id==='E1'?'Answer':'');
   const locked=r===1||!!ex&&id!=='E2';
   html+='<td><input aria-label="'+id+(id==='E2'?' answer':'')+'" data-cell="'+id+'" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="150" '+(locked?'readonly tabindex="-1"':'')+(id==='E2'?' placeholder="=..."':'')+'></td>'
  }
  html+='</tr>'
 }
 raw.E2=(ex||pr).a[(ex||pr).i];
 el('sheet').innerHTML=html+'</tbody>';
 el('sheet').querySelectorAll('input').forEach(input=>{
  const id=input.dataset.cell;cells[id]=input;
  if(input.readOnly)return;
  input.onfocus=()=>{selectCell(id);input.value=raw[id];input.select()};
  input.oninput=()=>editCell(input.value);
  input.onblur=()=>{if(cells[id]===input)input.value=calculateSheet(raw)(id)};
  input.onkeydown=e=>{
   if(e.isComposing)return;
   if(e.key==='Escape'){e.preventDefault();editCell(draft);input.blur();return}
   if(e.key==='Enter'){e.preventDefault();input.blur();if(id==='E2'&&!ex)el('form').requestSubmit();return}
   if(e.key==='Tab'||['ArrowUp','ArrowDown'].includes(e.key)){
    const ids=Object.keys(cells).filter(k=>!cells[k].readOnly);
    const target=e.key==='Tab'?ids[ids.indexOf(id)+(e.shiftKey?-1:1)]:id[0]+(+id[1]+(e.key==='ArrowUp'?-1:1));
    if(target&&cells[target]&&!cells[target].readOnly){e.preventDefault();focusCell(target)}
   }
  }
 });
 el('guide').textContent=ex?'Enter your formula in E2. Source data is locked during the test.':'Type a formula starting with = in E2 or the formula bar. Correct answers count automatically. Only E2 is saved after reload.';
 selectCell('E2');
 const area=el('viewport');
 el('pan').hidden=area.scrollWidth<=area.clientWidth;
 area.scrollLeft=area.scrollWidth;
}
el('left').onclick=()=>{el('viewport').scrollLeft=0};
el('right').onclick=()=>{el('viewport').scrollLeft=el('viewport').scrollWidth};
new ResizeObserver(()=>{const area=el('viewport');el('pan').hidden=area.scrollWidth<=area.clientWidth}).observe(el('viewport'));
field.onfocus=()=>{draft=raw[active]};
field.onkeydown=e=>{if(e.key==='Escape'){editCell(draft);field.blur()}};
el('go').onclick=()=>focusCell(active);
el('back-answer').onclick=()=>focusCell('E2');
el('reset-sheet').onclick=()=>{delete gridState[pr.i];show(pr.i);tell('Original data restored. Your E2 answer was kept.')};

function show(i){
 if(ex&&Date.now()>=ex.end)return finish(true);
 if(!ex&&pr.route==='retry'&&!retryList.includes(i)&&retryList.length&&!current)i=retryList[0];
 if(!ex&&!track().includes(i))pr.route='all';
 const st=ex||pr;st.i=i;save(ex?'active':'practice',st);section('work');
 const t=bank[(ex?36:0)+i],s=sheets[t.g];current=t;
 for(const id of ['topic','hint','show','reset','check','reference'])el(id).hidden=!!ex;
 el('submit').hidden=el('clock').hidden=!ex;
 if(ex){el('reference').open=false;el('lessons').replaceChildren()}
 else lessons(t.g);
 topic.value=String(t.g);pick.replaceChildren();
 for(const j of ex?ids.slice(0,12):track())pick.add(new Option(label(j),j));
 pick.value=String(i);el('group').textContent=groups[t.g];score();
 buildGrid(s);
 el('file').href='data:text/csv;charset=utf-8,'+encodeURIComponent(s.map(r=>r.join(',')).join('\r\n')+'\r\n');
 el('file').download='excel-'+groups[t.g].toLowerCase().replaceAll(' ','-')+'.csv';
 el('task').textContent=t.fn+' - '+t.q;
 field.value=st.a[i];
 if(ex){el('prev').disabled=i===0;el('next').disabled=i===st.a.length-1}
 if(!ex&&!modified()&&valid(current,raw.E2))tell('Correct! '+current.v+'. '+current.h,true);else tell(ex?'':pr.errors?.[i]?.reason||(pr.done.includes(i)?'Previously solved.':''));
}
el('skip').onclick=()=>{
 if(!ex){continuePath();field.focus();return}
 const st=ex;
 for(let d=1;d<=st.a.length;d++){
  const j=(st.i+d)%st.a.length;
  if(!st.a[j].trim()){show(j);field.focus();return}
 }
};
pick.onchange=()=>show(Number(pick.value));topic.onchange=()=>show(Number(topic.value)*6);
function stepPath(d){
 const list=ex?ids.slice(0,12):track(),i=list[list.indexOf((ex||pr).i)+d];
 if(i!==undefined)show(i)
}
el('prev').onclick=()=>stepPath(-1);el('next').onclick=()=>stepPath(1);
field.oninput=()=>editCell(field.value,true);
el('hint').onclick=()=>{if(!ex)tell(current.h)};
el('show').onclick=()=>{if(!ex)tell(modified()?'Example using the original data. Restore the sheet to practise.':'Worked example for E2. Enter your formula to earn credit.',false,true)};
function markSolved(){
 if(ex)return;
 if(pr.errors?.[pr.i]){
  delete pr.errors[pr.i];save('practice',pr);score()
 }
 if(pr.done.includes(pr.i))return;
 pr.done.push(pr.i);save('practice',pr);pick.selectedOptions[0].textContent=label(pr.i);score();
 if(pr.done.length===36)finishEvent()
}
el('advance').onclick=()=>{
 if(ex||modified()||!valid(current,raw.E2))return;
 continuePath();
 if(mode==='intro'){el('intro').scrollIntoView({block:'center'});return}
 el('task').scrollIntoView({block:'center'});field.focus({preventScroll:true});field.select()
};
el('form').onsubmit=e=>{
 e.preventDefault();
 if(!ex&&active!=='E2'&&document.activeElement===field){field.blur();tell('Cell '+active+' updated. Select Back to E2 to enter your answer.');return}
 if(ex){if(Date.now()>=ex.end)return finish(true);if(ex.i<11)show(ex.i+1);else tell('Use Submit test to finish.');return}
 if(modified())return tell('Your sheet uses edited data. Restore the original data before checking E2.');
 clearTimeout(liveWait);el('live').textContent='';
 if(!valid(current,raw.E2)){
  if(!raw.E2.trim())return tell('Enter a formula in E2 before checking.');
  const reason=feedback(current,raw.E2);
  pr.errors??={};
  pr.errors[pr.i]={value:raw.E2,reason,count:(pr.errors[pr.i]?.count||0)+1};
  save('practice',pr);renderPath();
  return tell(reason+' Saved for review.')
 }
 markSolved();
 tell('Correct! '+current.v+'. '+current.h,true)
};
el('reset').onclick=()=>{if(confirm('Clear practice answers, mistakes and progress? Your test history will stay.')){gridState={};retryList=[];pr=fresh();pr.route='all';show(0)}};
el('practice').onclick=()=>show(pr.i);
el('exam').onclick=el('again').onclick=()=>section('intro');
const clock=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
function tick(){
 if(!ex)return;
 const left=Math.ceil((ex.end-Date.now())/1000);
 if(left<=0)return finish(true);
 el('clock').textContent=clock(left);el('clock').classList.toggle('low',left<=60)
}
el('start').onclick=()=>{if(ex)return;ex={i:0,a:Array(12).fill(''),end:Date.now()+900000};show(0);tick()};
el('submit').onclick=()=>{if(ex&&confirm('Submit now? '+ex.a.filter(a=>!a.trim()).length+' unanswered. You cannot edit after submitting.'))finish(Date.now()>=ex.end)};
function finish(timeout){
 if(!ex)return;
 const a=ex.a,points=a.map((s,i)=>Number(valid(bank[36+i],s))),total=points.reduce((a,b)=>a+b,0);
 const rec={id:ex.end,at:Math.min(Date.now(),ex.end),seconds:timeout?900:Math.max(0,Math.round((Date.now()-ex.end+900000)/1000)),a,points,total,timeout};
 history=[rec,...read('scores',history).filter(x=>x.id!==rec.id)].slice(0,20);
 ex=null;save('scores',history);save('active',null);finishEvent();review(0)
}

function date(r){return new Date(r.at).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit'})}
const pct=r=>Math.round(r.total*100/12)+'%';
const diff=(n,p)=>p==null?'First test':n===p?'No change':(n>p?'+':'')+(n-p)+' pts';
const meter=pairs=>'<div class="xl-meter">'+pairs.map(([n,s])=>'<div><b>'+safe(n)+'</b>'+s+'</div>').join('')+'</div>';
// Each pair in the mock test maps to a specific exercise and a downloadable workbook.
const revision=[
 [0,'start','Orders','Read the five amounts before calculating the smallest order.'],
 [5,'sales','Practice','Check the status and city columns against the same rows before adding amounts.'],
 [6,'dispatch','Dispatch','Test just below, at and above a deadline. The equality case can change the label.'],
 [7,'dispatch','Dispatch','Test each requirement alone, then combine both with AND.'],
 [13,'start','Prices','Check that the lookup and return ranges start on the same row.'],
 [16,'lookup','Practice','Find the relative position first. Use it in INDEX to return the stock value.'],
 [19,'start','Contacts','Compare UPPER and PROPER on the same name to see which letters change.'],
 [22,'start','Contacts','Remove the separator with empty text. Check that the digits stay intact.'],
 [24,'start','Dates','Subtract across a month boundary. Check whether the start day counts.'],
 [25,'start','Dates','Mark weekend days before counting the working days in the range.'],
 [30,'sales','Practice','Match the desk in one column and add the call volume from another.'],
 [3,'count','Practice','Count values exactly on the boundary as well as those above it.']
];
let reviewing;
function revisionPlan(record){
 reviewing=record;
 const panel=el('plan');
 // Work on attempted mistakes first. Break ties by the lower section score.
 const gaps=revision.map((_,i)=>i).filter(i=>!record.points[i]&&!el('answers').querySelector('form[data-retry="'+i+'"][data-correct]'));
 const priority=i=>(record.a[i].trim()?0:2)+record.points[i%2===0?i+1:i-1];
 gaps.sort((a,b)=>priority(a)-priority(b)||a-b);
 const i=gaps[0];
 if(i===undefined){
  panel.innerHTML='<strong>'+(record.total===12?'All six skills passed':'All missed questions corrected. Original score saved.')+'</strong><p>Next, flag late invoices and explain which rule controls the colour when two rules match.</p><div class="xl-steps"><a href="/jobe3-career-guides/online-jobs/conditional-formatting-in-excel/#cf-lab">Open the rule editor</a><a href="#book-format">Get the invoice workbook</a></div>';
  return
 }
 const [target,key,sheet,explanation]=revision[i],t=bank[36+i];
 panel.innerHTML='<strong>Next practice &middot; '+safe(groups[t.g])+'</strong><p>Q'+(i+1)+' &middot; '+safe(t.fn)+' &middot; '+(record.a[i].trim()?'Incorrect':'Unanswered')+'</p><p>'+explanation+'</p><div class="xl-steps"><button type="button" class="xl-primary" data-retry-now="'+i+'">Retry Q'+(i+1)+'</button>'+(bank[target].fn===t.fn?'<button type="button" data-study="'+target+'">Practise '+safe(t.fn)+'</button>':'')+'<a href="#book-'+key+'">Workbook &middot; '+sheet+' tab</a></div>'
}
el('plan').onclick=e=>{
 if(ex)return;
 const retry=e.target.closest('[data-retry-now]');
 if(retry){
  const form=el('answers').querySelector('form[data-retry="'+retry.dataset.retryNow+'"]');
  form.closest('details').open=true;form.scrollIntoView({block:'center'});form.querySelector('input').focus({preventScroll:true});return
 }
 const b=e.target.closest('[data-study]');if(!b)return;
 show(+b.dataset.study);el('task').scrollIntoView({block:'center'})
};
function workbookGuide(){
 if(ex)return;
 const lookup=/^#xl-lookup-(13|14)$/.exec(location.hash) || /^#xl-sum-([56])$/.exec(location.hash);
 if(lookup){show(Number(lookup[1])-1);el('pick').scrollIntoView({block:'center'});return} if(location.hash==='#xl-exam'){el('exam').click();el('exam').scrollIntoView({block:'center'});return}
 if(location.hash!=='#xl-reference')return;
 show(pr.i);el('reference').open=true;el('reference').scrollIntoView({block:'start'})
}
window.addEventListener('hashchange',workbookGuide);
document.querySelector('#book-start a[href="#xl-reference"]').onclick=()=>{if(location.hash==='#xl-reference')workbookGuide()};
document.querySelector('#book-start a[href="#excel-lab"]').onclick=()=>{if(!ex)show(pr.i)};
function review(idx){
 section('review');const r=history[idx],prev=history[idx+1],blank=r.a.filter(s=>!s.trim()).length;
 const data=groups.map((name,j)=>[name,r.points[j*2]+r.points[j*2+1],prev?prev.points[j*2]+prev.points[j*2+1]:null]);
 el('card').innerHTML='<h3>Excel mock recruitment test</h3><div class="xl-small">'+date(r)+' &middot; '+(r.timeout?'Time expired':'Submitted')+' &middot; Practice only</div>'+meter([[r.total+'/12','Correct'],[pct(r),'Score'],[clock(r.seconds),'Time']])+
 '<strong>'+(r.total>=9?'Practice target reached':'Keep practising')+'</strong> &middot; '+blank+' blank &middot; '+(12-blank-r.total)+' incorrect<p class="xl-small">'+(prev?diff(r.total,prev.total)+' vs previous ('+prev.total+'/12 in '+clock(prev.seconds)+')':'No earlier result in the saved history.')+'</p><table><thead><tr><th>Skill</th><th>Score</th><th>Previous</th></tr></thead><tbody>'+data.map(([name,n,p])=>'<tr><td>'+name+'</td><td>'+n+'/2</td><td>'+(p==null?'-':p+'/2')+'</td></tr>').join('')+'</tbody></table>';
 const missed=12-r.total;
 el('answers').innerHTML='<h3>Review all 12 answers</h3>'+(missed?'<div class="xl-small">Retry missed questions without changing your original score. Retry progress lasts until you leave this review.</div><div class="xl-nav"><button id="xl-filter">Missed only</button><strong id="xl-retried" role="status">0 of '+missed+' corrected</strong></div>':'<p>All 12 correct. Try a different practice topic to build speed.</p>')+r.a.map((s,j)=>{
 const t=bank[36+j];return '<details data-missed="'+(1-r.points[j])+'"><summary>'+(j+1)+'. '+t.fn+' - '+(r.points[j]?'Correct':s.trim()?'Incorrect':'Blank')+'</summary>'+safe(t.q)+'<table aria-label="Question data">'+tableRows(sheets[t.g])+'</table><p>Your entry <code>'+safe(s||'-')+'</code></p>'+(r.points[j]?'':'<form data-retry="'+j+'"><label>Try again<input aria-label="Retry question '+(j+1)+'" maxlength="150" placeholder="=FUNCTION(range)" autocomplete="off" spellcheck="false"></label><button class="xl-primary">Check retry</button><output aria-live="polite"></output></form>')+'<details><summary>Worked solution</summary>'+worked(t)+'</details><button data-topic="'+t.g+'">Practise '+groups[t.g]+'</button></details>'
 }).join('');
 revisionPlan(r);
 el('card').scrollIntoView({block:'nearest'})
}
el('answers').onsubmit=e=>{
 e.preventDefault();
 const form=e.target,t=bank[36+Number(form.dataset.retry)],s=form.querySelector('input').value,ok=valid(t,s),msg=form.querySelector('output');
 msg.classList.toggle('good',ok);
 msg.textContent=ok?'Correct! '+t.v+'. '+t.h:diagnose(t,s);
 if(ok){
  form.dataset.correct='yes';revisionPlan(reviewing);
  el('answers').querySelectorAll('output button').forEach(b=>b.remove());
  const next=el('plan').querySelector('[data-retry-now]');
  if(next){
   const jump=document.createElement('button');jump.type='button';jump.textContent='Next missed question';
   jump.onclick=()=>el('plan').querySelector('[data-retry-now]')?.click();msg.append(' ',jump)
  }else msg.append(' All missed questions corrected. Your original score is unchanged.')
  form.querySelector('input').readOnly=true;form.querySelector('button').disabled=true
 }
 const all=el('answers').querySelectorAll('form').length,n=el('answers').querySelectorAll('[data-correct]').length;
 el('retried').textContent=n+' of '+all+' corrected';
};
el('answers').addEventListener('click',e=>{
 if(e.target.id!=='xl-filter')return;
 const on=e.target.textContent==='Missed only';
 e.target.textContent=on?'Show all':'Missed only';
 el('answers').querySelectorAll('[data-missed="0"]').forEach(row=>row.hidden=on);
});
el('answers').onclick=e=>{if(e.target.dataset.topic!==undefined){show(+e.target.dataset.topic*6);root.scrollIntoView({block:'start'})}};
el('history').onclick=()=>{
 section('records');const h=history;
 el('records').innerHTML=h.length?meter([[h.length,'Attempts'],[Math.max(...h.map(r=>r.total))+'/12','Best'],[Math.round(h.reduce((s,r)=>s+r.total,0)*100/(12*h.length))+'%','Average']])+
 '<div class="xl-small">Last 20 attempts on this browser. Each change compares points with the preceding test. Retakes use the same questions.</div>'+h.map((r,i)=>'<div class="xl-nav xl-small"><span>'+date(r)+'<br>'+r.total+'/12 - '+clock(r.seconds)+' - '+diff(r.total,h[i+1]?.total)+'</span><button data-index="'+i+'">Review</button></div>').join('')+'<button id="xl-clear">Clear test history</button>':'<p>No test scores yet. Complete a mock test to see your comparison here.</p>'
};
el('records').onclick=e=>{
 if(e.target.dataset.index!==undefined)review(+e.target.dataset.index);
 if(e.target.id==='xl-clear'&&confirm('Permanently remove all saved test scores and answers in this browser?')){history=[];save('scores',history);el('card').replaceChildren();el('answers').replaceChildren();el('history').click()}
};
window.addEventListener('beforeprint',()=>{
 if(mode!=='review')return;
 document.getElementById('xl-print-card')?.remove();
 const card=el('card').cloneNode(true);card.id='xl-print-card';card.hidden=true;document.body.append(card)
});
window.addEventListener('afterprint',()=>document.getElementById('xl-print-card')?.remove());
el('print').onclick=()=>window.print();
show((ex||pr).i);workbookGuide();tick();setInterval(tick,500);window.addEventListener('pageshow',tick);
// India uses UTC+05:30 throughout the year.
const dayNumber=()=>Math.floor((Date.now()+19800000)/86400000);
let dailyDay=-1,round,items,source,records=read('daily',{});
const dailyKey=n=>new Date(n*86400000).toISOString().slice(0,10);
function saveRound(){
 records[dailyKey(dailyDay)]=round;
 save('daily',records)
}
function dailyStatus(){
 const today=dailyKey(dailyDay),done=round.done.length===3;
 let n=0,j=dailyDay-(done?0:1);
 while(records[dailyKey(j)]?.done.length===3){n++;j--}
 el('day-score').innerHTML=meter([[round.done.length+'/3','Solved'],[n,'Day streak'],[Object.values(records).filter(x=>x.done.length===3).length,'Days done']]);
 el('day-week').innerHTML=Array.from({length:7},(_,i)=>{
 const k=dailyKey(dailyDay-6+i),count=records[k]?.done.length||0;
 return '<span class="'+(count===3?'full':'')+'" title="'+k+'">'+k.slice(-2)+'<br>'+(count===3?'&#10003;':count+'/3')+'</span>'
 }).join('');
 el('day-done').textContent=done?'Challenge complete. Come back after midnight in India for the next set.':'Finish all three to count today. The last seven dates appear above.';
 el('daily').textContent=done?'Daily \u2713':'Daily'
}
function makeDaily(){
 dailyDay=dayNumber();
 const key=dailyKey(dailyDay),g=dailyDay%6,offset=Math.floor(dailyDay/6)%6;
 round=records[key]||{a:['','',''],done:[]};
 items=[0,2,4].map(k=>bank[6*g+(offset+k)%6]);
 source=sheets[g].map(r=>r.slice());
 let seed=dailyDay;
 const random=max=>{seed=(seed*1664525+1013904223)>>>0;return seed%max};
 for(let r=1;r<source.length;r++){
  const row=source[r];
  if(g===0)row[3]=50+25*random(60);
  if(g===1){row[1]=10+random(35);row[3]=1+random(5)}
  if(g===2){row[2]=10+5*random(25);row[3]=random(80)}
  if(g===3){row[0]=['in','uk','us','au'][random(4)]+'-'+String(random(1000)).padStart(3,'0');row[1]='  '+['pRiYA','NEIL','arJUN','diYa','ANITA','rOhAN'][random(6)]+'  '}
  if(g===4){const start=dailyDay+random(28);row[1]=dailyKey(start);row[2]=dailyKey(start+1+random(8))}
  if(g===5){row[1]=15+random(35);row[2]=row[1]-random(12);row[3]=2+random(4)}
 }
 el('day-title').textContent=groups[g]+' - '+key+' IST';
 el('day-sheet').innerHTML=tableRows(source);
 el('day-questions').innerHTML=items.map((t,i)=>'<form data-n="'+i+'"><label><b>'+(i+1)+'. '+t.fn+'</b> '+safe(t.q)+'<input type="text" maxlength="150" placeholder="=FUNCTION(range)" autocomplete="off" spellcheck="false" autocapitalize="off" required></label><button type="submit" class="xl-primary">Check answer</button> <button type="button" data-help="'+i+'">Hint</button><output aria-live="polite"></output><details><summary>Show answer and method</summary></details></form>').join('');
 for(const form of el('day-questions').querySelectorAll('form')){
  const i=+form.dataset.n;
  form.querySelector('input').value=round.a[i];
  form.querySelector('details').insertAdjacentHTML('beforeend',worked({...items[i],v:dailyResult(i),check:''}));
  if(round.done.includes(i))markDaily(form,i)
 }
 el('day-lesson').onclick=()=>{show(g*6);root.scrollIntoView({block:'start'})};
 dailyStatus()
}
function dailyResult(i){
 const raw={};source.forEach((r,k)=>r.forEach((v,c)=>raw[addr(c,k+1)]=String(v)));
 raw.E2='='+items[i].f;
 return calculateSheet(raw)('E2')
}
function markDaily(form,i){
 form.querySelector('output').textContent='Correct! Result: '+dailyResult(i)+'  -  Example: ='+items[i].f;
 form.querySelector('details').open=true;
 form.querySelector('output').className='good';
 form.querySelector('input').readOnly=true;
 for(const btn of form.querySelectorAll(':scope > button'))btn.hidden=true
}
function nextDay(){
 if(mode==='daily-panel'&&dayNumber()!==dailyDay){makeDaily();return true}
 return false
}
el('daily').onclick=()=>{section('daily-panel');el('heading').textContent='Daily Excel Challenge';makeDaily()};
el('day-questions').oninput=e=>{
 if(nextDay())return;
 const i=Number(e.target.form.dataset.n);round.a[i]=e.target.value;saveRound();
 e.target.form.querySelector('output').textContent=''
};
el('day-questions').onclick=e=>{
 if(nextDay()||e.target.dataset.help===undefined)return;
 const i=+e.target.dataset.help;
 e.target.form.querySelector('output').textContent='Use '+items[i].fn+' with '+items[i].f.match(/[A-D][2-6](?::[A-D][2-6])?/g).join(' and ')+'. Check the range and argument order.'
};
el('day-questions').onsubmit=e=>{
 e.preventDefault();if(nextDay()||mode!=='daily-panel')return;
 const form=e.target,i=+form.dataset.n,s=form.querySelector('input').value;
 if(round.done.includes(i))return;
 if(!valid(items[i],s)){form.querySelector('output').textContent='Try again with '+items[i].fn+'. Check the range, quotes and the order of arguments.';return}
 round.a[i]=s;round.done.push(i);saveRound();markDaily(form,i);dailyStatus()
};
setInterval(nextDay,1000);window.addEventListener('pageshow',nextDay);
if(records[dailyKey(dayNumber())]?.done.length===3)el('daily').textContent='Daily \u2713';
if(location.hash==='#daily-excel-challenge'&&!ex)el('daily').click();
window.addEventListener('hashchange',()=>{if(location.hash==='#daily-excel-challenge'&&!ex)el('daily').click()});

})();
})();