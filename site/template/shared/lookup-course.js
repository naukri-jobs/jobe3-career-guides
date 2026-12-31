(() => {
'use strict';
const $=s=>document.getElementById('vl-'+s), input=$('input'), chooser=$('group');
const downloadLinks=Array.from(document.querySelectorAll('a[href="#vl-files"]'),link=>({link,label:link.textContent}));
const storageKey='jobe3.lookup.30.v1'+(window.lab?.daily?'.'+window.lab.seed:'');
const initial=()=>({seed:window.lab?.daily?window.lab.seed:Math.floor(Math.random()*600),solved:[],miss:[],history:[],at:0});
let data=initial(),persistent=true;
function readPractice(){
 try{
 const saved=JSON.parse(localStorage.getItem(storageKey));
 const valid=i=>Number.isInteger(i)&&i>=0&&i<30;
 if(saved&&Number.isSafeInteger(saved.seed)&&saved.seed>=0&&valid(saved.at)&&[saved.solved,saved.miss,saved.history].every(Array.isArray)){
   const solved=[...new Set(saved.solved.filter(valid))];
   return {seed:saved.seed,at:saved.at,solved,miss:[...new Set(saved.miss.filter(i=>valid(i)&&!solved.includes(i)))],history:saved.history.filter(x=>typeof x==='string').slice(0,10)};
 }
 }catch{persistent=false}
}
data=readPractice()||data;
function save(){
 try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{persistent=false}
 $('save').textContent=persistent?'Progress and up to 10 test scores stay in this browser.':'Progress is available in this tab only.';
}
let sets=lookupSets(data.seed),at=data.at,attempts={},exam=null,review=false,interval;
const current=()=>sets[Math.floor(at/5)], item=()=>current().items[at%5];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const correct=i=>data.solved.includes(i);
const unique=(list,i)=>{if(!list.includes(i))list.push(i)};
function record(i,ok){
 if(ok){unique(data.solved,i);data.miss=data.miss.filter(x=>x!==i)}
 else{unique(data.miss,i);data.solved=data.solved.filter(x=>x!==i)}
}
function syntaxIssue(s){
 const unquoted=s.replace(/"[^"]*"/g,'');
 if(unquoted.includes(',')&&unquoted.includes(';'))return 'Use one separator throughout the formula, either commas or semicolons.';
 if(/[\w$]\s+[\w$]/.test(unquoted))return 'Keep function names and cell references together. For example, use VLOOKUP and F2.';
 if(unquoted.replace(/(^|[^\w$])\$?[A-Za-z]{1,3}\$?[1-9]\d*(?![\w$])/g,'$1').includes('$'))return 'Place a single $ before the column or row you want to lock, as in $A$2.';
 return '';
}
function normal(s){
 return s.trim().split(/("[^"]*")/).map((t,i)=>i%2?t:t.toUpperCase().replace(/[\s$]/g,'').replaceAll(';',',').replaceAll("'RATES'!","RATES!").replaceAll('FALSE()','FALSE').replace(/,0\)/g,',FALSE)')).join('');
}
// Match expressions built from the current question. Never run a submitted formula.
// An accidental match on this data (for example, a hard-coded price) gets no credit.
function acceptedForms(t){
 const forms=new Set([normal(t.expr)]);
 const key=t.ref,qty='H'+t.r,range=normal(t.range),column='ABCD'[t.col-1];
 const count='COUNTIF(A2:A7,'+key+')';
 if(t.mode==='count'){
   forms.add('=COUNTIF(A2:A7,"="&'+key+')');
   return forms;
 }
 const keys=t.composite?[key+'&"-"&'+qty,'CONCAT('+key+',"-",'+qty+')','CONCATENATE('+key+',"-",'+qty+')',
   'TEXTJOIN("-",TRUE,'+key+','+qty+')','TEXTJOIN("-",FALSE,'+key+','+qty+')']:[key];
 const indices=[String(t.col),'COLUMN('+column+'1)','COLUMN('+column+t.r+')',
    'COLUMNS(A1:'+column+'1)','COLUMNS(A2:'+column+'2)','COLUMNS(A2:'+column+'7)'];
 for(const lookup of keys)for(const index of indices){
   const fn='VLOOKUP('+lookup+','+range+','+index+',FALSE)';
   if(t.mode==='total'){
     for(const [left,right] of [[fn,qty],[qty,fn]]){
       forms.add('='+left+'*'+right);
       forms.add('=PRODUCT('+left+','+right+')');
     }
   }else if(t.mode==='guard'){
     for(const cmp of [count+'=1','1='+count])forms.add('=IF('+cmp+','+fn+',"Review")');
     for(const cmp of [count+'<>1','1<>'+count])forms.add('=IF('+cmp+',"Review",'+fn+')');
   }else if(t.mode==='ifna'||t.mode==='iferror'){
     forms.add('='+t.mode.toUpperCase()+'('+fn+',"Missing")');
   }else forms.add('='+fn);
 }
 return forms;
}
function alternate(t){
 const s=t.expr,r=t.r;
 if(t.composite)return [s.replace('F'+r+'&"-"&H'+r,'CONCAT(F'+r+',"-",H'+r+')'),'CONCAT joins the item and colour with the same hyphen used in column A.'];
 if(t.mode==='total')return ['=PRODUCT(H'+r+','+s.slice(1).split('*')[0]+')','PRODUCT multiplies the quantity by the unit price. Both cells here contain numbers.'];
 if(t.mode==='count')return [s.replace(',F',',"="&F'),'The equals sign makes the exact comparison explicit for these product codes.'];
 if(t.mode==='guard')return [s.replace('=1,','<>1,"Review",').replace(',"Review")',')'),'Test for zero or multiple matches first. Return the price only when exactly one row matches.'];
 const last='ABCD'[t.col-1];
 return [s.replace(','+t.col+',FALSE)',',COLUMNS($A$2:$'+last+'$2),0)'),'COLUMNS counts from A through '+last+' to give '+t.col+'. A final 0 requires an exact match.'];
}
function matches(value,t){
 if(value.length>240||syntaxIssue(value))return false;
 const v=normal(value);
 if(!v.startsWith('='))return false;
 let expr=v.slice(1);
 while(expr.startsWith('(')&&expr.endsWith(')')){
   let depth=0;
   for(let i=0;i<expr.length-1;i++){
     if(expr[i]==='(')depth++;
     if(expr[i]===')'&&--depth===0)return false;
   }
   expr=expr.slice(1,-1);
 }
 return acceptedForms(t).has('='+expr);
}
function message(t,mode=''){
 $('feedback').textContent=t;$('feedback').dataset.state=mode;
}
function hintFor(answer,t){
 const issue=syntaxIssue(answer);if(issue)return issue;
 const s=normal(answer);
 if(!s.startsWith('='))return 'Begin the Excel formula with =.';
 if(!s.includes(t.ref))return 'Use the request in '+t.ref+' rather than a fixed code.';
 if(t.composite&&(!s.includes('H'+t.r)||!s.includes('"-"')))return t.tip;
 if(t.mode==='count'||t.mode==='guard')return t.tip;
 if(!s.includes(normal(t.range)))return 'Check the full range. Use '+t.range+' with the key in its first column.';
 if(!s.includes(',FALSE)'))return 'Set the last VLOOKUP argument to FALSE or 0 for an exact match.';
 if(!s.includes(','+t.col+',FALSE)')&&!s.includes(',COLUMN'))return 'Count columns from A as 1. Return the '+current().headers[t.col-1]+' field.';
 return t.tip+' Use the requested formula pattern and exact fallback text.';
}
function progress(){
 const count=exam?Object.values(exam.answers).filter(value=>value.trim()).length:data.solved.length;
 $('bar').max=exam?5:30;$('bar').value=count;
 $('bar').setAttribute('aria-label',exam?'Questions answered':'Questions solved');
 $('progress').textContent=count+(exam?' / 5 answered':' / 30 solved');
 $('review').textContent=review?'All tasks':'Review misses ('+data.miss.length+')';
 $('review').disabled=!data.miss.length&&!review;
 $('history').innerHTML=sets.map((s,i)=>'<div>'+s.label+' · '+s.items.filter((t,j)=>correct(i*5+j)).length+'/5</div>').join('')+
   (data.history.length?'<b>Latest timed tests</b>'+data.history.map(x=>'<div>'+esc(x)+'</div>').join(''):'');
 const numbers=$('numbers');numbers.replaceChildren();
 const indices=review?[...new Set([...data.miss,at])].sort((a,b)=>a-b):current().items.map((_,j)=>Math.floor(at/5)*5+j);
 for(const i of indices){
   const btn=document.createElement('button');btn.textContent=String(i+1);
   const status=exam?exam.answers[i]?.trim()?'answered':'':correct(i)?'solved':data.miss.includes(i)?'retry':'';
   btn.setAttribute('aria-label','Question '+(i+1)+' '+status);btn.dataset.state=status;
   btn.setAttribute('aria-pressed',i===at);btn.onclick=()=>{at=i;show()};numbers.append(btn);
 }
}
function show(){
 cancelSubmission();
 $('session').hidden=$('time-left').hidden=!exam;
 if(exam){storeExam();$('check').setAttribute('aria-controls','vl-confirm')}
 else{$('check').removeAttribute('aria-controls');$('check').removeAttribute('aria-expanded')}
 $('clear').dataset.ask='';$('clear').textContent='Clear progress';
 const s=current(),t=item(),g=Math.floor(at/5);
 chooser.value=String(g);
 $('browse').hidden=!!exam;chooser.disabled=review;
 for(const id of ['solution','hint','exam','record','files'])$(id).hidden=!!exam;
 for(const {link,label} of downloadLinks){
   link.setAttribute('href',exam?'#vl-task':'#vl-files');
   link.textContent=exam?'Return to the timed test. Downloads unlock after submission.':label;
 }
 $('solution').open=false;$('record').open=false;
 $('quick').hidden=at!==0||!!exam;
 $('no').textContent=exam?'INTERVIEW · '+(at-24)+' OF 5':'QUESTION '+(at+1)+' OF 30  /  '+s.name.toUpperCase();
 $('prompt').textContent=t.prompt;$('context').textContent=s.context;
 const heads=['#',...s.headers.map((h,i)=>String.fromCharCode(65+i)+' · '+h)];
 $('source').innerHTML='<table aria-label="'+s.name+' worksheet"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
 s.rows.map((row,i)=>'<tr><th scope="row">'+(i+2)+'</th>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 $('choice').replaceChildren();
 s.headers.forEach((h,j)=>{
   const b=document.createElement('button');b.textContent=String.fromCharCode(65+j)+' · '+h;
   b.onclick=()=>{input.value='=VLOOKUP(F2,$A$2:$D$7,'+(j+1)+',FALSE)';input.oninput();input.focus({preventScroll:true});message(j===3?'Column D contains prices. Check your formula.':'This returns '+h+'. Look for the price in INR.');};
   $('choice').append(b);
 });
 $('key').textContent=(s.name==='Rates'?'Requests · ':'')+t.ref+' = '+t.key+(t.other?'     H'+t.r+' = '+t.other:'')+'   →   G'+t.r;
 $('cell').textContent='G'+t.r;
 input.value=(exam?exam.answers:attempts)[at]||'';
 input.placeholder=t.mode==='count'?'=COUNTIF(…)':t.mode==='guard'?'=IF(…)':t.mode.startsWith('if')?'='+t.mode.toUpperCase()+'(…)':'=VLOOKUP(…)';
 $('check').textContent=exam?'Review & submit':'Check answer';
 $('next').textContent=review?'Next miss →':at===29?(exam?'First question':'Back to start'):'Next →';
 $('code').textContent=exam?'':t.expr;
 const [example,method]=exam?['','']:alternate(t);
 $('example').textContent=example;$('method').textContent=method;
 $('why').textContent=exam?'':'Result: '+t.result+'. '+t.evidence+' '+t.reason;
 $('csv').download=s.name+'-source.csv';
 $('csv').href='data:text/csv;charset=utf-8,'+encodeURIComponent([s.headers,...s.rows].map(r=>r.join(',')).join('\r\n'));
 message(exam?'':correct(at)?'Solved. Try it again or move to another question.':'');
 if(!exam){data.at=at;save()}
 progress();
}
function updateSource(){
 chooser.replaceChildren(...sets.map((s,i)=>new Option(s.label,i)));
}
function completed(){document.getElementById('lookup-lab')?.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}))}
function check(){
 const t=item(),value=input.value.trim();
 if(!value){message('Enter a formula in G'+t.r+' first.');input.focus();return}
 const ok=matches(value,t);
 record(at,ok);save();progress();
 message(ok?(normal(value)===normal(t.expr)?'Correct':'Correct · equivalent formula')+' · '+t.result+' — '+t.reason:hintFor(value,t),ok?'ok':'miss');
 if(ok){completed();$('solution').open=true;if(data.solved.length===30)window.lab?.score(30,30,'30 VLOOKUP exercises')}
 if(review&&!data.miss.length){review=false;chooser.disabled=false;$('next').textContent=at===29?'Back to start':'Next →';progress()}
}
input.oninput=()=>{
 if(exam&&Date.now()>=exam.until){finish();return}
 (exam?exam.answers:attempts)[at]=input.value;
 $('solution').open=false;message('');
 if(exam){cancelSubmission();storeExam();progress()}
};
$('insert').onclick=()=>{input.value=item().expr;input.oninput();input.focus()};
$('use-alt').onclick=()=>{
 if(exam)return;
 input.value=alternate(item())[0];input.oninput();input.focus();
};
$('hint').onclick=()=>message(item().tip);
$('form').onsubmit=e=>{e.preventDefault();if(exam)advance();else check()};
$('check').onclick=e=>{e.preventDefault();if(exam)requestSubmission();else check()};
input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(exam)advance();else check()}});
function advance(){
 if(review){
   const misses=data.miss.slice().sort((a,b)=>a-b);at=misses.find(i=>i>at)??misses[0];
 }else at=exam?25+(at-24)%5:(at+1)%30;
 show();$('task').scrollIntoView({block:'start'});
}
$('next').onclick=advance;
chooser.onchange=()=>{at=+chooser.value*5;show()};
$('review').onclick=()=>{review=!review;if(review)at=Math.min(...data.miss);show()};
$('clear').onclick=()=>{
 if($('clear').dataset.ask!=='yes'){$('clear').dataset.ask='yes';$('clear').textContent='Confirm clear scores and progress';return}
 data=initial();sets=lookupSets(data.seed);attempts={};review=false;at=0;$('info').textContent='';
 hideResult();show();
};
$('refresh').onclick=()=>{
 data.seed=(data.seed+1)%710;sets=lookupSets(data.seed);attempts={};show();
 $('info').textContent='Product IDs and prices changed. Your solved count stays. Both workbooks now use these values.';
};
// One active attempt per tool and tab. The deadline never restarts on reload.
const sessionKey=storageKey+'.timed.'+location.pathname;
const duration=300000;
let resumed=false;
function storeExam(){
 if(!exam)return;
 let saved=false;
 try{sessionStorage.setItem(sessionKey,JSON.stringify({...exam,at}));saved=true}
 catch{forgetExam()}
 $('session').textContent=saved?(resumed?'Test resumed. ':'')+'Answers saved in this tab. The clock keeps running.':'Storage unavailable. Stay on this page to keep your answers.';
}
function forgetExam(){try{sessionStorage.removeItem(sessionKey)}catch{}}
function resumeExam(){
 let saved;
 try{saved=JSON.parse(sessionStorage.getItem(sessionKey))}catch{return false}
 if(!saved)return false;
 const {until,seed,answers}=saved;
 if(!Number.isSafeInteger(until)||until<=0||until>Date.now()+duration||
    !Number.isSafeInteger(seed)||seed<0||!Number.isInteger(saved.at)||saved.at<25||saved.at>29||
    !answers||typeof answers!=='object'||Array.isArray(answers)||
    !Object.entries(answers).every(([k,v])=>/^(25|26|27|28|29)$/.test(k)&&typeof v==='string'&&v.length<=240)){
   forgetExam();return false;
 }
 resumed=true;
 sets=lookupSets(seed);
 exam={until,seed,answers};at=saved.at;
 runTest();return true;
}
function tick(){
 if(!exam)return;
 const left=Math.max(0,Math.ceil((exam.until-Date.now())/1000));
 const clock=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 if($('timer').textContent!==clock){
   $('timer').textContent=clock;
   $('time-left').textContent=clock+' left';
 }
 if(!left)finish();
}
document.addEventListener('visibilitychange',tick);
window.addEventListener('pageshow',tick);
function runTest(){
 review=false;
 const card=document.querySelector('.lab-report');
 if(card)card.hidden=true;
 hideResult();
 if(Date.now()>=exam.until){finish();return}
 show();interval=setInterval(tick,250);tick();
 if(exam)$('numbers').scrollIntoView({block:'start'});
}
$('start').onclick=()=>{
 if(exam)return;
 resumed=false;exam={until:Date.now()+duration,seed:data.seed,answers:{}};at=25;
 runTest();
};
function cancelSubmission(){
 $('confirm').hidden=true;$('check').setAttribute('aria-expanded','false');
}
function keepWorking(){
 cancelSubmission();
 input.focus({preventScroll:true});
 input.scrollIntoView({block:'nearest'});
}
$('cancel').onclick=keepWorking;
window.addEventListener('pagehide',()=>{if(exam)cancelSubmission()});
document.getElementById('lookup-lab').addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('confirm').hidden){e.preventDefault();keepWorking()}
});
function requestSubmission(){
 if(Date.now()>=exam.until){finish();return}
 const missing=sets[5].items.flatMap((_,i)=>exam.answers[i+25]?.trim()?[]:[i+26]);
 $('count').textContent=(5-missing.length)+' of 5 answered. '+(missing.length?missing.length+' unanswered ('+missing.join(', ')+'). ':'')+'You cannot edit answers after submission.';
 $('confirm').hidden=false;$('check').setAttribute('aria-expanded','true');
 $('cancel').focus({preventScroll:true});
 const bounds=$('confirm').getBoundingClientRect();
 // Keep the final action well away from the original tap after scrolling.
 if(bounds.bottom>innerHeight-16||bounds.top<80)$('confirm').scrollIntoView({block:'center'});
}
$('submit').onclick=()=>{
 if(!exam||$('confirm').hidden)return;
 finish();
};
function hideResult(){
 const card=$('result').querySelector('.lab-report');
 if(card){card.hidden=true;document.querySelector('main').append(card)}
 $('result').hidden=true;$('result').replaceChildren();
}
// Keep history when a separate tab submits its test during practice.
window.addEventListener('storage',event=>{
 if(event.key!==storageKey||exam||!persistent)return;
 const latest=readPractice();
 if(!latest)return;
 data.history=latest.history;
 if(latest.seed===data.seed){
   data.solved=latest.solved;data.miss=latest.miss;
   if(review&&!data.miss.length){review=false;chooser.disabled=false;$('next').textContent=at===29?'Back to start':'Next →'}
 }
 progress();
});
function finish(){
 if(!exam)return;
 clearInterval(interval);forgetExam();
 const {answers,until}=exam, tasks=sets[5].items;
 const scores=tasks.map((t,i)=>matches(answers[i+25]||'',t));
 const hits=scores.filter(Boolean).length;
 const seconds=Math.min(300,Math.max(0,300-Math.ceil((until-Date.now())/1000)));
 const text=hits+'/5 correct · '+seconds+'s';
 // The interview has its own score. Never grade unanswered items as practice misses.
 // Another tab may have completed exercises while this timer ran.
 if(persistent){
   const latest=readPractice();
   if(latest){
     if(latest.seed!==data.seed)attempts={};
     data=latest;
   }
 }
 data.history.unshift(new Date().toLocaleDateString('en-IN')+' · '+text);
 data.history=data.history.slice(0,10);
 exam=null;at=data.at;sets=lookupSets(data.seed);
 $('timer').textContent='';$('time-left').textContent='';show();message('');
 const result=$('result');
 result.innerHTML='<strong>'+text+'</strong><small>'+(seconds===300?'Time is up.':'Test submitted.')+' Your practice progress is unchanged.</small>'+
   tasks.map((t,i)=>'<details><summary>Q'+(i+26)+' · '+(scores[i]?'Correct':answers[i+25]?.trim()?'Incorrect':'Unanswered')+'</summary>'+
   '<div>'+esc(t.prompt)+'</div><small>Your answer</small><code>'+esc(answers[i+25]?.trim()||'—')+'</code><small>Model formula</small><code>'+esc(t.expr)+'</code>'+
   '<div>'+esc(t.result+' · '+t.evidence+' '+t.reason)+'</div></details>').join('')+
   '<button type="button" id="vl-return">Return to practice</button>';
 result.hidden=false;
 $('return').onclick=()=>{hideResult();$('group').focus()};
 completed();
 window.lab?.score(hits,5,'Dispatch interview',seconds);
 const card=document.querySelector('.lab-report:not([hidden])');
 if(card){
   const details=document.createElement('details');details.innerHTML='<summary>Scorecard and sharing</summary>';
   details.append(card);$('return').before(details);
 }
 result.focus({preventScroll:true});result.scrollIntoView({block:'start'});
}


