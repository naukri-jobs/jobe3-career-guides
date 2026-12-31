
(()=>{
 const guide=document.getElementById('worked-guide');
 function openStep(){
  if(!/^#worked-(q\d+|setup)$/.test(location.hash))return;
  const step=document.getElementById(location.hash.slice(1));
  if(step){step.open=true;step.scrollIntoView({block:'start'})}
 }
 window.addEventListener('hashchange',openStep);
 if(location.hash.startsWith('#worked-'))openStep();
 document.addEventListener('click',async e=>{
  const link=e.target.closest('a[href^="#worked-"]');
  if(link){const step=document.getElementById(link.hash.slice(1));if(step)step.open=true}
  const b=e.target.closest('button.wg-copy');if(!b)return;
  const c=b.previousElementSibling;
  try{await navigator.clipboard.writeText(c.textContent);b.textContent='Copied'}
  catch{window.getSelection().selectAllChildren(c);b.textContent='Selected for copying'}
  setTimeout(()=>b.textContent='Copy formula',2000)
 })
})();
