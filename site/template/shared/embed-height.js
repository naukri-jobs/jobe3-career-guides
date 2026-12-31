(()=>{
 const ref=document.querySelector('#key-index'),worked=document.querySelector('#worked-guide');
 if(ref&&worked){
  for(const panel of [ref,worked]){
   const drawer=document.createElement('details'),summary=document.createElement('summary');
   summary.textContent=panel.querySelector('h3').textContent;
   panel.querySelector('h3').hidden=true;
   panel.before(drawer);drawer.append(summary,panel);
   document.querySelector('a[href="#'+panel.id+'"]').onclick=()=>drawer.open=true
  }
  function reveal(){
   const target=document.getElementById(location.hash.slice(1));
   if(target&&worked.contains(target)){worked.parentElement.open=true;target.scrollIntoView()}
  }
  addEventListener('hashchange',reveal);reveal()
 }
 if(parent===window)return;
 let origin,last=0,queued=false;
 function notify(){
  queued=false;
  const height=Math.ceil(document.body.getBoundingClientRect().height);
  if(origin&&height!==last&&height>0){
   last=height;
   parent.postMessage({type:'jobe3:height:1',height},origin)
  }
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(notify)}}
 addEventListener('message',e=>{
  if(e.source!==parent||e.data!=='jobe3:measure:1'||!/^https?:\/\//.test(e.origin))return;
  origin=e.origin;last=0;notify()
 });
 const footer=document.querySelector('footer');
 if(footer)new MutationObserver(notify).observe(footer,{attributes:true,attributeFilter:['hidden']});
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(document.body);
 addEventListener('resize',schedule)
})();