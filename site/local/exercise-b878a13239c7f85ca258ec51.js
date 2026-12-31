((root)=>{
 const form=root.querySelector('form'), tasks=[...form.querySelectorAll('.ir-task')];
 const key=[...root.querySelectorAll('details li')], score=form.querySelector('.ir-result');
 const jump=score.querySelector('button'), print=root.querySelector('.ir-print');
 function reset(){
   score.hidden=true;
   tasks.forEach(task=>{task.querySelector('small').hidden=true;delete task.dataset.ok;});
 }
 form.oninput=reset;
 form.onreset=()=>{reset();root.querySelector('details').open=false;};
 function correct(mode,value,answer){
   const s=value.trim();
   if(mode==='number'){
     if(!/^[+\-−]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s))return false;
     return Number(s.replace(/,/g,'').replace('−','-'))===Number(answer);
   }
   if(mode==='pages')return s.replace(/\s*,\s*/g,',')===answer;
   return s===answer;
 }
 form.onsubmit=e=>{
   e.preventDefault();
   let first=null,count=0;
   tasks.forEach((task,i)=>{
     const control=task.querySelector('input,select'), note=task.querySelector('small');
     const answer=key[i].querySelector('b').textContent;
     const ok=correct(task.dataset.mode,control.value,answer);
     if(ok)count++;else if(!first)first=control;
     task.dataset.ok=String(ok);
     note.textContent=(ok?'Correct. ':'Answer: '+answer+'. ')+key[i].querySelector('span').textContent;
     note.hidden=false;
   });
   score.querySelector('strong').textContent=count+' / '+tasks.length+' correct';
   jump.hidden=!first;
   const cv=score.querySelector('a');if(cv)cv.hidden=!!first;
   jump.onclick=()=>{first.focus({preventScroll:true});first.scrollIntoView({block:'center'});};
   window.lab?.score(count,tasks.length,count+' / '+tasks.length+' correct',0,tasks.filter(t=>t.dataset.ok==='false').map(t=>t.querySelector('label').textContent));
   score.hidden=false;score.focus({preventScroll:true});score.scrollIntoView({block:'center'});
   root.dispatchEvent(new Event('practice-finish'));
 };
 print.onclick=()=>{
   const sheet=document.createElement('div');
   sheet.className='ir-paper';
   const pack=decodeURIComponent(root.querySelector('a[download]').getAttribute('href').split(',')[1]);
   const [questions,answers]=pack.split('\nANSWER KEY\n');
   for(const part of [questions,root.querySelector('strong').textContent+' — Answer key\n\n'+answers.trim()]){
     const page=document.createElement('div');
     page.textContent=part.trim();sheet.append(page);
   }
   document.body.append(sheet);
   try{window.print();}finally{sheet.remove();}
 };
 form.hidden=false;print.hidden=false;
})(document.currentScript.closest('.ir'));
