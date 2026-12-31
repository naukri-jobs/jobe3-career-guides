((root)=>{
 const form=root.querySelector('form'),fields=form.elements,lesson=root.id==='tutor-lesson-cost';
 const output=form.querySelector('.sp-result'),brief=form.querySelector('.sp-brief'),save=output.querySelector('a');
 const value=k=>fields.namedItem(k).value;
 const number=k=>Number(value(k));
 const money=n=>n.toLocaleString('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2});
 const phrase=items=>items.length<2?items[0]:items.slice(0,-1).join(', ')+' and '+items.at(-1);
 const presets={
   week:{fee:450,paid:3,minutes:45,prep:15,trials:1,trialTime:30,cut:0,extra:0},
   platform:{fee:450,paid:3,minutes:45,prep:15,trials:1,trialTime:30,cut:33,extra:0},
   solo:{fee:450,paid:1,minutes:45,prep:30,trials:0,trialTime:0,cut:0,extra:0},
   photo:{apply:'yes',train:'none',work:'yes',send:'yes',free:45,block:25,risk:'no'},
   catalogue:{apply:'yes',train:'unknown',work:'yes',send:'unknown',free:45,block:35,risk:'no'},
   calls:{apply:'yes',train:'pc',work:'pc',send:'none',free:45,block:120,risk:'no'}
 };
 const messages={photo:'A campus club wants three original object photos. The 25-minute task uses a phone form for sign-up and upload. No training or deposit.',
 catalogue:'A 35-minute mobile catalogue review. You can apply and edit on your phone, but the client has not specified the training or upload method. No deposit.',
 calls:'Apply by phone for a two-hour support shift. The team requires a computer for induction and calls. No separate upload or fee.'};
 function clear(){
   output.hidden=true;save.removeAttribute('href');
   form.querySelectorAll('[data-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
   if(brief)brief.hidden=true;
   else for(const k of ['paid','trialTime'])fields.namedItem(k).setCustomValidity('');
 }
 form.oninput=clear;
 form.onreset=clear;
 for(const btn of form.querySelectorAll('[data-preset]'))btn.onclick=()=>{
   clear();btn.setAttribute('aria-pressed','true');const key=btn.dataset.preset;
   for(const [k,v] of Object.entries(presets[key]))fields.namedItem(k).value=v;
   if(brief){brief.textContent=messages[key];brief.hidden=false}
 };
 function render(title,detail,next,stop=false){
   output.querySelector('strong').textContent=title;
   output.querySelector('.sp-detail').textContent=detail;
   output.querySelector('.sp-next').textContent=next;
   output.toggleAttribute('data-stop',stop);
   save.href='data:text/plain;charset=utf-8,'+encodeURIComponent([title,detail,next].join('\n\n'));
   output.hidden=false;output.focus({preventScroll:true});output.scrollIntoView({block:'nearest'});
   root.dispatchEvent(new Event('practice-finish'));
 }
 function calculate(){
   const [fee,paid,minutes,prep,trials,trialTime,cut,extra]=['fee','paid','minutes','prep','trials','trialTime','cut','extra'].map(number);
   if(!paid&&!trials){fields.paid.setCustomValidity('Enter at least one paid lesson or trial.');form.reportValidity();return}
   if(trials&&!trialTime){fields.trialTime.setCustomValidity('Enter the length of each unpaid trial.');form.reportValidity();return}
   const teaching=paid*minutes+trials*trialTime,preparing=(paid+trials)*prep,total=teaching+preparing;
   if(total>10080){fields.paid.setCustomValidity('These sessions exceed the number of minutes in a week. Check the weekly counts and durations.');form.reportValidity();return}
   const gross=fee*paid,charges=gross*cut/100,net=gross-charges-extra;
   render(money(net*60/total)+' per working hour',
    paid+' paid × '+money(fee)+' = '+money(gross)+'\nLess '+money(charges)+' in platform fees and '+money(extra)+' in costs = '+money(net)+' before tax.\n'+paid*minutes+' paid minutes + '+trials*trialTime+' trial minutes + '+preparing+' minutes of preparation = '+total+' minutes.',
    net<0?'Costs exceed lesson receipts this week. Review the costs and unpaid time.':!paid?'All sessions are unpaid. No follow-up booking is assumed.':'For a recurring week, set trials to zero and recalculate. Keep any preparation you still need.',net<0);
 }
 function review(){
   const steps={apply:'application',train:'training',work:'assigned work',send:'submission'};
   const list=answer=>Object.keys(steps).filter(k=>value(k)===answer).map(k=>steps[k]);
   const pc=list('pc'),missing=list('unknown'),time=number('block'),free=number('free');
   if(value('risk')==='yes')return render('Stop before applying','Do not send a deposit, disclose an OTP or route payments for someone else.','Use the organisation’s published contact details to verify the offer independently.',true);
   const reasons=[],ask=[];
   if(pc.length)reasons.push('Computer needed for '+phrase(pc)+'.');
   if(time>free)reasons.push('The shift exceeds your free block by '+(time-free)+' minutes.');
   if(missing.length)ask.push('Can I use my phone for '+phrase(missing)+'?');
   if(value('work')==='none')ask.push('What work and deliverables does the role require?');
   if(!time)ask.push('What is the longest uninterrupted session?');
   if(value('risk')==='unknown')ask.push('Can you confirm there is no deposit or personal payment handling?');
   const title=reasons.length?'Does not fit your device or timetable':ask.length?'Check before applying':'Fits the stated device and time limits';
   const detail=[...reasons,'Your block is '+free+' minutes. '+(time?'The task needs '+time+' minutes.':'Task length is unconfirmed.'),'Device and time checks cannot verify an employer.'].join('\n');
   if(time>free)ask.push('Is a shorter shift available?');
   if(pc.length)ask.push('Is there an approved mobile alternative for '+phrase(pc)+'?');
   ask.push('What is the payment basis, review deadline and payment date?');
   render(title,detail,'Questions to send\n'+ask.join('\n'),reasons.length>0);
 }
 form.onsubmit=e=>{e.preventDefault();if(lesson)calculate();else review()};
 clear();form.hidden=false;
})(document.currentScript.previousElementSibling);
