(()=>{
 const bar=document.querySelector('.hx-tabs'),buttons=[...bar.querySelectorAll('button')];
 function show(id){
   for(const b of buttons){
     const key=b.getAttribute('aria-controls');
     document.getElementById(key).hidden=key!==id;
     b.setAttribute('aria-pressed',String(key===id));
   }
 }
 function restore(){
   const id=location.hash.slice(1);
   if(['Performance','usdt-work'].includes(id)){
     show(id);bar.scrollIntoView();
   }
 }
 for(const b of buttons)b.onclick=()=>{
   const id=b.getAttribute('aria-controls');
   show(id);
   if(['#Performance','#usdt-work'].includes(location.hash))history.replaceState(history.state,'','#'+id);
 };
 bar.hidden=false;
 show('Performance');restore();
 window.addEventListener('hashchange',restore);
})();