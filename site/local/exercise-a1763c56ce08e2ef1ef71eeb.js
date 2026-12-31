
((root)=>{
 const query=root.querySelector('input'),kind=root.querySelector('select'),topics=[...root.querySelectorAll('.topics button')],groups=[...root.querySelectorAll('section')];
 let active=0;
 const normal=s=>s.toLowerCase().replace(/[^a-z0-9 ]/g,'');
 const key='jobe3.practice.filters';
 try{
  const saved=JSON.parse(sessionStorage.getItem(key));
  if(saved && topics[saved.topic] && kind.options[saved.kind]){
   active=saved.topic;kind.selectedIndex=saved.kind;query.value=saved.search||'';
  }
 }catch{}
 function filter(){
  try{sessionStorage.setItem(key,JSON.stringify({topic:active,kind:kind.selectedIndex,search:query.value}))}catch{}
  let count=0;
  topics.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
  const words=normal(query.value.trim()).split(/ +/);
  groups.forEach((group,i)=>{
   let any=false;
   group.querySelectorAll('a').forEach(a=>{
    const match=normal(group.querySelector('h2').textContent+' '+[...a.children].map(el=>el.textContent).join(' ')+' '+a.pathname.replaceAll('-',' '));
    a.hidden=!!((active&&active!==i+1)||(kind.value&&kind.value!==a.querySelector('small').firstChild.textContent)||!words.every(w=>match.includes(w)));
    if(!a.hidden){count++;any=true}
   });
   group.hidden=!any;
  });
  root.querySelector('.tool-count').textContent=count?count+(count===1?' tool':' tools')+' available':'No matching tools. Clear filters or try another keyword.';
 }
 topics.forEach((b,i)=>b.onclick=()=>{active=i;filter()});
 query.oninput=kind.onchange=filter;
 root.querySelector('.clear').onclick=()=>{active=0;query.value=kind.value='';filter();query.focus()};
 root.querySelector('.tool-filters').hidden=false;filter();window.addEventListener('pageshow',filter);
})(document.currentScript.previousElementSibling);
