
(()=>{
 const panel=document.getElementById('excel-video'),frame=panel.querySelector('iframe');
 const params=new URLSearchParams(location.search);
 if(params.get('utm_source')==='youtube'||/^https?:\/\/([\w-]+\.)*(youtube\.com|youtu\.be)\//i.test(document.referrer)){
  const lab=document.getElementById('excel-lab');
  const count=action=>window.sendSiteEvent?.({event:'practice',tool:location.pathname+'#excel-lab',action,automated:!!navigator.webdriver});
  document.addEventListener('DOMContentLoaded',()=>count('yt_visit'),{once:true});
  lab.addEventListener('practice-finish',()=>count('yt_finish'),{once:true});
 }
 panel.querySelectorAll('[data-sec]').forEach(link=>link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  panel.querySelector('[aria-current]')?.removeAttribute('aria-current');
  link.setAttribute('aria-current','true');
  frame.src='https://www.youtube-nocookie.com/embed/r2XoUE5OCao?autoplay=1&start='+link.dataset.sec;
  frame.scrollIntoView({block:'center'});
 });
})();
