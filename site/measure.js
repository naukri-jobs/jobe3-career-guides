'use strict';
(()=>{
 const here=document.currentScript,root=here.dataset.root;
 if(location.origin!==here.dataset.origin||!location.pathname.startsWith(root))return;
 const path=here.dataset.path;
 try{if(parent!==window&&parent.location.origin===location.origin)return}catch{}
 const query=new URLSearchParams(location.search);
 function channel(){
   if(parent!==window)return 'embed';
   if(['utm_medium','utm_source','gclid','msclkid'].some(k=>query.getAll(k).some(value=>value.trim())))return 'campaign';
   if(!document.referrer)return 'direct';
   const ref=new URL(document.referrer);
   if(ref.origin===location.origin)return 'internal';
   if(/(^|\.)(google\.(com|in|co\.in)|bing\.com|duckduckgo\.com)$/.test(ref.hostname))return 'search';
   if(/(^|\.)(youtube\.com|youtu\.be|t\.me|telegram\.me|telegram\.org|wa\.me|whatsapp\.com|instagram\.com|facebook\.com|linkedin\.com|x\.com)$/.test(ref.hostname))return 'social';
   return 'referral';
 }
 // Static hosts serve a short-lived gallery before the tool settings document.
 // Carry only a coarse channel across this one internal redirect.
 const tools=["ap-review","attendance-sheet","data-entry","email-reply","excel-basics","excel-sheet","excel-shortcuts","indian-english-typing-test","mis-variance","operator-desk","percentage-calculator","pivot-table","proofreading","resume-builder","sumif-vs-sumifs","typing-test","vlookup-practice","xlookup-vs-vlookup"],tool=query.getAll('tool').at(-1),key='j3:hop:'+root;
 let source=channel();
 if((path==='/embed-tools/'||path.startsWith('/settings/'))&&tools.includes(tool)){
   const next='/settings/'+tool+'.html';
   if(path!==next){
     try{sessionStorage.setItem(key,JSON.stringify({source,next,ts:Date.now()}))}catch{}
     return;
   }
   try{
     const hop=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);
     if(hop?.next===path&&Date.now()-hop.ts<15000&&source==='internal'&&
       ['direct','search','referral','internal','social','campaign'].includes(hop.source))source=hop.source;
   }catch{}
 }
 const seen=new Set();
 function emit(event){
   if(['view','use','finish'].includes(event)){if(seen.has(event))return;seen.add(event)}
   const body=JSON.stringify({event,path,source,id:crypto.randomUUID().replaceAll('-',''),test:!!navigator.webdriver||query.has('jobe3_qa')||query.get('utm_medium')==='test'});
   const send=()=>fetch(here.dataset.endpoint,{method:'POST',body,credentials:'omit',
     referrerPolicy:'no-referrer',redirect:'error',keepalive:true,headers:{'Content-Type':'application/json'}});
   send().then(r=>r.status>=500?send():r,send).catch(()=>{});
 }
 const prev=window.sendSiteEvent;
 window.sendSiteEvent=data=>{
   if(data?.event==='practice'){
     if(['use','finish'].includes(data.action))emit(data.action);
     else if(/^tc_.+_start$/.test(data.action))emit('use');
     else if(/^tc_.+_finish$/.test(data.action))emit('finish');
   }
   if(typeof prev==='function')return prev(data);
 };
 window.labTool=action=>{if(action==='start')emit('use');if(action==='finish'||action==='download')emit(action)};
 document.addEventListener('click',e=>{
   if(!e.isTrusted)return;
   const a=e.target.closest?.('a');if(!a)return;
   if(['support','whatsapp'].includes(a.dataset.jobeClick))emit('contact');
   else if(a.dataset.jobeClick==='apk'||(!document.body.dataset.practice&&
      (a.hasAttribute('download')||/\.(xlsx|zip|docx|csv|pdf)$/i.test(a.pathname))))emit('download');
 },true);
 emit('view');
})();