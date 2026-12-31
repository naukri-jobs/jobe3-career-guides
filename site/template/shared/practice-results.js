(()=>{
const {widget,config,link,daily,today,seed,hindi}=window.lab;
if(config.card==='Off'){window.reportLab=(a,b,c,d,e,complete=true)=>{if(complete)window.finishTool?.()};return}
const $=s=>document.querySelector(s);
const key='practice.records.1',root=document.createElement('section');
root.className='lab-report';root.hidden=true;$('main').append(root);
const read=()=>{try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
function action(label,fn){const b=document.createElement('button');b.textContent=label;b.type='button';b.onclick=fn;return b}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
let previous='';
window.reportLab=(hit,total,detail='',seconds=0,miss=[],completed=true)=>{
 if(!Number.isFinite(hit)||!Number.isFinite(total)||total<=0||hit<0||hit>total)return;
 const pct=Math.round(hit*1000/total)/10,pass=pct>=Number(config.pass),day=today();
 const record={type:'practice-v1',widget,day,score:pct,seconds:Math.round(seconds),mark:+config.pass,completed,challenge:daily?seed:null,detail:String(detail).slice(0,100),activity:link(false)};
 const signature=JSON.stringify(record);
 if(signature===previous&&!root.hidden)return;
 previous=signature;
 let all=read(),persist=true;
 if(completed){
  all=[record,...all].slice(0,100);
  try{localStorage.setItem(key,JSON.stringify(all))}catch{persist=false}
 }
 const days=new Set(all.filter(x=>x.challenge===x.day).map(x=>x.day));
 let streak=0;for(let n=days.has(day)?day:day-1;days.has(n);n--)streak++;
 const comparable=all.filter(x=>x.widget===widget&&x.activity===record.activity);
 const title=document.title;
 const typing=['typing-test','indian-english-typing-test'].includes(widget);
 const summary=typing?pct+'% accuracy · '+(completed?(pass?'Accuracy target met':'Below accuracy target'):'Practice only'):pct+'% · '+(completed?(pass?(hindi?'उत्तीर्ण':'Target met'):(hindi?'फिर प्रयास करें':'Below target')):'Practice only');
 root.hidden=false;root.innerHTML='<small></small><h3></h3><p></p><div class="lab-misses"></div><div class="bar"></div><details><summary>History on this device</summary><ol></ol></details><p role="status"></p>';
 const get=s=>root.querySelector(s);
 get('small').textContent=(config.school||'Practice report')+' · '+new Date(day*86400000).toISOString().slice(0,10);
 get('h3').textContent=summary;
 get('p').textContent=detail+(seconds?' · '+Math.round(seconds)+' s':'')+' · Target '+config.pass+'%'+(comparable.length?' · Best '+Math.max(...comparable.map(r=>r.score))+'%':'')+(daily?' · '+streak+' day streak':'');
 const errors=get('.lab-misses');
 if(miss.length){const d=document.createElement('details');d.innerHTML='<summary>Review mistakes</summary>';for(const m of miss.slice(0,30)){const p=document.createElement('p');p.textContent=m;d.append(p)}errors.append(d)}
 const list=get('ol');
 for(const r of all.filter(x=>x.widget===widget).slice(0,8)){const li=document.createElement('li');li.textContent=new Date(r.day*86400000).toISOString().slice(0,10)+' · '+r.score+'% · '+r.detail;list.append(li)}
 if(!list.children.length)list.textContent='Finish a round to save a result.';
 const status=get('[role=status]');if(!persist)status.textContent='Storage unavailable. Download your result before leaving.';
 list.after(action('Clear this tool’s reports',()=>{try{localStorage.setItem(key,JSON.stringify(read().filter(r=>r.widget!==widget)));list.textContent='No saved reports for this tool.';get('p').textContent=get('p').textContent.replace(/ · Best [0-9.]+%/,'').replace(/ · [0-9]+ day streak/,'');status.textContent='Saved reports cleared for this tool.'}catch{status.textContent='Storage unavailable.'}}));
 const text=title+' · '+summary+' · '+detail;
 const tools=get('.bar');
 tools.append(action(hindi?'स्कोर कार्ड':'Scorecard PNG',()=>{
  const c=document.createElement('canvas');c.width=1200;c.height=630;const g=c.getContext('2d');
  g.fillStyle='#fff6eb';g.fillRect(0,0,1200,630);g.fillStyle='#a34318';g.fillRect(0,0,18,630);
  for(const [line,size,y] of [[config.school||'JOBE3   /   PRACTICE',30,90],[title,49,190],[summary,78,325],[detail,34,414],['Self-assessed practice · '+new Date().toISOString().slice(0,10),26,552]]){
   g.fillStyle=y===325?'#a34318':'#38271f';g.font='bold '+size+'px system-ui';g.fillText(line,75,y,1050)
  }
  c.toBlob(blob=>save(blob,widget+'.png'))
 }),action('Challenge link',async()=>{try{await navigator.clipboard.writeText(link());window.toolLog?.('share');status.textContent='Link copied. No names or drafts included.'}catch{const a=document.createElement('textarea');a.readOnly=true;a.value=link();status.replaceChildren(a);a.select()}}),action('Save result',()=>save(new Blob([JSON.stringify(record)],{type:'application/json'}),widget+'.json')));
 const share=document.createElement('details');share.innerHTML='<summary>Share my score</summary><p></p><div class="bar"></div>';share.querySelector('p').textContent=text+' · '+link();
 const u=encodeURIComponent(link()),s=encodeURIComponent(text);
 for(const [name,url] of [['WhatsApp','https://wa.me/?text='+s+'%20'+u],['Telegram','https://t.me/share/url?url='+u+'&text='+s],['LinkedIn (link only)','https://www.linkedin.com/sharing/share-offsite/?url='+u]]){
  const a=document.createElement('a');a.textContent=name;a.href=url;a.target='_blank';a.rel='noopener noreferrer';share.lastChild.append(a)
 }
 tools.after(share);window.addPublicScore?.(root,record)
};
document.addEventListener('input',e=>{if(!root.contains(e.target)&&!e.target.closest('#typing-challenge'))root.hidden=true},true);
document.addEventListener('reset',()=>root.hidden=true);
document.addEventListener('click',e=>{if(e.target.closest('#email-practice nav button,.mc-bottom button,.xltrain [data-new-set],#start,#et-reset,#key-reset,#key-retry,[data-task],[data-reset],[data-clear],[data-next],[data-run],#clear'))root.hidden=true},true);
})();
