(()=>{
 const cfg=JSON.parse(document.getElementById('practice-data').textContent);
 const seen=new Set(),memory={};
 function emit(tool,action){
   const id=tool+action;
   if(seen.has(id))return;
   seen.add(id);
   window.sendSiteEvent?.({event:'practice',action,tool,automated:!!navigator.webdriver});
 }
 function read(key){
   try{
     const value=JSON.parse(localStorage.getItem('jobe3.practice.'+key)||'[]');
     if(Array.isArray(value)&&!memory[key])return value.filter(x=>typeof x==='string');
   }catch{}
   return memory[key]||[];
 }
 function write(key,value){
   try{localStorage.setItem('jobe3.practice.'+key,JSON.stringify(value))}
   catch{memory[key]=value}
 }
 const root=document.querySelector('.tools-home');
 if(!root){
   let last;
   function open(tool){
     if(!tool)return;
     write('recent',[tool,...read('recent').filter(x=>x!==tool)].slice(0,6));
     emit(tool,'open');
   }
   const landing=()=>{
     const target=location.hash && document.getElementById(location.hash.slice(1));
     const anchor=target && target.closest('[data-practice-anchor]')?.dataset.practiceAnchor;
     open(cfg.find(x=>x===location.pathname+(anchor?'#'+anchor:location.hash)));
   };
   landing();
   window.addEventListener('hashchange',landing);
   for(const tool of cfg){
     const el=document.getElementById(tool.split('#')[1]);
     if(!el)continue;
     const nodes=[el];
     if(/^H[1-6]$/.test(el.tagName)){
       let next=el.nextElementSibling;
       while(next&&!next.matches('h1,h2')){nodes.push(next);next=next.nextElementSibling}
     }
     function use(done=false){
       if(last!==tool)open(tool);
       last=tool;
       emit(tool,'use');
       if(done)emit(tool,'finish');
     }
     for(const node of nodes){
       node.addEventListener('input',e=>{
         if(!e.isTrusted||!e.target.matches('input,textarea,select'))return;
         use();
         if(node.matches('form,fieldset,.jl,.desk-fit,.xbid,.practice-panel,.bcom-lab,.jobe-resource') &&
            ![...node.querySelectorAll('button')].some(b=>/^(check (?!another)|score|find my|calculate|compare hours|download)/i.test(b.textContent.trim()))){
           queueMicrotask(()=>{
             if(!node.querySelector(':invalid')&&[...node.querySelectorAll('output,[role=status],[aria-live],.advice')].some(o=>o.innerText.trim()))use(true);
           });
         }
       });
       node.addEventListener('submit',e=>{if(e.isTrusted)use(!node.hasAttribute('data-manual-finish'))},true);
       node.addEventListener('practice-finish',()=>use(true));
       node.addEventListener('click',e=>{
         const btn=e.target.closest('button');
         if(!btn||!e.isTrusted||btn.closest('.round-card')||btn.type==='reset')return;
         const label=btn.textContent.trim();
         if(/^(clear|reset|restart|show|load|sample|try again)/i.test(label))return;
         if(btn.form&&btn.type==='submit'||tool.endsWith('#resume-builder'))return;
         use(/^(check|compare hours|find my|score|grade|calculate|generate|download|export|evaluate|review|submit)/i.test(label)
            && !(btn.form||node).querySelector(':invalid'));
       });
     }
   }
   document.addEventListener('click',e=>{
     if(last&&e.isTrusted&&e.target.closest('a[data-jobe-click="support"],a[data-jobe-click="whatsapp"]'))emit(last,'contact');
   },true);
   return;
 }
 const cards=new Map([...root.querySelectorAll('.tool-card')].map(a=>[a.getAttribute('href'),a]));
 const shelf=root.querySelector('.practice-shelf'),list=shelf.querySelector('.shortcuts'),note=shelf.querySelector('p');
 const tabs=[...shelf.querySelectorAll('[data-tab]')],clear=shelf.querySelector('.forget');
 let active='Popular';
 const valid=k=>[...new Set(read(k).filter(x=>cards.has(x)))];
 function star(key){
   const button=document.createElement('button');
   button.type='button';
   button.className='pin';
   button.dataset.pin=key;
   button.setAttribute('aria-label','Save '+cards.get(key).querySelector('strong').textContent);
   button.onclick=()=>{
     const saved=valid('saved'),adding=!saved.includes(key);
     write('saved',adding?[key,...saved]:saved.filter(x=>x!==key));
     if(adding)emit(key,'save');
     render();
     if(!button.isConnected)tabs.find(b=>b.dataset.tab===active).focus({preventScroll:true});
   };
   return button;
 }
 for(const [key,a] of cards){
   const unit=document.createElement('div');
   unit.className='tool-unit';
   a.replaceWith(unit);
   unit.append(a,star(key));
 }
 function render(){
   const saved=valid('saved'),recent=valid('recent');
   const picks=['#resume-builder','#english-speed','/vlookup-practice-online/'].map(s=>[...cards.keys()].find(x=>x.includes(s))).filter(Boolean);
   const hot=cfg.filter(x=>cards.has(x));
   const keys=active==='Saved'?saved:active==='Recent'?recent:hot.length?hot:picks;
   tabs.forEach(b=>{
     b.setAttribute('aria-pressed',String(active===b.dataset.tab));
     b.textContent=b.dataset.tab+(b===tabs[0]?'':' ('+(b===tabs[1]?recent:saved).length+')');
   });
   clear.hidden=active!=='Recent'||!recent.length;
   note.textContent=active==='Popular'?(hot.length?'Most used over the last 7 days':'Editor’s picks · Popular tools will appear as usage grows'):
     active==='Recent'?(recent.length?'Last 6 tools opened in this browser':'Open a tool to find it here again.'):
     saved.length?'Saved in this browser':'Tap the star on any tool to save it here.';
   if(Object.keys(memory).length)note.textContent+=' Storage unavailable. Changes last only on this page.';
   list.replaceChildren();
   keys.forEach((key,i)=>{
     const unit=document.createElement('div'),a=document.createElement('a'),num=document.createElement('b');
     unit.className='tool-unit';
     a.href=key;
     num.textContent=String(i+1).padStart(2,'0');
     a.append(num,cards.get(key).querySelector('strong').textContent);
     unit.append(a,star(key));list.append(unit);
   });
   for(const btn of root.querySelectorAll('.pin')){
     const on=saved.includes(btn.dataset.pin);
     btn.textContent=on?'★':'☆';
     btn.title=on?'Remove from saved':'Save tool';
     btn.setAttribute('aria-pressed',String(on));
   }
 }
 tabs.forEach(b=>b.onclick=()=>{active=b.dataset.tab;render()});
 clear.onclick=()=>{write('recent',[]);render();tabs[1].focus()};
 window.addEventListener('pageshow',render);
 window.addEventListener('storage',render);
 render();shelf.hidden=false;
})();