(()=>{
const host=document.createElement('details');host.id='class-tools';
host.innerHTML='<summary>Classroom · assignments and results</summary><p>Set a class and activity above, apply changes, then save the current link. Share it with your learners. Ask them to send their downloaded result JSON back to you. These are self-reported scores, not verified exam records.</p><button type="button">Save assignment</button><ul></ul><label>Import result files<input type="file" multiple accept=".json"></label><p role="status"></p><ol></ol><button type="button">Export CSV</button><button type="button">Clear classroom</button><p>Assignments stay in this browser. Imported results stay in this tab until cleared or reloaded. File names identify learners in this view. Use anonymous codes.</p>';
document.getElementById('embed-terms').before(host);
const [save,csv,clear]=host.querySelectorAll('button'),list=host.querySelector('ul'),scores=host.querySelector('ol'),note=host.querySelector('[role=status]'),rows=[];
let tasks=[];try{const saved=JSON.parse(localStorage.getItem('lab.assignments')||'[]');if(Array.isArray(saved))tasks=saved}catch{}
function render(){
 list.replaceChildren();
 for(const [index,t] of tasks.entries()){
  const li=document.createElement('li'),a=document.createElement('a'),del=document.createElement('button');
  if(typeof t?.path!=='string'||!t.path.startsWith('/jobe3-career-guides/embed/'))continue;
  a.href=t.path;a.target='_blank';a.textContent=t.title;del.textContent='Remove';del.onclick=()=>{tasks.splice(index,1);render()};
  li.append(a,del);list.append(li)
 }
 try{localStorage.setItem('lab.assignments',JSON.stringify(tasks))}catch{note.textContent='Storage unavailable. Keep this tab open.'}
}
save.onclick=()=>{
 const f=document.getElementById('sample'),u=new URL(f.dataset.assignmentUrl||f.src);
 const p=u.searchParams,drill=p.get('challengeMode');
 const label=drill?' · '+(drill==='Words'?'Fix a typo':drill)+' · '+p.get('time')+'s · '+p.get('goal')+' WPM':'';
 tasks.push({title:(p.get('school')||'Class')+' · '+(p.get('title')||f.title)+label,path:u.pathname+u.search});
 note.textContent=p.get('card')==='Off'?'Result tools are off. Turn them on to collect JSON results.':'';
 render()
};
render();
host.querySelector('input').onchange=async e=>{
 for(const file of e.target.files){
  try{
   if(file.size>10000)throw Error();
   const r=JSON.parse(await file.text());
   if(r.type!=='practice-v1'||!Number.isFinite(r.score)||r.score<0||r.score>100||!Number.isFinite(r.mark)||!Number.isFinite(r.seconds)||typeof r.widget!=='string'||!r.completed)throw Error();
   const typing=r.widget==='typing-test'&&r.drill!==undefined;
   if(typing&&(!['speed','words','codes'].includes(r.drill)||!Number.isFinite(r.wpm)||r.wpm<0||
    ![30,35,40,45,50,60].includes(r.targetWpm)||![15,30,60].includes(r.seconds)||r.mark!==95))throw Error();
   const activity=typing?'Typing · '+(r.drill==='words'?'Fix a typo':r.drill):r.widget;
   const verdict=r.score>=r.mark&&(!typing||r.wpm>=r.targetWpm)?'Passed':'Review';
   const pace=typing?' · '+r.wpm+' / '+r.targetWpm+' WPM':'';
   const li=document.createElement('li');li.textContent=file.name+' · '+activity+' · '+r.score+'%'+pace+' · '+verdict;scores.append(li);
   rows.push([file.name,activity,r.score,r.mark,r.seconds,typing?r.wpm:'',typing?r.targetWpm:'',verdict])
  }catch{const li=document.createElement('li');li.textContent=file.name+' · Incomplete or invalid';scores.append(li)}
 }
 note.textContent=rows.length?rows.length+' results · Average '+(rows.reduce((s,r)=>s+r[2],0)/rows.length).toFixed(1)+'%':'No complete results';e.target.value=''
};
csv.onclick=()=>{
 const text=['File,Activity,Score,Target,Seconds,WPM,Target WPM,Result',...rows.map(row=>row.map(v=>'"'+String(v).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n');
 const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(text);a.download='class-results.csv';a.click()
};
clear.onclick=()=>{if(confirm('Clear assignments and imported results?')){tasks=[];rows.length=0;render();scores.replaceChildren();note.textContent=''}}
})();
