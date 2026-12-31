(()=>{
const el=document.getElementById('skill-progress'),list=el.querySelector('div'),range=el.querySelector('select');
const skills=[
 ['excel-sheet','Excel','Try a five-question round','?count=5'],
 ['typing-test','Typing','Try a one-minute test','?time=60'],
 ['data-entry','Data entry','Check an invoice batch','?entry=Invoices'],
 ['email-reply','Customer support','Practise a service reply',''],
 ['resume-builder','CV completeness','Review your eight fields','']
];
function render(){
 let records=[];list.replaceChildren();
 try{records=JSON.parse(localStorage.getItem('practice.records.1')||'[]');if(!Array.isArray(records))throw Error()}catch{list.textContent='Browser history unavailable.';return}
 const today=Math.floor((Date.now()+19800000)/86400000);
 for(const [key,name,label,suffix] of skills){
  const rows=records.filter(r=>r?.completed&&r.widget===key&&Number.isFinite(r.score)&&r.day<=today&&r.day>today-Number(range.value));
  const card=document.createElement('div'),title=document.createElement('strong'),meta=document.createElement('p'),go=document.createElement('a');
  title.textContent=name;meta.textContent='No results in this period';go.textContent=label;go.href='/jobe3-career-guides/embed/'+key+'/'+suffix;
  card.append(title,meta);
  if(rows.length){
   const first=rows[0],series=rows.filter(r=>r.activity===first.activity&&(key!=='email-reply'||r.detail.startsWith('Chat')===first.detail.startsWith('Chat')));
   const points=series.map(r=>r.score),delta=points[0]-points.at(-1);
   meta.textContent=points[0]+'% latest · '+Math.max(...points)+'% best'+(series.length>1?' · '+(delta>0?'+':'')+Number(delta.toFixed(1))+' pp':'');
   const chart=document.createElement('div');chart.style.cssText='display:flex;align-items:end;height:42px;gap:3px;margin:10px 0';
   for(const r of series.slice(0,30).reverse()){
    const bar=document.createElement('span');bar.style.cssText='flex:1;max-width:24px;background:#ad5020;border-radius:4px;height:'+Math.max(3,r.score)+'%';bar.title=new Date(r.day*86400000).toISOString().slice(0,10)+' · '+r.score+'%';chart.append(bar)
   }
   const info=document.createElement('small');info.textContent=first.detail+' · '+series.length+(series.length===1?' attempt':' attempts');card.append(chart,info);
   const again=document.createElement('a');again.href='/jobe3-career-guides/embed/'+key+'/';try{const url=new URL(first.activity);if(url.origin===location.origin&&url.pathname===again.pathname)again.href=url.href}catch{}
   again.textContent=first.score>=first.mark?'Challenge your best':'Repeat this session';card.append(again)
  }
  card.append(go);list.append(card)
 }
}
range.onchange=render;window.addEventListener('pageshow',render);window.addEventListener('storage',render);render()
})();