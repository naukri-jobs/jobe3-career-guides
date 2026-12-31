
((f)=>{
 const fields=[...f.querySelectorAll('input:not([type=radio]),textarea')],buttons=f.querySelectorAll('button.cv-action'),[cv,mail]=f.querySelectorAll('.draft'),status=f.querySelector('output');
 function update(){
  const [name,contact,city,role,edu,time,skills,work]=fields.map(x=>x.value.trim());
  const section=(title,value)=>value?title+'\n'+value:'';
  cv.textContent=[[name,role,[city,contact].filter(Boolean).join(' | ')].filter(Boolean).join('\n'),section('EDUCATION',edu),section('AVAILABILITY',time),section('SKILLS',skills),section('PROJECTS AND EXPERIENCE',work)].filter(Boolean).join('\n\n')||'Your preview will appear here.';
  mail.textContent='Subject: Application for '+(role||'[role]')+' — '+(name||'[name]')+'\n\nHello [Hiring Manager],\n\nI am applying for the '+(role||'[role]')+' position. '+(skills?'My skills include '+skills+'. ':'')+(time?'My availability is '+time+'. ':'')+'I have attached my CV. Could you confirm the shift timings and the next step in the selection process?\n\nBest regards,\n'+(name||'[name]')+'\n'+contact;
  status.textContent='';buttons[0].disabled=buttons[1].disabled=!(name&&contact&&role&&(work||skills||edu));
 }
 fields.forEach(x=>x.oninput=update);
 buttons[0].onclick=()=>{const a=document.createElement('a');a.download='part-time-resume.txt';a.href=URL.createObjectURL(new Blob([cv.textContent],{type:'text/plain;charset=utf-8'}));a.click();document.getElementById('resume-builder').dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));setTimeout(()=>URL.revokeObjectURL(a.href),30000)};
 buttons[1].onclick=async()=>{f.querySelector('details').open=true;try{await navigator.clipboard.writeText(mail.textContent);status.textContent='Email copied. Replace the greeting and attach your CV before sending.'}catch{status.textContent='Select the email above to copy it.'}};
 buttons[2].onclick=()=>{fields.forEach(x=>x.value='');update()};update();
})(document.currentScript.previousElementSibling);
