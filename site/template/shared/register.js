(() => {
'use strict';
const $=id=>document.getElementById(id), root=$('skills');
const articleLinks=Array.from(document.querySelectorAll('a[href="#ar-fx"],a[href="#ar-downloads"]'),
  link=>({link,target:link.hash,label:link.textContent}));
function revealFormula(){
  if(location.hash==='#ar-fx'&&state)$('ar-fx').open=true;
}
for(const {link} of articleLinks)link.addEventListener('click',()=>{
  if(link.hash==='#ar-fx')$('ar-fx').open=true;
  if(link.hash==='#calendarEdit')$('calendarEdit').open=true;
});
window.addEventListener('hashchange',revealFormula);
const col=window.practiceBook.column;
const month=$('month'), date=$('singleDay'), kind=$('kind'), week=$('week'), sheet=$('ar-sheet');
const employee={P:'Present',A:'Absent',HD:'Half day',PL:'Paid leave',UL:'Unpaid leave'};
const student={P:'Present',A:'Absent',HD:'Half day',L:'Leave'};
const demo=['Asha','Ravi','Noor'], examples=['PPPPAPPPPLPPPPAPPPPL','PPPPPPPPPPPPPPLPPPPP','PPPPAPPPPAAPPPPPPPPP'];
const current=new Date(),today=[current.getFullYear(),String(current.getMonth()+1).padStart(2,'0'),String(current.getDate()).padStart(2,'0')].join('-');
const states=new Map(), prefs=[{date:today,month:today.slice(0,7),week:5},{date:'2027-02-01',month:'2027-02',week:5}];
for(const pref of prefs){pref.kind='employee';pref.leave='count'}
let sample=true, roster=[], draft=false, state, selected=0, offset=0, busy=false;
const mobile=()=>root.clientWidth<535;
const pageSize=()=>state.daily?1:root.clientWidth<375?3:mobile()?4:7;
const fmt=n=>n===''?'—':Number((100*n).toFixed(2))+'%';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const exclude=()=>prefs[+sample].leave==='exclude';
const people=()=>sample?demo:roster;
const numDate=i=>state.daily?+state.label.slice(-2):i+1;
const active=i=>!state.days[i].off&&!state.holidays.has(i);
const status=i=>state.days[i].off?'Off':state.holidays.has(i)?'Holiday':'Open';
const mark=(name,i)=>state.rows.get(name)?.[i]||'';
const setMark=(name,i,value)=>{if(!state.rows.has(name))state.rows.set(name,[]);state.rows.get(name)[i]=value};
function remember(entries){
 if(Array.isArray(entries)&&!entries.length)return;
 state.history.push(entries);if(state.history.length>30)state.history.shift();
}
function selectDate(){
 const daily=kind.value==='daily',isStudent=kind.value==='student',label=daily?date.value:month.value;
 const [y,m,d]=label.split('-').map(Number);
 const valid=(daily?/^\d{4}-\d\d-\d\d$/:/^\d{4}-\d\d$/).test(label)&&y>=1900&&y<=9999&&m>=1&&m<=12&&(!daily||d>=1&&d<=new Date(y,m,0).getDate());
 $('ar-body').hidden=!valid;
 $('msg').textContent=valid?'':'Choose a valid date between 1900 and 9999.';
 if(!valid){state=null;lockExport();return}
 const key=[sample,kind.value,label].join('/');
 if(!states.has(key)){
   const days=Array.from({length:daily?1:new Date(y,m,0).getDate()},(_,i)=>{
     const dt=new Date(y,m-1,daily?d:i+1);
     return {weekday:(dt.getDay()+6)%7,day:dt.toLocaleDateString('en-IN',{weekday:'short'})};
   });
   const next={days,label,daily,isStudent,options:isStudent?student:employee,holidays:new Set(),rows:new Map(),history:[]};
   if(sample){
     demo.forEach((person,j)=>{
       let k=0;
       next.rows.set(person,days.map(({weekday})=>{
         if(daily)return ['P','HD','A'][j];
         if(weekday>=5)return '';
         const x=examples[j][k++]||'';
         if(j===1&&k===3)return 'HD';
         return x==='L'&&!isStudent?(k<20?'PL':'UL'):x;
       }));
     });
   }
   states.set(key,next);
 }
 const changed=state!==states.get(key);
 state=states.get(key);
 if(changed){offset=selected=0}
 state.days.forEach(day=>day.off=!daily&&day.weekday>=+week.value);
 $('ar-status').textContent='';
 paint();
}
function switchMode(value){
 sample=value;const pref=prefs[+value];
 kind.value=pref.kind;month.value=pref.month;date.value=pref.date;week.value=pref.week;
 root.querySelector('input[name=leaveRule][value="'+pref.leave+'"]').checked=true;
 $('example').setAttribute('aria-pressed',sample);$('custom').setAttribute('aria-pressed',!sample);
 $('customFields').hidden=sample;$('restore').hidden=!sample;
 $('rosterMsg').textContent=sample?'':draft?'Apply your list to update the register.':'';
 updateTemplate();
}
$('example').onclick=()=>switchMode(true);$('custom').onclick=()=>switchMode(false);
kind.onchange=()=>{prefs[+sample].kind=kind.value;updateTemplate()};
function updateTemplate(){
 const daily=kind.value==='daily';date.hidden=!daily;month.hidden=daily;
 $('dateLabel').textContent=daily?'Date':'Month';$('schedule').hidden=daily;selectDate();
};
for(const [input,key] of [[month,'month'],[date,'date'],[week,'week']]){
 input.onchange=()=>{prefs[+sample][key]=input.value;selectDate()};
 if(input!==week)input.oninput=input.onchange;
}
$('names').oninput=()=>{
 draft=true;$('rosterMsg').textContent='Apply the list to use these names.';
 lockExport();
};
$('applyRoster').onclick=()=>{
 const names=$('names').value.split(/\r?\n/).map(n=>n.trim()).filter(Boolean);
 if(names.length<1||names.length>100||names.some(n=>n.length>80||/[\x00-\x1f\ufffe\uffff]/.test(n))){
   $('rosterMsg').textContent='Enter 1–100 names, up to 80 printable characters each.';return
 }
 if(new Set(names).size!==names.length){$('rosterMsg').textContent='Duplicate names found. Add staff IDs or roll numbers.';return}
 roster=names;draft=false;selected=0;$('rosterMsg').textContent=names.length+' names applied.';selectDate();
};
function totals(name){
 const n={P:0,HD:0,A:0,PL:0,UL:0,L:0,blank:0};
 state.days.forEach((_,i)=>{if(active(i))n[mark(name,i)||'blank']++});
 const present=n.P+n.HD/2,base=n.P+n.HD+n.A+(exclude()?0:n.PL+n.UL+n.L);
 return {...n,present,base,rate:base?present/base:'',credit:present+n.PL};
}
function math(days,r,isStudent,exc){
 const p=col(days+2)+r,a=col(days+3)+r,h=col(days+4)+r,pl=col(days+5)+r;
 const last=col(days+(isStudent?5:6))+r;
 const present=p+'+'+h+'/2',base='SUM('+p+':'+(exc?h:last)+')';
 return {rate:'IF('+base+'=0,"",('+present+')/'+base+')',credit:present+'+'+pl,p,h,a,pl,last};
}
function lockExport(){
 const open=state&&state.days.some((_,i)=>active(i));
 const ready=people().length&&(sample||!draft);
 const ok=open&&ready;
 $('download').disabled=!ok||busy;$('ar-print').disabled=!ok;
 for(const {link,target,label} of articleLinks){
   let dest=target,caption=label;
   if(!state){
     const daily=kind.value==='daily';
     dest=daily?'#singleDay':'#month';
     caption=daily?'Choose a valid date to continue':'Choose a valid month to continue';
   }else if(target==='#ar-downloads'&&!ready){
     dest='#names';caption='Apply your roster to enable the Excel download';
   }else if(target==='#ar-downloads'&&!open){
     dest='#calendarEdit';caption='Reopen a working day to enable the Excel download';
   }
   if(link.hash!==dest)link.setAttribute('href',dest);
   if(link.textContent!==caption)link.textContent=caption;
 }
}
function summary(){
 const names=people(),all=names.map(totals),sum=k=>all.reduce((n,v)=>n+v[k],0);
 const count=state.days.filter((_,i)=>active(i)).length;
 const overall=sum('base')?sum('present')/sum('base'):'';
 const cards=[[state.isStudent?'Students':'People',names.length],['Open days',count],['Unmarked',sum('blank')],['Attendance',fmt(overall)]];
 $('ar-cards').innerHTML=cards.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
 const n=all[selected],r=selected+4,fx=math(state.days.length,r,state.isStudent,exclude());
 $('ar-person').textContent=names[selected]||'Add your roster';
 $('ar-rate').textContent=n?fmt(n.rate):'—';
 root.querySelector('.ar-bar i').style.width=(n?n.rate*100:0)+'%';
 $('ar-explain').textContent=!n?'Apply names above to begin.':!count?'Open a working day to enable export.':
   (n.base?n.present+' present days ÷ '+n.base+' eligible days. ':'No eligible days marked. ')+n.blank+' unmarked.'+(state.isStudent?'':' '+n.credit+' paid-day equivalents.');
 $('ar-fields').textContent='Row '+r+' · '+fx.p+' counts P, '+fx.a+' counts A and '+fx.h+' counts HD. Half a day contributes 0.5 to the numerator and 1 to the denominator. '+(exclude()?'Leave is excluded.':'Leave counts in the denominator.');
 $('ar-formula').textContent='='+fx.rate;
 $('ar-pay').textContent=state.isStudent?'Unmarked dates are excluded.':'Paid-day estimate ='+fx.credit+'. One PL counts as a full paid day. UL counts as zero. This model does not include paid holidays or payroll adjustments.';
 $('ar-help').textContent=(sample?'Example':'Your register')+' · '+state.label+' · Register, Daily and Summary sheets. '+(exclude()?'Leave excluded.':'Leave included.');
 $('undo').disabled=!state.history.length;
 $('fill').disabled=!sum('blank');$('resetDays').disabled=!state.holidays.size;
 $('msg').textContent='';lockExport();
}
// Month and day are local calendar values. A single date can have two observances.
const national={'01-26':'Republic Day','08-15':'Independence Day','10-02':'Gandhi Jayanti'};
const delhi={
 '2026':{...national,'03-04':'Holi','03-21':'Id-ul-Fitr','03-26':'Ram Navami','03-31':'Mahavir Jayanti','04-03':'Good Friday',
   '05-01':'Buddha Purnima','05-27':'Bakrid','06-26':'Muharram','08-26':'Milad-un-Nabi','09-04':'Janmashtami',
   '10-20':'Dussehra','11-08':'Diwali','11-24':'Guru Nanak Jayanti','12-25':'Christmas Day'},
 '2027':{...national,'03-10':'Id-ul-Fitr','03-23':'Holi','03-26':'Good Friday','04-15':'Ram Navami','04-19':'Mahavir Jayanti',
   '05-17':'Bakrid','05-20':'Buddha Purnima','06-16':'Muharram','08-15':'Independence Day / Milad-un-Nabi',
   '08-25':'Janmashtami','10-09':'Dussehra','10-29':'Diwali','11-14':'Guru Nanak Jayanti','12-25':'Christmas Day'}
};
const holidaySources={
 '2026':'https://www.cgca.gov.in/CCADL/list-of-holiday',
 '2027':'https://cdnbbsr.s3waas.gov.in/s32d2ca7eedf739ef4c3800713ec482e1a/uploads/2026/11/2026112510.pdf#page=4'
};
function proposedDates(){
 const [year,m]=state.label.split('-');
 const list=$('ar-region').value==='delhi'?delhi[year]:national;
 return state.days.flatMap((day,i)=>{
   const name=list?.[m+'-'+String(i+1).padStart(2,'0')];
   return name?[{i,name}]:[];
 });
}
function updateHolidayButton(){
 const total=$('ar-dates').querySelectorAll('input:checked:enabled').length;
 $('ar-add').disabled=!total;
 $('ar-add').textContent=total?'Apply '+total+(total===1?' holiday':' holidays'):'Apply selected dates';
}
function showHolidays(){
 if(!state||state.daily)return;
 const year=state.label.slice(0,4),local=$('ar-region').value==='delhi';
 const scope=local?'Delhi / New Delhi central administrative offices. Festival dates may change.':'Republic Day, Independence Day and Gandhi Jayanti only.';
 $('ar-scope').textContent=scope+' Check your workplace or school calendar before applying.';
 $('ar-reference').href=holidaySources[year]||holidaySources['2027'];
 $('ar-reference').textContent=(holidaySources[year]?year:'2027')+' reference ↗';
 const dates=proposedDates();
 $('ar-dates').replaceChildren();
 for(const {i,name} of dates){
   const label=document.createElement('label'),box=document.createElement('input');
   box.type='checkbox';box.value=i;
   box.disabled=!active(i);
   box.checked=state.holidays.has(i)||(!box.disabled&&!state.skipped?.[$('ar-region').value]?.has(i));
   const suffix=state.days[i].off?' · weekly off':box.disabled?' · already closed':'';
   label.append(box,document.createTextNode(state.days[i].day+' '+(i+1)+' · '+name+suffix));
   $('ar-dates').append(label);
 }
 $('ar-notice').textContent=local&&!delhi[year]?'Delhi lists cover 2026 and 2027. Select the national list or mark dates below.':
   !dates.length?'No listed holidays this month. You can still mark dates below.':'Only selected open dates will close. Existing closures stay in place.';
 $('ar-add').hidden=!dates.length;
 $('ar-preview').hidden=!sample||dates.length>0;
 updateHolidayButton();
}
$('ar-region').onchange=showHolidays;
$('ar-preview').onclick=()=>{
 if(!sample||state?.daily)return;
 $('ar-region').value='delhi';
 prefs[1].month=month.value='2027-03';
 selectDate();
 $('ar-region').focus({preventScroll:true});
 $('calendarEdit').scrollIntoView({block:'start'});
};
$('ar-dates').onchange=()=>{
 state.skipped??={};
 state.skipped[$('ar-region').value]=new Set([...$('ar-dates').querySelectorAll('input:enabled:not(:checked)')].map(e=>+e.value));
 updateHolidayButton();
};
$('ar-add').onclick=()=>{
 const chosen=[...$('ar-dates').querySelectorAll('input:checked:enabled')].map(e=>+e.value);
 if(!chosen.length)return;
 remember({holidays:new Set(state.holidays)});
 chosen.forEach(i=>state.holidays.add(i));
 paint();
 $('ar-notice').textContent=chosen.length+(chosen.length===1?' working day closed.':' working days closed.')+' Use Undo below to restore the previous calendar.';
};
function toggleDay(i){
 if(state.daily||state.days[i].off)return;
 remember({holidays:new Set(state.holidays)});
 if(state.holidays.has(i))state.holidays.delete(i);else state.holidays.add(i);
 paint();
}
function paint(){
 if(!state)return;
 const names=people(), {days,daily,options}=state;
 const size=pageSize();
 offset=Math.max(0,Math.min(offset,Math.floor((days.length-1)/size)*size));
 const ids=days.map((_,i)=>i).slice(offset,offset+size);
 $('ar-title').textContent=new Date(state.label+(daily?'':'-01')+'T12:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric',...(daily?{day:'numeric'}:{})});
 $('range').textContent=(offset+1)+' – '+(offset+ids.length);
 $('prevDays').disabled=!offset;$('nextDays').disabled=offset+size>=days.length;
 $('ar-pager').hidden=$('calendarEdit').hidden=daily;
 showHolidays();
 $('ar-tip').textContent=daily?'Select a mark for each person.':'Select a mark in any cell. Tap a date above it to set a holiday.';
 const rows=names.map((name,j)=>'<tr><th scope="row"><button data-person="'+j+'" aria-pressed="'+(j===selected)+'">'+esc(name)+'</button></th>'+ids.map(i=>{
   const value=mark(name,i);
   return '<td>'+(!active(i)?'<span>'+ (state.days[i].off?'Off':'Hol')+'</span>':
     '<select aria-label="'+esc(name)+' · '+numDate(i)+' '+days[i].day+'" data-row="'+j+'" data-day="'+i+'" data-mark="'+value+'"><option value="">–</option>'+
     Object.entries(options).map(([c,title])=>'<option label="'+c+'" title="'+title+'" '+(c===value?'selected':'')+' value="'+c+'">'+c+' · '+title+'</option>').join('')+'</select>')+'</td>';
 }).join('')+'</tr>').join('');
 const pos=root.querySelector('.ar-scroll').scrollTop;
 sheet.innerHTML='<thead><tr><th scope="col">'+(state.isStudent?'Student':'Name')+'</th>'+ids.map(i=>'<th scope="col"><button data-date="'+i+'" aria-pressed="'+(status(i)==='Holiday')+'" '+(days[i].off||daily?'disabled':'')+'>'+days[i].day+'<b>'+numDate(i)+'</b></button></th>').join('')+'</tr></thead><tbody>'+rows+'</tbody>';
 root.querySelector('.ar-scroll').scrollTop=pos;
 $('days').innerHTML=days.map((d,i)=>'<button aria-label="'+d.day+' '+(i+1)+'" data-date="'+i+'" '+(d.off?'disabled':'')+' aria-pressed="'+(status(i)==='Holiday')+'">'+(i+1)+'</button>').join('');
 $('days').firstChild.style.gridColumnStart=days[0].weekday+1;
 $('ar-legend').textContent=Object.entries(options).map(([key,title])=>key+' '+title).join(' · ')+' · – Unmarked';
 summary();
}
function person(i){
 selected=i;sheet.querySelectorAll('[data-person]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.person===i));summary();
}
sheet.onchange=e=>{
 const cell=e.target;if(!cell.matches('select'))return;
 const i=+cell.dataset.day,j=+cell.dataset.row,name=people()[j];
 remember([[name,i,mark(name,i)]]);
 setMark(name,i,cell.value);cell.dataset.mark=cell.value;person(j);
 $('ar-status').textContent='';
};
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-date')){
   const parent=b.closest('#ar-sheet,#days'),i=+b.dataset.date;
   toggleDay(i);parent.querySelector('[data-date="'+i+'"]').focus({preventScroll:true});
 }
 if(b.hasAttribute('data-person'))person(+b.dataset.person);
});
$('prevDays').onclick=()=>{offset-=pageSize();paint()};
$('nextDays').onclick=()=>{offset+=pageSize();paint()};
$('resetDays').onclick=()=>{remember({holidays:new Set(state.holidays)});state.holidays.clear();paint()};
$('fill').onclick=()=>{
 const entries=[];
 for(const name of people())state.days.forEach((_,i)=>{
   if(active(i)&&!mark(name,i)){entries.push([name,i,'']);setMark(name,i,'P')}
 });
 remember(entries);paint();$('ar-status').textContent=entries.length+' blank cells marked present across the register.';
};
$('undo').onclick=()=>{
 const last=state.history.pop();if(!last)return;
 if(last.holidays)state.holidays=last.holidays;
 else last.forEach(args=>setMark(...args));
 paint();$('ar-status').textContent=last.holidays?'Last calendar change reversed.':'Last mark change reversed.';
};
$('restore').onclick=()=>{
 if(!sample||!state)return;
 const pref=prefs[1];
 pref.leave='count';pref.week=5;
 states.delete([true,kind.value,state.label].join('/'));
 switchMode(true);
 $('ar-status').textContent='Example reset for '+state.label+'. Your register is unchanged.';
};
root.querySelectorAll('input[name=leaveRule]').forEach(el=>el.onchange=()=>{
 if(el.checked){prefs[+sample].leave=el.value;if(state)summary()}
});
let previous;
new ResizeObserver(()=>{if(state&&pageSize()!==previous){previous=pageSize();offset=Math.floor(offset/previous)*previous;paint()}}).observe(root);
function sheets(){
 const {days,isStudent,options,label}=state, names=people(),n=days.length;
 const fields=Object.keys(options), flags=days.map((_,i)=>status(i));
 const last=col(n+1),endRow=names.length+3;
 const head=['Name',...days.map((_,i)=>numDate(i)),...fields,'Unmarked','Rate',...(isStudent?[]:['Paid days'])];
 const rule=exclude()?'Leave excluded':'Leave included';
 const grid=[[label,rule,...fields.map(c=>c+' = '+options[c])],head,['Calendar',...flags]];
 const daily=[['Date','Schedule',...fields,'Unmarked']];
 const summary=[['Name',...fields,'Unmarked','Rate',...(isStudent?[]:['Paid days'])]];
 const fx=(f,v)=>({f,v});
 names.forEach((name,j)=>{
   const r=j+4,t=totals(name),expr=math(n,r,isStudent,exclude());
   const row=[name,...days.map((_,i)=>active(i)?mark(name,i)||null:'')];
   const counts=fields.map(c=>fx('COUNTIFS(B$3:'+last+'$3,"Open",B'+r+':'+last+r+',"'+c+'")',t[c]));
   counts.push(fx('COUNTIF(B$3:'+last+'$3,"Open")-SUM('+expr.p+':'+expr.last+')',t.blank),fx(expr.rate,t.rate));
   if(!isStudent)counts.push(fx(expr.credit,t.credit));
   grid.push([...row,...counts]);
   summary.push([fx('Register!A'+r,name),...counts.map((item,i)=>fx('Register!'+col(n+2+i)+r,item.v))]);
 });
 days.forEach((day,i)=>{
   const c=col(i+2),range='Register!'+c+'4:'+c+endRow;
   daily.push([state.daily?label:label+'-'+String(i+1).padStart(2,'0'),fx('Register!'+c+'3',flags[i]),
    ...[...fields,''].map(k=>fx('IF(B'+(i+2)+'="Open",COUNTIF('+range+',"'+k+'"),0)',active(i)?names.filter(name=>mark(name,i)===k).length:0))]);
 });
 const ref=days.map((_,i)=>active(i)?col(i+2)+'4:'+col(i+2)+endRow:'').filter(Boolean).join(' ');
 const validation='<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" error="Select a mark from the list." sqref="'+ref+'"><formula1>"'+fields.join(',')+'"</formula1></dataValidation></dataValidations>';
 return [
  {name:'Register',data:grid,header:3,freeze:1,validation,percent:[n+fields.length+2],disabled:days.flatMap((_,i)=>active(i)?[]:[i+1]),widths:head.map((_,i)=>i===0?28:i<8?20:i<=n?11:15)},
  {name:'Daily',data:daily,widths:daily[0].map(()=>16)},
  {name:'Summary',data:summary,widths:summary[0].map((_,i)=>i?16:28),percent:[fields.length+2]}
 ];
}
$('download').onclick=async()=>{
 if(busy||$('download').disabled)return;
 busy=true;lockExport();$('msg').textContent='Preparing workbook…';
 const label=state.label;
 try{
   await practiceBook.save(sheets(),'Attendance-'+(sample?'Example-':'')+kind.value+'-'+label+(exclude()?'-excused':''));
   $('msg').textContent='Download started · '+label;
   window.finishTool?.();window.toolLog?.('download');
 }catch(e){$('msg').textContent='Could not create the workbook. Please reload and try again.';console.error(e)}
 finally{busy=false;lockExport()}
};
function preparePrint(){
 const print=$('ar-printout');
 print.replaceChildren();
 if(!state||$('ar-print').disabled)return;
 const [register,,summary]=sheets();
 const title=esc(kind.options[kind.selectedIndex].text)+' · '+state.label;
 const row=(items,tag)=>'<tr>'+items.map(v=>'<'+tag+'>'+esc(v?.v??v??'')+'</'+tag+'>').join('')+'</tr>';
 const render=(section,data,head)=>'<table><colgroup><col style="width:18%"><col span="'+(data[0].length-1)+'"></colgroup><thead><tr><th colspan="'+data[0].length+'">'+title+' · '+section+'</th></tr>'+
   data.slice(0,head).map(r=>row(r,'th')).join('')+'</thead><tbody>'+data.slice(head).map(r=>row(r,'td')).join('')+'</tbody></table>';
 const marks=register.data.slice(1).map(r=>r.slice(0,state.days.length+1));
 marks[1]=marks[1].map((v,j)=>!j?v:v==='Holiday'?'Hol':v==='Open'?'·':v);
 print.innerHTML='<p>'+esc($('ar-legend').textContent)+' · '+(exclude()?'Leave excluded':'Leave included')+' · Hol = holiday, Off = rest day</p>'+
  render('Summary',summary.data.map((r,i)=>r.map((v,j)=>i&&summary.percent.includes(j)?fmt(v.v):v)),1)+
  render('Daily marks',marks,2);
}
window.addEventListener('beforeprint',preparePrint);
window.addEventListener('afterprint',()=>{ $('ar-printout').replaceChildren() });
$('ar-print').onclick=()=>window.print();
switchMode(true);
revealFormula();
})();
