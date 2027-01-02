(()=>{
 const base="/jobe3-career-guides/",api="https://s01.jobe3.com/api/v1/_events/tools?full=S01&op=",u=new URL(location.href);
 let path=u.pathname.slice(base.length),tool=u.searchParams.get('tool'),page=u.searchParams.get('page');
 if(path==='embed-tools/'&&["ap-review", "attendance-sheet", "data-entry", "email-reply", "excel-basics", "excel-sheet", "excel-shortcuts", "indian-english-typing-test", "mis-variance", "operator-desk", "percentage-calculator", "pivot-table", "proofreading", "resume-builder", "sumif-vs-sumifs", "typing-test", "vlookup-practice", "xlookup-vs-vlookup"].includes(tool))location.replace(base+'settings/'+tool+'.html'+u.search+u.hash);
 if(path==='blog.html'&&/^(?:[2-9]|1[0-3])$/.test(page))location.replace(base+'listing/'+page+'.html'+u.search+u.hash);
 const send=window.fetch.bind(window);
 window.fetch=function(url,init){
  if(typeof url==='string'&&init?.method?.toUpperCase()==='POST'){
   const target=new URL(url,location.href);
   if(target.origin===location.origin&&target.pathname.startsWith(base)){
    const op=target.pathname.slice(base.length);
    if(['stats-event','_events/typing-race','_events/tools','_events/click'].includes(op)){
     const headers=new Headers(init.headers);headers.set('Content-Type','application/json');
     return send(api+op,{...init,headers,credentials:'omit',mode:'cors',redirect:'error',referrerPolicy:'no-referrer'});
    }
   }
  }
  return send(url,init);
 };
 if(path==='score.html')document.addEventListener('DOMContentLoaded',async()=>{
  const id=u.searchParams.get('id'),main=document.querySelector('main');
  try{
   if(!/^[a-f0-9]{24}$/.test(id))throw Error();
   const resp=await send(api+'result&id='+id,{credentials:'omit',referrerPolicy:'no-referrer'});
   if(!resp.ok)throw Error();
   const data=await resp.json();
   main.dataset.practice=data.tool;main.dataset.result=id;
   document.title=document.querySelector('h1').textContent=data.title;
   document.querySelector('strong').textContent=data.score;
   document.querySelector('#challenge').href=base+'embed/'+data.tool+'/?'+data.params+'&beat='+parseFloat(data.score);
   document.querySelector('a[download]').href=api+'card&id='+id;
   document.querySelector('p').textContent=(data.seconds?data.seconds+' seconds · ':'')+'Self-reported practice score · Expires '+new Date(data.expires*1000).toUTCString();
   const js=document.createElement('script');js.src=base+'template/shared/tool-events.js?full=1';document.body.append(js);
   main.hidden=false;
  }catch{main.textContent='This result is unavailable, expired or deleted.';main.hidden=false}
 });
})();
