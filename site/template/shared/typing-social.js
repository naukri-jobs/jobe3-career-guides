(()=>{
'use strict';
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text)node.textContent=text;return node};
const pct=n=>n<95&&n>=94.95?String(+n.toFixed(3)):n.toFixed(1);
const day=t=>Math.floor((t+19800000)/86400000);
// The history summary and badge use the same 95% cut-off and tie-break.
function bestRound(records){
 return records.reduce((best,r)=>r.a>=95&&(!best||r.w>best.w||r.w===best.w&&r.a>best.a)?r:best,null);
}
function reward(wpm,accuracy,previous=[],extra=''){
 const valid=accuracy>=95;
 const levels=[[90,'Typing Legend'],[70,'Speed Master'],[50,'Diamond'],[40,'Gold'],[30,'Silver'],[20,'Bronze'],[0,'Beginner']];
 const level=valid?levels.find(([min])=>wpm>=min)[1]:'Practice round';
 const badges=[];
 if(extra)badges.push(extra);
 const current={w:wpm,a:accuracy};
 if(previous.length&&bestRound([...previous,current])===current)badges.push('Personal best');
 if(accuracy===100)badges.push('Perfect copy');
 if(!previous.length)badges.push('First finish');
 const days=new Set(previous.map(r=>day(r.t)));
 let streak=1;
 while(days.has(day(Date.now())-streak))streak++;
 if(streak>1)badges.push(streak+'-day streak');
 if(valid){
  const milestone=[90,70,50,40,30,20].find(t=>wpm>=t&&!previous.some(r=>r.w>=t&&r.a>=95));
  if(milestone)badges.push(milestone+' WPM club')
 }
 return {level,badges};
}
function showRewards(host,data){
 host.hidden=false;host.className='ts-awards';
 host.replaceChildren(el('strong','ts-medal',data.level),...data.badges.map(name=>el('span','',name)));
}
function save(blob,name){
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// The URL is built at the moment the user acts, so disabling an invite also
// replaces the QR payload and clears any previously selected text.
function mount(host,data,{url,track=()=>{},record=()=>{},prefix='tc'}){
 host.className='ts-share';
 const id=k=>prefix+'-'+k;
 const button=(key,name)=>{const b=el('button','',name);b.type='button';b.id=id(key);return b};
 const text='I scored '+data.wpm.toFixed(1)+' WPM · '+pct(data.accuracy)+'% accuracy in '+data.seconds+'s. Can you beat me?';
 const links=el('div','ts-actions'),wa=el('a','ts-wa','WhatsApp'),tg=el('a','ts-tg','Telegram');
 const share=button('share','Share score'),link=button('copy','Copy challenge link');
 const note=el('div','ts-status');note.id=id('share-note');note.setAttribute('role','status');
 const manual=el('textarea','ts-manual');manual.id=id('fallback');manual.rows=3;manual.readOnly=true;manual.hidden=true;manual.setAttribute('aria-label','Select and copy your challenge');
 for(const [a,name] of [[wa,'whatsapp'],[tg,'telegram']]){
  a.target='_blank';a.rel='noopener noreferrer';a.id=id(name);
  a.onclick=()=>{record('share',name);track('share')};
 }
 links.append(wa,tg,share,link);
 async function copy(value,kind){
  try{
   await navigator.clipboard.writeText(value);
   note.textContent=kind==='link'?'Challenge link copied.':'Score and challenge link copied.';
   manual.hidden=true;record('share','copy');track(kind);
  }catch{
   manual.hidden=false;manual.value=value;manual.focus();manual.select();
   note.textContent='Select and copy the text above.';
  }
 }
 link.onclick=()=>copy(url('copy'),'link');
 share.onclick=async()=>{
  if(navigator.share){
   try{await navigator.share({title:'BIG WINNER typing challenge',text,url:url('native')});
    track('share');record('share','native');return
   }catch(e){if(e.name==='AbortError')return}
  }
  await copy(text+' '+url('copy'),'share');
 };
 const panel=el('div','ts-poster'),picker=el('div','ts-shapes');
 picker.setAttribute('role','group');picker.setAttribute('aria-label','Scorecard format');
 const preview=el('div','ts-preview'),canvas=el('canvas');
 canvas.id=id('canvas');canvas.setAttribute('aria-label','Your '+data.wpm.toFixed(1)+' WPM scorecard with a challenge QR code');
 canvas.setAttribute('role','img');preview.append(canvas);
 const caption=el('div','ts-caption'),png=button('png','Save card (PNG)'),send=button('send-photo','Share image');
 const format=el('strong'),desc=el('small'),controls=el('div','ts-save');
 controls.append(png,send);caption.append(format,desc,controls);
 const shapes={wide:['Wide','1200 × 675','Chat & group posts'],square:['Square','1080 × 1080','Feeds & profile posts'],story:['Story','1080 × 1920','WhatsApp Status & Instagram Stories']};
 let shape='wide',picture=null,imageFile=null,revision=0;
 function render(){
  const rev=++revision;
  const [name,size,usage]=shapes[shape];
  for(const b of picker.children)b.setAttribute('aria-pressed',String(b.dataset.shape===shape));
  format.textContent=name+' · '+size;
  desc.textContent=usage+'. Scan the QR to play.';
  picture=imageFile=null;png.disabled=true;send.hidden=true;
  try{
   window.typingPoster.render(canvas,{...data,url:url('poster')},shape);
   canvas.toBlob(blob=>{
    if(rev!==revision||!blob)return;
    picture=blob;png.disabled=false;
    if(navigator.share&&navigator.canShare&&window.File){
     try{
      imageFile=new File([blob],'big-winner-'+shape+'.png',{type:'image/png'});
      send.hidden=!navigator.canShare({files:[imageFile]})
     }catch{send.hidden=true}
    }
   },'image/png');
  }catch{
   panel.hidden=true;picker.hidden=true;
   note.textContent='Image preview unavailable. Use the challenge link above.';
  }
 }
 for(const [key,[label]] of Object.entries(shapes)){
  const b=button('shape-'+key,label);b.dataset.shape=key;
  b.onclick=()=>{if(key!==shape){shape=key;note.textContent='';render()}};
  picker.append(b);
 }
 png.onclick=()=>{
  if(!picture)return;
  save(picture,'big-winner-typing-'+data.seconds+'s'+(shape==='wide'?'':'-'+shape)+'.png');
  record('poster','poster');track('card');
  note.textContent='PNG ready. Choose it from your gallery to post a Status or Story.';
 };
 send.onclick=async()=>{
  if(!imageFile)return;
  try{await navigator.share({files:[imageFile]});track('share');record('share','poster')}
  catch(e){if(e.name!=='AbortError')note.textContent='Save the PNG and choose it in your social app.'}
 };
 panel.append(preview,caption);
 host.replaceChildren(links,manual,note,picker,panel);
 if(['localhost','127.0.0.1'].includes(location.hostname))host.append(el('small','ts-local','Local preview · Links and QR codes work on this computer only.'));
 function refresh(){
  wa.href='https://wa.me/?text='+encodeURIComponent(text+' '+url('whatsapp'));
  tg.href='https://t.me/share/url?url='+encodeURIComponent(url('telegram'))+'&text='+encodeURIComponent(text);
  manual.value='';manual.hidden=true;note.textContent='';render();
 }
 refresh();
 return {refresh};
}
window.typingSocial={mount,reward,showRewards,pct,el,bestRound};
// Existing timed practice keeps its original score history, links and public
// report options. A completed test can also produce the three poster sizes.
document.addEventListener('typing-practice-complete',event=>{
 const stats=event.detail,host=stats.host||document.getElementById('et-analysis'),lab=window.lab;
 if(!host||lab?.config.card==='Off'||!stats.timed)return;
 const data={wpm:stats.speed,accuracy:stats.accuracy,seconds:stats.seconds,goal:stats.goal,drill:'practice',title:stats.label,passed:stats.speed>=stats.goal&&stats.accuracy>=95,...reward(stats.speed,stats.accuracy,stats.history)};
 const details=el('details','ts-practice'),body=el('div'),rewards=el('div');
 const summary=el('summary','','Share your score · '+data.level);
 const replay=stats.replay||(lab?lab.link():location.origin+location.pathname+'#'+document.querySelector('.et[data-mode]').id+'-'+stats.id);
 showRewards(rewards,data);details.append(summary,rewards,body);host.append(details);
 details.addEventListener('toggle',()=>{
  if(details.open&&!body.children.length)mount(body,data,{prefix:'et-social',url:()=>replay,track:kind=>lab&&window.toolLog?.(kind==='card'?'download':'share')});
 });
});
})();
