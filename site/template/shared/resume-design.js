(()=>{
 const root=document.getElementById('resume-builder'),q=s=>root.querySelector(s),fields=[...root.querySelectorAll('input:not([type=radio]),textarea')];
 const gallery=q('.cv-pages'),pdf=q('.cv-save'),info=q('.cv-info');
 const W=595,H=842;
 const partTime = root.hasAttribute('data-part-cv');
 const graphemes = partTime && typeof Intl.Segmenter === 'function'
   ? new Intl.Segmenter('hi',{granularity:'grapheme'}) : null;
 let lib,sequence=0,latest;
 function init(){
  if(!lib)lib=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');tag.src='/jobe3-career-guides/template/shared/pdf-lib.min.js';
   tag.onload=()=>resolve(window.PDFLib);tag.onerror=reject;document.head.append(tag);
  });
  return lib;
 }
 async function prepare(data,design){const theme=design%3;
  const {PDFDocument,StandardFonts,rgb}=await init(),doc=await PDFDocument.create();
  const fonts=await Promise.all([StandardFonts.Helvetica,StandardFonts.HelveticaBold,StandardFonts.TimesRomanBold].map(n=>doc.embedFont(n)));
  const [name,contact,city,role,edu,time,skills,work]=data;
  const accent=['#0a635d','#833924','#264874','#34475b','#943754','#186534','#984119','#262945','#652662','#345532','#94421d','#165c73'][design],ink='#192e3c',muted='#445562',white='#ffffff';
  const sheets=[],fallback=[];
  const color=h=>rgb(...h.slice(1).match(/../g).map(c=>parseInt(c,16)/255));
  let ctx,page,pageIndex=-1;
  function rect(x,y,w,h,c){
   ctx.fillStyle=c;ctx.fillRect(x,y,w,h);
   page.drawRectangle({x,y:H-y-h,width:w,height:h,color:color(c)});
  }
  function font(size,b){return (b?'bold ':'')+size+'px '+(b===2?'Times New Roman':'Arial')}
  const advances=fonts.map(()=>new Map());
  function width(s,size,b){
   if(!partTime){
    try{return fonts[b].widthOfTextAtSize(s,size)}catch{ctx.font=font(size,b);return ctx.measureText(s).width}
   }
   // PDF-lib measures kerned pairs, but writes an unkerned Tj string. Reserve the
   // larger of the actual PDF advances and the browser's preview width.
   ctx.font=font(size,b);
   const canvasWidth=ctx.measureText(s).width, cache=advances[b];
   let units=0;
   for(const ch of s){
    if(!cache.has(ch)){
     try{cache.set(ch,fonts[b].widthOfTextAtSize(ch,1))}
     catch{cache.set(ch,null)}
    }
    const advance=cache.get(ch);
    if(advance===null)return canvasWidth; // The whole line becomes a canvas image.
    units+=advance;
   }
   return Math.max(canvasWidth,units*size);
  }
  function draw(s,x,y,size,b,c){
   ctx.font=font(size,b);ctx.fillStyle=c;ctx.fillText(s,x,y);
   try{page.drawText(s,{x,y:H-y,size,font:fonts[b],color:color(c)})}
   catch{
    const cn=document.createElement('canvas'),w=Math.ceil(width(s,size,b))+4,h=size*1.6;
    cn.width=w*3;cn.height=Math.ceil(h*3);const t=cn.getContext('2d');t.scale(3,3);t.font=font(size,b);
    if(partTime)t.fontKerning='none';
    t.fillStyle=c;t.fillText(s,2,size*1.15);
    const target=page;
    fallback.push(doc.embedPng(cn.toDataURL()).then(image=>target.drawImage(image,{x:x-2,y:H-y+size*1.15-h,width:w,height:h})));
   }
  }
  function wrap(text,max,size,b=0){
   const result=[];
   for(const paragraph of text.split(/\r?\n/)){
    if(partTime && !paragraph.trim() && result.at(-1)==='')continue;
    let line='';
    for(const word of paragraph.trim().split(/\s+/)){
     const next=line?line+' '+word:word;
     if(width(next,size,b)<=max){line=next;continue}
     if(line)result.push(line);line='';
     if(partTime && width(word,size,b)<=max){line=word;continue}
     // Keep Indic conjuncts, vowel signs and joined emoji on the same line.
     const parts=graphemes ? Array.from(graphemes.segment(word),p=>p.segment) : word;
     for(const ch of parts){if(line && width(line+ch,size,b)>max){result.push(line);line=''}line+=ch}
    }
    result.push(line);
   }
   return result;
  }
  function sheet(){
   pageIndex++;
   if(sheets[pageIndex]){
    page=doc.getPage(pageIndex);ctx=sheets[pageIndex].getContext('2d');return;
   }
   page=doc.addPage([W,H]);const canvas=document.createElement('canvas');
   canvas.width=W*2;canvas.height=H*2;canvas.setAttribute('aria-label','CV page '+(sheets.length+1));
   ctx=canvas.getContext('2d');ctx.scale(2,2);sheets.push(canvas);rect(0,0,W,H,white);
   if(partTime)ctx.fontKerning='none';
   if(!theme)rect(0,0,10,H,accent);
   if(theme===1){rect(48,34,499,1,accent);rect(48,38,499,.5,accent)}
   if(theme===2)rect(0,0,189,H,'#eaf1f9');
   rect(46,796,503,.7,'#bdcbd2');draw(String(sheets.length).padStart(2,'0'),533,816,9,1,accent);
  }
  sheet();
  let y=theme===1?84:66;
  function head(s,size,b,c){
   if(!s)return;
   for(const line of wrap(s,495,size,b)){
    draw(line,theme===1?(W-width(line,size,b))/2:50,y,size,b,c);y+=size*1.23;
   }
  }
  if(theme===2)rect(0,0,W,66+wrap(name||'Your name',495,28,1).length*34.44+wrap(role||'Target role',495,14,1).length*17.22,accent);
  head(name||'Your name',28,theme===1?2:1,theme===2?white:ink);
  head(role||'Target role',14,1,theme===2?white:accent);
  
  if(theme!==2)head([city,contact].filter(Boolean).join('   /   '),11,0,muted);
  function section(label,text,x,w){
   if(!text)return;
   if(y>723){sheet();y=72}
   if(design>=9){rect(x,y-1,w,23,accent);draw(label,x+6,y+14,10,1,white);y+=design===9?35:43}
   else if(design>=6){rect(x,y,3,19,accent);draw(label,x+10,y+13,11,1,ink);y+=37}
   else{rect(x,y-1,w,.8,accent);draw(label,x,y+18,10,1,accent);y+=41}
   for(const line of wrap(text,w,12)){
    if(y>780){if(partTime && !line)continue;sheet();y=70}
    draw(line,x,y,12,0,ink);y+=18;
   }
   y+=20;
  }
  if(theme===2){
   y=Math.max(190,y+18);
   const top=y;
   section('CONTACT',[city,contact].filter(Boolean).join('\n'),22,145);
   section('AVAILABILITY',time,22,145);
   pageIndex=-1;sheet();y=top;
   section('EXPERIENCE & PROJECTS',work,210,345);
   section('SKILLS',skills,210,345);
   section('EDUCATION',edu,210,345);
  }else{
   y+=18;
   const items=[['EDUCATION',edu],['PROJECTS & EXPERIENCE',work],['SKILLS',skills],['AVAILABILITY',time]];
   if(design>=9)items.reverse();else if(design>=3)items.unshift(items.splice(design>=6?3:2,1)[0]);else if(!theme)items.unshift(items.splice(1,1)[0]);
   for(const item of items)section(...item,50,495);
  }
  await Promise.all(fallback);
  return {doc,sheets,unicode:fallback.length>0};
 }
 if(partTime){
   root.renderCV=prepare;
   return;
 }
 async function render(){
  const seq=++sequence,data=fields.map(el=>el.value.trim());
  latest=null;pdf.disabled=true;gallery.replaceChildren();
  if(!data.some(Boolean)){info.textContent='Enter your details to preview your own CV.';return}
  info.textContent='Preparing preview…';
  try{
   const result=await prepare(data,selection());if(seq!==sequence)return;
   latest=result;gallery.replaceChildren(...result.sheets);
   pdf.disabled=q('button.cv-action').disabled;
   info.textContent=result.sheets.length+' A4 page(s)'+(result.unicode?' · Some lines use images for non-standard characters.':'')+(pdf.disabled?' · Add your name, contact, role and a qualification, skill or project.':'');
  }catch{if(seq===sequence)info.textContent='Preview unavailable. Try reloading or use the text download.'}
 }
 let timer;
 root.addEventListener('input',e=>{if(e.target.type==='radio')return;sequence++;latest=null;pdf.disabled=true;clearTimeout(timer);timer=setTimeout(render,140)});
 const radios=[...root.querySelectorAll('[name="cv-theme"]')],cards=[...root.querySelectorAll('.cv-paper')],zoom=q('.cv-zoom'),dialog=q('dialog');
 const labels=['Harbour · Experience first','Editorial · Education first','Indigo · Two columns','Slate · Skills','Rose · Skills','Forest · Two columns','Copper · Availability','Ink · Availability','Plum · Two columns','Ledger · Compact','Studio · Centred','Ocean · Two columns'];
 const selection=()=>radios.findIndex(r=>r.checked);
 const samples=[];
 function sync(){
  const i=selection();
  q('.cv-pick-info span').textContent=labels[i];zoom.disabled=!samples[i];
 }
 const example=['Ananya Rao','ananya@example.com  |  +91 00000 00000','Pune, India','Junior Accounts Assistant','Bachelor of Commerce  |  2023 – 2026\nExample College, Pune\nCoursework in financial accounting, business reporting and statistics.','Monday to Friday, 4 pm to 8 pm IST\nAvailable for remote and hybrid work.','Excel   /   Tally   /   Bank reconciliation   /   Invoice review\nLanguages: English, Hindi and Marathi','Accounts desk   /   College finance society\nReviewed a sample register of 48 supplier invoices, flagged repeat bills and documented unresolved balances for the weekly review.\n\nReporting project   /   Monthly sales summary\nBuilt a PivotTable for three branches. Reconciled paid orders, separated late receipts and explained the change in sales to a team of four.\n\nVolunteer treasurer   /   Student festival\nTracked purchase requests and matched receipts against an event budget. Prepared a handover workbook with supporting records.'];
 async function thumbnails(){
  try{
   await Promise.all(cards.map(async(slot,i)=>{
    const sample=(await prepare(example,i)).sheets[0];samples[i]=sample;
    const thumb=document.createElement('canvas');thumb.width=476;thumb.height=674;
    thumb.getContext('2d').drawImage(sample,0,0,476,674);slot.replaceChildren(thumb);sync();
   }));
  }catch{zoom.textContent='Sample unavailable';}
 }
 zoom.onclick=()=>{
  const i=selection();if(!samples[i])return;
  q('.cv-example').replaceChildren(samples[i]);q('.cv-dialog-head strong').textContent=labels[i]+' · Sample';
  if(window.lab){
   Object.assign(dialog.style,{position:'static',margin:'10px auto',maxHeight:'650px',width:'100%'});
   dialog.show();dialog.scrollIntoView({block:'nearest'});
  }else dialog.showModal();
  dialog.scrollTop=0;
 };
 q('dialog button').onclick=()=>{dialog.close();zoom.focus({preventScroll:true})};
 radios.forEach(r=>r.onchange=()=>{clearTimeout(timer);sync();render()});
 sync();
 if(!document.body.classList.contains('embed') && 'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){observer.disconnect();thumbnails()}},{rootMargin:'500px'});
  observer.observe(root);
 }else thumbnails();
 root.querySelectorAll('button.cv-action')[2].addEventListener('click',render);
 pdf.onclick=async()=>{
  if(!latest)return;
  const current=latest;pdf.disabled=true;
  try{
   const bytes=await current.doc.save();if(current!==latest)return;
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));a.download='resume.pdf';a.click();document.getElementById('resume-builder').dispatchEvent(new CustomEvent('practice-finish',{bubbles:true,detail:{format:'pdf'}}));setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  }catch{info.textContent='PDF could not be saved. Try the text version.'}
  finally{if(current===latest)pdf.disabled=false}
 };
 render();
})();
