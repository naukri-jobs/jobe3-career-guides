(()=>{
const p=new URLSearchParams(location.search),widget=document.body.dataset.practice;
const targets={Speed:'40',Words:'45',Codes:'35'},roundTimes=['15','30','60'];
const practiceOnly=['paper','text','level','day','pass'];
const fields={
 title:['Custom heading'],school:['School or class'],logo:['Logo URL · HTTPS'],lang:['Controls',['English','हिन्दी']],
 mode:['Session',['Practice','Exam','Daily','Workbook','Free sheet']],count:['Questions',['All','5','10','20','50','100']],level:['Level',['All','Beginner','Intermediate','Advanced']],
 role:['Job track',['All','Accounts','Data entry','MIS']],limit:['Exam minutes',['10','5','15','30','60']],
 paper:['Practice format',['Custom','SSC CHSL','SSC CGL DEST','Railway','Bank','Court','Operator']],time:['Duration (seconds)',['300','15','30','60','180','600']],text:['Content',['Passages','Words','Numbers']],
 challengeMode:['Typing challenge',['Off',...Object.keys(targets)]],goal:['Target WPM',['30','35','40','45','50','60']],
 entry:['Dataset',['Customer register','Order desk','Stock count','Attendance','Invoices','Data verification','Bank statement','Numeric keypad']],seconds:['Timer (seconds)',['60','30','120','180','300','600']],
 batch:['Records',['5','10','20']],keys:['Questions',['16','5','10']],pass:['Pass mark (%)',['75','60','80','90','100']],card:['Result tools',['On','Off']],reveal:['Answer guide',['Immediate','After attempt']],
 style:['Starting design',['Harbour','Editorial','Indigo','Slate','Rose','Forest','Copper','Ink','Plum','Ledger','Studio','Ocean']],
 scenario:['Start with',['First case','Repair','Appointment','Delivery','Return']],day:['Daily challenge',['Off','On']]
};
const extras={'excel-sheet':'mode count level role limit reveal','typing-test':'paper time text level day','data-entry':'entry seconds batch level day','excel-shortcuts':'keys','resume-builder':'style','email-reply':'scenario day',proofreading:'day'};
// The widget has its own drill controls. Only the studio combines both activities in one form.
if(!widget)extras['typing-test']='challengeMode paper time goal text level day';
const options=id=>('title school logo lang '+(extras[id]||'')+(['resume-builder','attendance-sheet'].includes(id)?'':' pass card')).trim().split(/ +/);
function clean(k,v){
 const list=fields[k][1];
 if(list)return list.includes(v)?v:list[0];
 if(k==='logo'){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 return (v||'').trim().slice(0,55)
}
function readChallenge(params){
 const mode=clean('challengeMode',params.get('challengeMode'));
 if(mode==='Off')return null;
 const time=params.get('time'),goal=params.get('goal');
 return {mode,time:roundTimes.includes(time)?time:'15',goal:fields.goal[1].includes(goal)?goal:targets[mode]}
}
function typingFields(root,values){
 const find=k=>root.querySelector('[name='+k+']');
 const mode=find('challengeMode'),paper=find('paper'),time=find('time'),goal=find('goal');
 if(!mode){
  const sync=()=>{time.parentElement.hidden=find('text').parentElement.hidden=paper.value!=='Custom'};
  paper.addEventListener('change',sync);sync();return
 }
 const note=document.createElement('small');
 note.textContent='Reach your target WPM with at least 95% accuracy.';
 note.style.gridColumn='1 / -1';
 goal.parentElement.after(note);
 const initial=readChallenge(values);
 let active=!!initial,otherTime=active?'300':'15';
 function sync(){
  for(const k of practiceOnly){
   const field=find(k);
   field.disabled=field.parentElement.hidden=active
  }
  goal.disabled=goal.parentElement.hidden=note.hidden=!active;
  time.parentElement.hidden=!active&&paper.value!=='Custom';
  find('text').parentElement.hidden=active||paper.value!=='Custom'
 }
 function durations(value){
  const list=active?roundTimes:fields.time[1];
  time.replaceChildren(...list.map(v=>new Option(v,v)));
  time.value=value
 }
 mode.addEventListener('change',()=>{
  const next=mode.value!=='Off';
  if(active!==next){
   active=next;
   const previous=time.value;durations(otherTime);otherTime=previous
  }
  if(active)goal.value=targets[mode.value];
  sync()
 });
 paper.addEventListener('change',sync);
 if(initial){durations(initial.time);goal.value=initial.goal}
 sync()
}
function form(root,id,values){
 root.replaceChildren();
 for(const k of options(id)){
  const [title,list]=fields[k],label=document.createElement('label'),field=document.createElement(list?'select':'input');
  label.textContent=title;field.name=k;
  if(list)list.forEach(v=>field.add(new Option(k==='challengeMode'&&v==='Words'?'Fix a typo':v,v)));
  else{field.type=k==='logo'?'url':'text';field.maxLength=k==='logo'?350:55;field.placeholder=k==='logo'?'https://…':'Optional'}
  field.value=clean(k,values.get(k));label.append(field);root.append(label)
 }
 if(id==='typing-test')typingFields(root,values);
 const mode=root.querySelector('[name=mode]');
 if(mode){
  const syncMode=()=>{for(const k of ['count','role','level','reveal','limit']){
   const field=root.querySelector('[name='+k+']');if(field)field.parentElement.hidden=['Workbook','Free sheet'].includes(mode.value)||(k==='limit'&&mode.value!=='Exam')
  }};
  mode.addEventListener('change',syncMode);syncMode()
 }
}
function collect(root){
 const params=new URLSearchParams();
 root.querySelectorAll('[name]').forEach(e=>{
  if(e.disabled)return;
  const v=clean(e.name,e.value);
  if(e.name==='goal'||v!==clean(e.name,null))params.set(e.name,v)
 });
 return params
}
window.practiceConfig={form,collect};
if(!widget)return;
const typingChallenge=widget==='typing-test'?readChallenge(p):null;
// A challenge's short timer must not replace the regular test duration.
if(typingChallenge)p.delete('time');
const config=Object.fromEntries(options(widget).map(k=>[k,clean(k,p.get(k))]));
const daily=config.mode==='Daily'||config.day==='On';
const today=()=>Math.floor((Date.now()+19800000)/86400000);
const seed=daily&&/^\d{5}$/.test(p.get('challenge'))?Number(p.get('challenge')):today();
const main=document.querySelector('main');
const box=document.createElement('div');box.className='lab-options';
if(config.school||config.title||config.logo){
 const title=document.createElement('strong');title.textContent=[config.school,config.title].filter(Boolean).join(' · ');
 if(config.logo){const img=document.createElement('img');img.alt='';img.referrerPolicy='no-referrer';img.src=config.logo;img.onerror=()=>img.remove();title.prepend(img)}
 box.append(title)
}
const hindi=config.lang==='हिन्दी';
if(extras[widget]){
 const details=document.createElement('details');
 const summary=document.createElement('summary');summary.textContent=hindi?'अभ्यास सेटिंग्स':'Practice settings';
 const panel=document.createElement('form');form(panel,widget,p);
 panel.querySelectorAll('[name]').forEach(e=>{if(!extras[widget].split(' ').includes(e.name))e.parentElement.remove()});
 const apply=document.createElement('button');apply.textContent=hindi?'फिर से शुरू करें':'Apply & restart';apply.className='primary';panel.append(apply);
 panel.onsubmit=e=>{
  e.preventDefault();
  const url=new URL(location.href),next=collect(panel);
  extras[widget].split(' ').forEach(k=>url.searchParams.delete(k));
  url.searchParams.delete('challenge');
  if(widget==='typing-test'){url.searchParams.delete('challengeMode');url.searchParams.delete('goal')}
  next.forEach((v,k)=>url.searchParams.set(k,v));
  url.hash='';location.assign(url)
 };
 details.append(summary,panel);box.append(details)
}
if(daily){const b=document.createElement('b');b.textContent='Daily challenge · '+new Date(seed*86400000).toISOString().slice(0,10)+' IST';box.append(b)}
if(box.children.length)main.append(box);
function link(replay=true){
 const u=new URL(location.pathname,location.origin);
 for(const k of options(widget))if(!['logo','title','school'].includes(k)&&p.has(k))u.searchParams.set(k,config[k]);
 if(daily)u.searchParams.set('challenge',seed);
 // Share the exact passage, but keep the history key independent of a random draw.
 if(replay&&widget==='typing-test'&&window.lab.round){
  const {task,seed:draw}=window.lab.round;
  if(/^\d+$/.test(task))u.searchParams.set('task',task);
  if(!daily&&/^\d+$/.test(draw)&&+draw>0&&+draw<2147483647)u.searchParams.set('seed',draw)
 }
 return u.href
}
window.lab={config,widget,today,seed,daily,hindi,link,typingChallenge,score:(...args)=>window.reportLab?.(...args)};
})();
