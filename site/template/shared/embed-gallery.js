(()=>{
 const root=document.getElementById('widget-library'),input=root.querySelector('input[type=search]');
 const buttons=[...root.querySelectorAll('.wl-filter [aria-pressed]')],cards=[...root.querySelectorAll('article')];
 const top=root.querySelector('.wl-featured'),rest=root.querySelector('.wl-rest'),head=root.querySelector('.wl-heading'),featured=[...top.children];
 let active=0;
 function filter(){
  let n=0;
  const terms=input.value.trim().toLowerCase().split(/\s+/);
  const filtered=!!active||!!input.value.trim();
  if(filtered!==head.hidden){
   const rail=root.querySelector('.wl-filter'),y=rail.getBoundingClientRect().top;
   if(filtered)rest.prepend(...featured);else top.append(...featured);
   top.hidden=head.hidden=filtered;
   if(y<innerHeight)window.scrollBy({top:rail.getBoundingClientRect().top-y,behavior:'instant'});
  }
  for(const card of cards){
   card.hidden=!!(active&&card.dataset.cat!==buttons[active].textContent)||!terms.every(t=>([...card.querySelectorAll('h3,small,.wl-copy>p,.wl-alt')].map(e=>e.textContent).join(' ')+' '+card.dataset.keywords+' '+card.dataset.tool.replaceAll('-',' ')).toLowerCase().includes(t));
   if(!card.hidden)n++
  }
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
  root.querySelector('[role=status]').textContent=n+(n===1?' tool':' tools')+(filtered?'':' including 3 featured above');
  root.querySelector('#wl-empty').hidden=n>0
 }
 buttons.forEach((b,i)=>b.onclick=()=>{active=i;filter()});
 input.oninput=filter;
 root.querySelector('#wl-empty button').onclick=()=>{active=0;input.value='';filter();input.focus()};
 filter()
})();