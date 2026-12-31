(()=>{
const topics=[
['Repair','My laptop is still at your service desk.','check the repair log'],
['Appointment','I cannot attend my booking.','check available slots'],
['Delivery','My parcel has not arrived.','check the tracking scan'],
['Return','I received the wrong colour.','review the return options'],
['Invoice','My invoice lists the wrong city.','review the billing record'],
['Access','I am locked out of my course.','check your enrolment'],
['Subscription','My renewal date looks wrong.','review the renewal schedule'],
['Collection','The driver missed my pickup.','check the pickup log'],
['Certificate','My course certificate is missing.','check the completion record']];
const replies=[['I am travelling tomorrow.','Can you email me instead of calling?','email'],['I already contacted you twice.','Can you escalate this?','escalate'],['I need an update before lunch.','Please reply by noon.','noon'],['I work nights.','Can we continue by chat?','chat'],['I need a written record.','Please include a reference in your reply.','reference']];
const root=document.createElement('section');root.className='lab-options';document.querySelector('.lab-report')?.before(root);if(!root.isConnected)document.querySelector('main').append(root);
root.innerHTML='<h3>Support chat · 45 practice variations</h3><p>Two messages in 120 seconds. Acknowledge the issue, quote the case ID and explain your next step. Use fictional information only.</p><label>Case<select></select></label><button>Start chat</button> <b></b><p role="status"></p><textarea rows="4" maxlength="900" aria-label="Chat reply" disabled style="width:100%;font-size:16px"></textarea><button disabled>Send practice reply</button><div aria-live="polite"></div>';
const q=s=>root.querySelector(s),pick=q('select'),box=q('textarea'),[start,send]=root.querySelectorAll('button'),msg=q('[role=status]'),out=q('div');
topics.forEach(([name],i)=>replies.forEach(([s],j)=>pick.add(new Option(name+' · '+s,i*5+j))));
pick.selectedIndex=lab.daily?lab.seed%45:Math.max(0,topics.findIndex(t=>t[0]===lab.config.scenario)*5);
const thread=document.createElement('div');thread.className='support-thread';thread.setAttribute('role','log');msg.before(thread);
function bubble(who,text){const line=document.createElement('p');line.className=who==='You'?'agent':'customer';line.textContent=who+' · '+text;thread.append(line);thread.scrollTop=thread.scrollHeight}
let timer,at,answers,id,follow,action;
function finish(){
 clearInterval(timer);box.disabled=send.disabled=true;pick.disabled=start.disabled=false;start.textContent='Try again';q('b').textContent='';
 const [a='',b='']=answers;
 const text=a+' '+b,unsafe=/\b(otp|password|pin|cvv|one.time code)\b/i.test(text.replace(/(?:never|do not|don't|avoid)\s+(?:share|send|provide)[^.?!]*/gi,''));
 const seconds=Math.min(120,(Date.now()-at)/1000);
 const checks=[
 [answers.length===2&&answers.every(x=>/^[A-Z].+[.!?]$/.test(x.trim())&&x.trim().split(/\s+/).length>=4),'Sentence structure · start with capitals and end with punctuation',20],
 [a.toUpperCase().includes(id)&&/check|review|investigate|look into|verify/i.test(a)&&b.toLowerCase().includes(follow[2]),'Resolution · include '+id+', a check and the requested '+follow[2]+' follow-up',25],
 [/sorry|understand|apolog|appreciate/i.test(a),'Empathy · acknowledge the concern',15],
 [/please|thank|happy to|glad to/i.test(text)&&!/(your fault|not my problem|shut up|!!!)/i.test(text),'Tone · use courteous language',15],
 [seconds<=90&&answers.length===2&&answers.every(x=>x.trim().length>=20),'Speed · two substantive replies within 90 seconds',10],
 [!unsafe&&answers.length===2,'Safety · avoid asking for credentials',15]];
 const misses=checks.filter(c=>!c[0]).map(c=>c[1]);
 const points=Math.min(unsafe?40:100,checks.reduce((n,[ok,,weight])=>n+(ok?weight:0),0));
 msg.textContent='Rule-based practice · '+points+'/100. Checks wording, not meaning. Sensitive terms trigger a 40-point cap.';
 out.style.whiteSpace='pre-wrap';out.textContent=checks.map(([ok,label,w])=>(ok?'✓ ':'○ ')+w+' pts · '+label).join('\n')+'\n\nYour replies\n'+answers.join('\n')+'\n\nExample\nThank you for contacting us. I understand your concern. I will '+action+' for '+id+'.\n'+['I will send the update by email.','I will escalate this for review.','I will check whether an update by noon is possible.','We can continue in this chat.','I will include the case reference in my reply.'][pick.selectedIndex%5];
 lab.score(points,100,'Chat case '+id,Math.min(120,(Date.now()-at)/1000),misses,answers.length===2)
}
start.onclick=()=>{
 const report=document.querySelector('.lab-report');if(report)report.hidden=true;
 const n=pick.selectedIndex,t=topics[Math.floor(n/5)];follow=replies[n%5];action=t[2];id='SR'+(101+n);
 msg.textContent=id+' · '+t[1]+' '+follow[0];thread.replaceChildren();bubble('Customer',msg.textContent);msg.textContent='Reply 1 of 2';answers=[];out.textContent=box.value='';pick.disabled=start.disabled=true;box.disabled=send.disabled=false;box.focus();at=Date.now();
 const tick=()=>{const left=120-Math.floor((Date.now()-at)/1000);q('b').textContent=left+' s';if(left<=0)finish()};tick();timer=setInterval(tick,250)
};
send.onclick=()=>{if(Date.now()-at>=120000)return finish();if(!box.value.trim())return box.focus();bubble('You',box.value);answers.push(box.value);box.value='';if(answers.length===2)return finish();bubble('Customer',follow[1]);msg.textContent='Reply 2 of 2';box.focus()}
})();