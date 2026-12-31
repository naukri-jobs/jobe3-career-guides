(()=>{
const cv=document.querySelector('#resume-builder'),f=[...cv.querySelectorAll('input:not([type=radio]),textarea')],themes=[...cv.querySelectorAll('[name=cv-theme]')],panel=document.createElement('section');
panel.className='lab-options';cv.after(panel);
panel.innerHTML='<h3>Application toolkit</h3><label><input type="checkbox"> Remember this draft on this browser</label><small>Use only on a private device. Uncheck to erase saved data.</small><p role="status"></p><div class="bar"></div><details><summary>Cover letter preview</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere"></pre></details>';
const key='cv.local.v1',remember=panel.querySelector('input'),status=panel.querySelector('p'),letter=panel.querySelector('pre');
function button(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;panel.querySelector('.bar').append(b)}
let selected=['Harbour','Editorial','Indigo','Slate','Rose','Forest','Copper','Ink','Plum','Ledger','Studio','Ocean'].indexOf(lab.config.style);
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.values?.length===8){remember.checked=true;f.forEach((e,i)=>e.value=saved.values[i]);selected=saved.index}}catch{}
themes[selected]?.click();
function update(){
 const values=f.map(e=>e.value.trim()),[name,contact,city,role,edu,time,skills,work]=values;
 const missing=['name','contact','city','role','education','availability','skills','project'].filter((_,i)=>!values[i]);
 if(contact&&!/@|\d{6}/.test(contact.replace(/\s/g,'')))missing.push('check contact format');
 if(work&&!/\d/.test(work))missing.push('quantify a result if possible');
 status.textContent='ATS readiness checklist · '+(missing.length?missing.join(', '):'All fields present')+'. No hiring prediction.';
 letter.textContent=['Dear Hiring Manager,','I am applying for the '+(role||'[role]')+' position.',skills&&'My relevant skills include '+skills+'.',work,time&&'Availability: '+time,'I would welcome the opportunity to discuss my work.','Kind regards,',name,contact].filter(Boolean).join('\n\n');
 if(remember.checked)try{localStorage.setItem(key,JSON.stringify({values,index:themes.findIndex(e=>e.checked)}))}catch{status.textContent+=' Saving unavailable.'}
}
remember.onchange=()=>{if(!remember.checked)try{localStorage.removeItem(key)}catch{status.textContent='Storage unavailable.';return}update()};
cv.addEventListener('input',update);cv.addEventListener('click',()=>setTimeout(update));f[0].dispatchEvent(new Event('input',{bubbles:true}));update();

const jumps=document.createElement('nav');jumps.className='bar';jumps.setAttribute('aria-label','Resume steps');cv.before(jumps);
const preview=cv.querySelector('.cv-pages');
for(const [title,el] of [['1 Design',cv.querySelector('.cv-choice')],['2 Profile',f[0]],['3 Skills',f[6]],['4 Preview',cv.querySelector('.cv-info')],['5 Export',cv.querySelector('.cv-save')]]){
 const b=document.createElement('button');b.textContent=title;b.onclick=()=>{el.scrollIntoView({block:'center'});if(el===f[0]||el===f[6])el.focus({preventScroll:true})};jumps.append(b)
}
const helper=document.createElement('div');helper.className='lab-options';
helper.innerHTML='<label>Choose a role for writing prompts<select><option value="">Select role</option><option>Data Entry Operator</option><option>Customer Support Associate</option><option>Junior Accountant</option><option>Virtual Assistant</option><option>Graduate Trainee</option></select></label><p></p><details><summary>Compare a job description locally</summary><textarea rows="4" maxlength="5000" aria-label="Job description" placeholder="Paste a public job description…"></textarea><p role="status"></p></details>';
cv.after(helper);
const roles=helper.querySelector('select'),jd=helper.querySelector('textarea');
roles.onchange=()=>{
 helper.querySelector('p').textContent=['','Describe a batch size, verification method and error rate.','Explain one complaint and the resolution you documented.','List the reconciliation steps you performed in Excel or Tally.','Describe how you handled calendars, time zones and conflicting tasks.','Use an academic project. Include your contribution and a measurable result.'][roles.selectedIndex];
 if(roles.value){f[3].value=roles.value;f[3].dispatchEvent(new Event('input',{bubbles:true}))}
};
function compare(){
 const tokens=s=>s.toLowerCase().match(/[a-z][a-z+.#-]{2,}/g)||[];
 const words=[...new Set(tokens(jd.value))].filter(w=>!('for the from and with are you this our will have job role that your work'.split(' ').includes(w)));
 const own=new Set(tokens(f.slice(3).map(e=>e.value).join(' '))),absent=words.filter(w=>!own.has(w));
 helper.querySelector('details p').textContent=words.length?(words.length-absent.length)+' / '+words.length+' terms matched. Only add relevant skills you can demonstrate. '+absent.slice(0,14).join(', '):'No terms to compare.'
}
jd.oninput=compare;cv.addEventListener('input',compare);
button('Review completeness',()=>{const n=f.filter(e=>e.value.trim()).length;lab.score(n,8,'CV fields filled · not a hiring score');document.querySelector('.lab-report')?.scrollIntoView({block:'nearest'})});
const projects=document.createElement('div');panel.append(projects);
function list(){
 const parts=f[7].value.split(/\n\n+/).filter(x=>x.trim());projects.replaceChildren();
 parts.forEach((x,i)=>{
  const line=document.createElement('div');line.className='bar';line.textContent=(i+1)+'. '+x.slice(0,36);
  for(const [label,j] of [['Move up',i-1],['Move down',i+1],['Delete',null]]){
   const b=document.createElement('button');b.textContent=label;b.disabled=j!==null&&(j<0||j>=parts.length);
   b.onclick=()=>{if(j===null){if(!confirm('Remove this project?'))return;parts.splice(i,1)}else [parts[i],parts[j]]=[parts[j],parts[i]];
   f[7].value=parts.join('\n\n');f[7].dispatchEvent(new Event('input',{bubbles:true}))};line.append(b)
  }
  projects.append(line)
 })
}
cv.addEventListener('input',list);cv.querySelectorAll('.cv-action').forEach(e=>e.addEventListener('click',()=>setTimeout(()=>{list();compare();update()})));list();
function add(label,i){button(label,()=>{const el=f[i];el.focus();el.setSelectionRange(el.value.length,el.value.length);if(el.value&&el.value.length+4<el.maxLength)el.setRangeText(i===7?'\n\n':' / ',el.value.length,el.value.length,'end');el.dispatchEvent(new Event('input',{bubbles:true}))})}
add('Add education',4);add('Add project',7);
button('Reverse project order',()=>{f[7].value=f[7].value.split(/\n\n+/).reverse().join('\n\n');f[7].dispatchEvent(new Event('input',{bubbles:true}))});
function exportDoc(cover){
 if(!f[0].value.trim()||!f[3].value.trim()){status.textContent='Enter your name and target role first.';return}
 const rows=cover?letter.textContent.split('\n'):f.flatMap((e,i)=>e.value.trim()?[['','','','','Education','Availability','Skills','Experience'][i],...e.value.split('\n')]:[]);
 saveOffice(cover?'cover-letter':'resume',rows,true).catch(()=>status.textContent='Export unavailable. Try TXT instead.')
}
button('Resume DOCX',()=>exportDoc(false));button('Cover letter DOCX',()=>exportDoc(true))
})();