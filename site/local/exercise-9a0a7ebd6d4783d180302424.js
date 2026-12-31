
((f)=>{
 const box=f.querySelector('.draft'),input=f.querySelector('textarea'),out=f.querySelector('output'),time=f.querySelector('span'),mode=f.querySelector('select'),[end,reset]=f.querySelectorAll('button');
 const parts=['Please check the delivery address before printing the label. The customer has moved to a new office near the railway station.','The afternoon team received three boxes of paper and a new printer. Keep the receipt with the order form for the weekly review.','A customer wants to collect a parcel on Friday. Send a short reply with the collection time and the reference number.','Our supplier confirmed the revised price this morning. Update the shared sheet and ask the supervisor to check the final amount.'];
 let started=null,timer,prev='',round=0,passage,assisted;
 const panels=['60','180'].map(key=>window.jobeTypingPanel?.(f,key));
 const shareArea=document.createElement('div');
 shareArea.id='minute-share';f.append(shareArea);
 function fresh(){
  shareArea.replaceChildren();
  panels.forEach((p,i)=>{if(p){p.card.hidden=i!==mode.selectedIndex;p.reset()}});
  clearInterval(timer);started=null;prev=input.value='';input.readOnly=false;mode.disabled=false;end.disabled=true;assisted=false;out.textContent='';
  passage=Array.from({length:16},(_,i)=>parts[(round+i)%4]).join(' ');round++;box.textContent=passage;box.scrollTop=0;time.textContent=mode.value+' s ';
 }
 function finish(){
  if(started===null||input.readOnly)return;
  clearInterval(timer);input.readOnly=true;end.disabled=true;mode.disabled=false;
  const secs=Math.min(+mode.value,(performance.now()-started)/1000),n=prev.length;
  let good=0;for(let i=0;i<n;i++)if(prev[i]===passage[i])good++;
  if(n&&!assisted&&secs>=60&&mode.value==="60")f.dispatchEvent(new CustomEvent("minute-result",{detail:{n,good,first:Array.from(prev).findIndex((c,i)=>c!==passage[i])+1}}));if(n&&!assisted&&secs>=5)panels[mode.selectedIndex]?.finish(secs,n*12/secs,100*good/n,secs>=+mode.value);
  if(n&&!assisted&&secs>=+mode.value){
   const replay=location.origin+location.pathname+'#english-speed/'+mode.value+'/'+((round-1)%parts.length);
   document.dispatchEvent(new CustomEvent('typing-practice-complete',{detail:{
    host:shareArea,replay,label:secs===60?'1-minute test':'3-minute test',seconds:secs,timed:true,
    goal:40,speed:n*12/secs,accuracy:100*good/n,history:panels[mode.selectedIndex]?.history?.().slice(1)??[]
   }}));
  }
  time.textContent=Math.ceil(mode.value-secs)+' s ';
  out.textContent=assisted?'Pasted or dropped text detected. Start a new passage for a timed score.':secs<5||!n?'Type for at least five seconds before finishing a new round.':(n*12/secs).toFixed(1)+' gross WPM · '+(100*good/n).toFixed(1)+'% accuracy\n'+good+' of '+n+' positions match. '+(good<n?'First mismatch at character '+(Array.from(prev).findIndex((c,i)=>c!==passage[i])+1)+'.':'');
 }
 function tick(){let left=mode.value-(performance.now()-started)/1000;if(left<=0)finish();else time.textContent=Math.ceil(left)+' s '}
 input.onpaste=input.ondrop=()=>assisted=true;
 input.oninput=()=>{
  if(input.readOnly)return;
  if(started===null){if(!input.value)return;started=performance.now();mode.disabled=true;f.dispatchEvent(new Event("timed-start"));end.disabled=false;timer=setInterval(tick,100)}
  if(performance.now()-started>=mode.value*1000){input.value=prev;finish();return}
  prev=input.value;box.replaceChildren();const mark=document.createElement('mark');mark.textContent=passage[prev.length]||'';
  box.append(passage.slice(0,prev.length),mark,passage.slice(prev.length+1));
  box.scrollTop+=mark.getBoundingClientRect().top-box.getBoundingClientRect().top-40;
  if(prev.length>=passage.length)finish();
 };
 f.addEventListener('video-passage',()=>{
  if(mode.disabled)return;
  round=0;mode.value='60';fresh();
 });
 function sharedPassage(){
  const match=/^#english-speed\/(60|180)\/([0-3])$/.exec(location.hash);
  if(!match||mode.disabled)return false;
  mode.value=match[1];round=+match[2];fresh();
  const score=document.getElementById('tv-score');if(score)score.hidden=true;
  requestAnimationFrame(()=>f.scrollIntoView({block:'start'}));
  return true;
 }
 window.addEventListener('hashchange',sharedPassage);
 end.onclick=finish;reset.onclick=fresh;mode.onchange=fresh;if(!sharedPassage())fresh();
})(document.currentScript.previousElementSibling);
