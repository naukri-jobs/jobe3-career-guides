(()=>{
 const root=document.getElementById('project-draft'),mode=root.dataset.mode,form=root.querySelector('form');
 const q=s=>form.querySelector(s),inputs=[...form.querySelectorAll('input')];
 const builder=document.getElementById('resume-builder'),fields=builder.querySelectorAll('.line input');
 const role=fields[3],project=builder.querySelector('textarea');
 const result=q('.rr-output'),text=q('textarea'),error=q('[role=alert]'),status=q('[role=status]');
 const examples={operator:['v02',2,3],mis:[80000,72000,20000,24000],first:[36,31]};
 const fmt=value=>value.toLocaleString('en-GB');
 const pct=(n,t)=>{const v=n*100/t,r=Number(v.toFixed(2));return (n!==t&&r===100?(n<t?'under 100':'over 100'):n&&r===0?'under 0.01':String(r))+'%'};
 const plural=(n,unit)=>n+' '+unit+(n===1?'':'s');
 function clear(){
   error.textContent='';status.textContent='';result.hidden=true;text.value='';
   form.querySelectorAll('small').forEach(note=>note.hidden=true);
   q('a[download]')?.removeAttribute('href');
 }
 function example(){
   clear();
   if(q('select'))q('select').selectedIndex=0;
   inputs.forEach((el,i)=>el.value=examples[mode][i]);
 }
 const channel=q('.rr-channel');
 function setChannel(){
   if(!channel)return;
   form.querySelectorAll('[data-ticket]').forEach(panel=>{
     panel.hidden=panel.disabled=panel.dataset.ticket!==channel.value;
   });
 }
 form.oninput=e=>{
   if(e.target!==text){clear();setChannel()}else status.textContent='';
 };
 form.onreset=()=>{clear();queueMicrotask(setChannel)};
 setChannel();
 const exampleBtn=q('.rr-example');
 if(exampleBtn)exampleBtn.onclick=example;
 function checkCase(){
   const checks=[...form.querySelectorAll('[data-key]')].filter(el=>!el.closest('[disabled]'));
   let first=null,errors=0;
   for(const el of checks){
     const radio=el.tagName==='FIELDSET';
     let answer=radio?el.querySelector(':checked')?.value:el.value.trim();
     if(el.tagName==='INPUT' && /^\d{1,3}(,\d{3})+$/.test(answer))answer=answer.replaceAll(',','');
     const wrong=answer!==el.dataset.key;
     (radio?el:el.parentNode).querySelector('small').hidden=!wrong;
     if(wrong){
       if(!first)first=radio?el.querySelector(':checked')||el.querySelector('input'):el;
       errors++;
     }
   }
   if(errors){
     error.textContent=(checks.length-errors)+' / '+checks.length+' correct. Review the notes and try again.';
     first.focus();return false;
   }
   return true;
 }
 form.onsubmit=e=>{
   e.preventDefault();clear();
   const [a,b,c,d]=inputs.map(x=>x.valueAsNumber);
   let title,line;
   if(mode==='bcom'||mode==='bpo'){
     if(!checkCase())return;
     if(mode==='bcom'){
       title='4 / 4 correct · INR 1,380 difference';
       line='Compared five purchase lines with four bills. Identified a duplicate of INR 1,200 and an overstatement of INR 180, reconciling INR 8,880 to INR 7,500.';
     }else if(channel.value==='chat'){
       title='3 / 3 correct · Chat handover';
       line='Reviewed a simulated missing cable enquiry. Selected a written reply and an open ticket note with a fulfilment review deadline, without promising a replacement.';
     }else{
       title='3 / 3 correct · Voice handover';
       line='Reviewed a simulated delivery call. Selected an opening question, a tracking update and a handover note that kept the delivery time unconfirmed.';
     }
   }else if(mode==='operator'){
     const rev=inputs[0].value.toLowerCase();
     title=plural(b*c,'sheet')+' for '+plural(c,'set');
     line='Reviewed approved revision '+rev+' and calculated a single-sided print run of '+plural(b*c,'sheet')+' for '+plural(c,'team')+' at '+plural(b,'page')+' per set.';
   }else if(mode==='mis'){
     const sales=b+d,target=a+c,gap=sales-target;
     const variance=gap===0?'met the target':(gap<0?'fell short by ':'exceeded the target by ')+'INR '+fmt(Math.abs(gap));
     title=pct(sales,target)+' combined · Pune '+pct(b,a)+' · Delhi '+pct(d,c);
     line='Reconciled simulated branch sales of INR '+fmt(sales)+' against a target of INR '+fmt(target)+'. Combined sales reached '+pct(sales,target)+' of plan and '+variance+'.';
     const rows=[['Branch','Target_INR','Sales_INR','Variance_INR','Achievement'],['Pune',a,b,b-a,pct(b,a)],['Delhi',c,d,d-c,pct(d,c)],['Total',target,sales,gap,pct(sales,target)]];
     q('a[download]').href='data:text/csv;charset=utf-8,'+encodeURIComponent(rows.map(r=>r.join(',')).join('\r\n'));
   }else{
     if(b>a){error.textContent='Matched items cannot exceed the total.';inputs[1].focus();return;}
     const type=['book exchange','attendance','office supplies'][q('select').selectedIndex];
     title=b+' matched · '+(a-b)+' open';
     line='Checked '+(a===1?'1 entry':a+' entries')+' in a practice '+type+' register. Matched '+b+' to the source'+(a===b?' and confirmed that no items were open.':' and flagged '+(a-b)+' for review.');
   }
   q('.rr-output strong').textContent=title;
   text.value='Practice project - '+line;
   result.hidden=false;result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'});
   root.dispatchEvent(new Event('practice-finish'));
 };
 q('.rr-add').onclick=()=>{
   const line=text.value.trim();
   if(!line){status.textContent='Enter a project line first.';return;}
   const merged=('\n'+project.value.trim()+'\n').includes('\n'+line+'\n')
     ?project.value:[project.value.trim(),line].filter(Boolean).join('\n');
   if(merged.length>project.maxLength){status.textContent='Shorten your project text before adding this line. Your existing CV is unchanged.';return;}
   if(channel && (!role.value.trim()||[root.dataset.role,'Customer Support Associate - Non-Voice Process'].includes(role.value))){
     role.value=channel.value==='chat'?'Customer Support Associate - Non-Voice Process':root.dataset.role;
   }else if(!role.value.trim())role.value=root.dataset.role;
   role.dispatchEvent(new Event('input',{bubbles:true}));
   project.value=merged;project.dispatchEvent(new Event('input',{bubbles:true}));
   status.textContent='Added to Projects. Review your CV below.';
   project.focus({preventScroll:true});project.scrollIntoView({block:'center'});
 };
 q('.rr-copy').onclick=async()=>{
   if(!text.value.trim()){status.textContent='Enter a project line first.';return;}
   try{await navigator.clipboard.writeText(text.value.trim());status.textContent='Copied.';}
   catch{text.select();status.textContent='Text selected. Choose Copy on your device.';}
 };
 form.hidden=false;
 if(exampleBtn&&location.hash==='#project-draft')example();
 role.placeholder=root.dataset.role;
})();
