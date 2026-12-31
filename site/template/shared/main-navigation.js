(()=>{
 const nav=document.querySelector('.jn');
 if(!nav)return;
 const toggle=nav.querySelector('.jn-toggle'),panel=nav.querySelector('.jn-menu');
 const menus=[...panel.querySelectorAll('details')];
 const compact=matchMedia('(max-width:1100px)');
 function expand(on){
   nav.classList.toggle('expanded',on);
   toggle.setAttribute('aria-expanded',String(on));
   toggle.querySelector('span').textContent=on?'Close':'Menu';
   for(const m of menus)m.open=false;
   panel.scrollTop=0;
 }
 toggle.onclick=()=>expand(!nav.classList.contains('expanded'));
 toggle.hidden=false;
 nav.classList.add('ready');
 for(const m of menus)m.addEventListener('toggle',()=>{
   if(!m.open){
     if(compact.matches&&!panel.querySelector('details[open]'))panel.scrollTop=0;
     return;
   }
   for(const other of menus)if(m!==other)other.open=false;
   if(compact.matches)panel.scrollTop=m.offsetTop-8;
 });
 for(const a of panel.querySelectorAll('a')){
   const group=a.closest('[data-group]');
   if(a.classList.contains('jn-videos')&&location.pathname.startsWith('/jobe3-career-guides/watch/'))a.classList.add('jn-active');
   if(a.pathname===location.pathname&&!a.hash){
     a.setAttribute('aria-current','page');
     group.classList.add('jn-active');
   }
   a.addEventListener('click',()=>{
     expand(false);
     window.sendSiteEvent?.({event:'main_nav',group:group.dataset.group,dest:a.getAttribute('href'),automated:!!navigator.webdriver});
   });
 }
 document.addEventListener('click',e=>{
   if(!nav.contains(e.target)||e.target.closest('.jn-home,.jn-sources'))expand(false);
 });
 nav.addEventListener('focusout',e=>{
   if(e.relatedTarget&&!nav.contains(e.relatedTarget))expand(false);
 });
 nav.addEventListener('keydown',e=>{
   if(e.key!=='Escape')return;
   const current=menus.find(m=>m.open);
   if(current){current.open=false;current.querySelector('summary').focus()}
   else if(compact.matches){expand(false);toggle.focus()}
 });
 compact.addEventListener('change',()=>expand(false));
})();