async function workbook(answers){
 const specs=[],guide=[['Question','Sheet','Cell','Task','Method']];
 sets.forEach((s,g)=>{
   const remote=s.name==='Rates';
   const rows=[s.headers,...s.rows];
   if(remote)specs.push({name:'Rates',widths:[16,16,16,16],data:rows});
   const name=remote?'Requests':s.name;
   const data=[[...remote?['Source','Table','','']:s.headers,'','Request',answers?'Answer':'Your formula',g===4?'Colour':'Qty','Task']];
   s.rows.forEach((r,i)=>{
     const t=s.items[i];
     const line=remote?i===0?['Rates','A2:D7','','']:['','','','']:r.slice();
     if(t){
       const f={f:t.expr.slice(1),v:t.result,error:t.result==='#N/A'};
       line.push('',t.key,answers?f:null,t.other,t.prompt);
       guide.push([g*5+i+1,name,'G'+t.r,t.prompt,answers?t.expr+'  ·  '+t.reason:t.tip]);
     }
     data.push(line);
   });
   specs.push({name,data,widths:[17,16,16,13,3,15,21,12,54],wrap:[8]});
 });
 specs.unshift({name:answers?'Answer key':'Instructions',widths:[12,16,10,48,84],data:guide,wrap:[3,4]});
 try{
   await practiceBook.save(specs,'VLOOKUP-30-'+(answers?'Answers':'Practice')+'-'+data.seed);
   $('info').textContent='Download started. Open '+specs[0].name+' to find a task by sheet and cell.';window.toolLog?.('download');completed();
 }catch(e){console.error(e);$('info').textContent='Could not build the workbook. Reload and try again.'}
}
$('book').onclick=()=>workbook(false);$('answers').onclick=()=>workbook(true);
updateSource();if(!resumeExam())show();
})();
