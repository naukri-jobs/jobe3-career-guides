
((form)=>{
const roles=[
 ['Product captions',15,0,false,'Use the stationery brief below.'],
 ['Catalogue checking',30,0,false,'Ask for the price sheet before starting.'],
 ['Hindi transcription',30,1,false,'Try a short recording with headphones.'],
 ['Email support',45,0,false,'Confirm the client accepts a batch by a deadline.'],
 ['Online tutoring',60,2,true,'Reserve time for questions after the lesson.'],
 ['Live chat support',120,0,true,'Confirm the team has no voice overflow.']
];
const nextSteps=[
 ['#caption-sample','Create a sample'],
 ['/jobe3-career-guides/online-jobs/product-listing-jobs-work-from-home/','Check product rows'],
 ['/jobe3-career-guides/online-jobs/hindi-transcription-jobs-work-from-home/','Try transcription'],
 ['/jobe3-career-guides/online-jobs/chat-process-interview-questions/','Write a reply'],
 ['/jobe3-career-guides/freelance-work/online-tutoring/','Plan a lesson'],
 ['/jobe3-career-guides/remote-work/non-voice-customer-support/','Review shift requirements']
];
function match(){
 const field=name=>form.elements.namedItem(name).value;
 const time=Number(field('minutes')),pc=field('device')==='pc',audio=Number(field('audio')),fixed=field('availability')==='1';
 const out=form.querySelector('output'),list=document.createElement('ol');
 for(const [index,[role,min,sound,slot,tip]] of roles.entries()){
   if(field('language')==='hindi' && index!==2)continue;
   if(field('language')==='numbers' && index!==1)continue;
   if(field('calls')==='none' && index===4)continue;
   if(time<min||(!pc&&min>15)||audio<sound||(!fixed&&slot))continue;
   const item=document.createElement('li');item.textContent=role+' ('+min+' min). '+tip+' ';
   const link=document.createElement('a');
   link.href=nextSteps[index][0];link.textContent=nextSteps[index][1];item.append(link);
   list.append(item);
 }
 out.textContent=list.children.length?list.children.length+' of 6 practice briefs fit.':'No match. Check the equipment and time below or broaden the language choice.';
 if(list.children.length)out.append(list);
 const tip=document.createElement('div');
 tip.textContent=field('language')==='hindi'?'For Hindi transcription, allow 30 minutes with a computer and headphones.':field('language')==='numbers'?'For catalogue checks, reserve 30 minutes at a computer.':!pc?'The other five examples require a computer.':!fixed?'Live chat and tutoring need a fixed slot in this exercise.':audio<2?'Teaching also requires a microphone and a quiet space.':'Verify the actual shift with the employer.';
 out.append(tip);
}
form.onsubmit=e=>e.preventDefault();form.onchange=match;form.onreset=()=>setTimeout(match,0);match();
})(document.currentScript.previousElementSibling);
