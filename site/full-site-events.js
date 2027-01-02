(()=>{
 const framePreview=(()=>{try{return parent!==window&&parent.location.origin===location.origin&&(parent.location.pathname==='/jobe3-career-guides/embed-tools/'||parent.location.pathname.startsWith('/jobe3-career-guides/settings/'))}catch{return false}})();
 if(framePreview||/googlebot|google-inspectiontool|googleother|adsbot-google|bingbot|duckduckbot|applebot|telegrambot|facebookexternalhit/i.test(navigator.userAgent))return;
 const endpoint='/jobe3-career-guides/stats-event';
 let visitor=crypto.randomUUID();
 try{visitor=localStorage.fullSiteVisitor||visitor;localStorage.fullSiteVisitor=visitor}catch{}
 const url=new URL(location.href);
 let path=url.pathname;
 const tool=url.searchParams.get('tool'),page=url.searchParams.get('page');
 if(path.endsWith('/jobe3-career-guides/embed-tools/')&&/^[a-z0-9-]{1,60}$/.test(tool||''))path+='?tool='+tool;
 if(path.endsWith('/jobe3-career-guides/blog.html')&&/^[1-9][0-9]{0,3}$/.test(page||''))path+='?page='+page;
 function send(event){
   fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
     body:JSON.stringify({event,visitor,path})}).catch(()=>{});
 }
 send('view');
 document.addEventListener('click',e=>{
    const a=e.target.closest('a,button');
    if(!a)return;
    const channel=a.dataset.jobeClick;
    if(channel==='support'||channel==='whatsapp'){send('contact');return}
    if(channel==='apk'){send('download');return}
    const href=a.href||'';
    send(/wa\.me|t\.me|whatsapp\.com/.test(href)?'contact':a.hasAttribute('download')||/\.(apk|xlsx|pdf|csv|docx|zip)\b/i.test(href)?'download':'action');
 },true)
})();
