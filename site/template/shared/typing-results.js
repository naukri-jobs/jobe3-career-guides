// Scores refer to the final copy. Corrections replace the old character's minute.
window.jobeTypingResults=function(stats,stamps,edits,retry){
 'use strict';
 const host=document.getElementById('et-analysis');
 const add=(base,tag,text,cls)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   el.textContent=text;base.append(el);return el;
 };
 const fmt=n=>n.toFixed(1), pct=n=>fmt(n)+'%';
 const goal=stats.goal;
 const label=stats.label+'  /  '+stats.id+'  /  '+stats.title;
 const five=stats.label==="5-minute test";
 const series=Array.from({length:five?5:10},()=>({n:0,missing:0,errors:[]}));
 function totals(rows){
   const n=rows.reduce((s,r)=>s+r.n,0);
   const missing=rows.reduce((s,r)=>s+r.missing,0);
   const count=rows.reduce((s,r)=>s+r.errors.length,0);
   const size=n+missing;
   return {speed:n/(5*rows.length),accuracy:size?pct(100*(1-count/size)):'—',count};
 }
 let summary='',splitText='',points=[];
 add(host,'strong',fmt(stats.speed)+' WPM · '+pct(stats.accuracy)+' accuracy','et-total');
 const targetChars=goal?Math.ceil(goal*stats.seconds/12):0;
 if(stats.format==='Railway'||stats.format==='SSC CGL DEST'){summary=stats.format+' · pace drill';add(host,'b',summary,'et-goal-result')}else if(goal){
   const gap=targetChars-stats.count;
   summary=Number(goal.toFixed(2))+' WPM target '+(gap<=0?'met': 'missed');
   const unit=Math.abs(gap)===1?'character':'characters';
   const detail=!stats.timed?'Target time for the original text · '+fmt(12*stats.length/goal)+' s':
     gap>0?gap+' more '+unit+' needed':gap<0?(-gap)+' '+unit+' above target':'Exactly on pace';
   add(host,'b',summary+' · '+detail,'et-goal-result');
 }else if(stats.label==='5-minute test'){
   add(host,'b',stats.count>=750?'30 WPM reached. Try sustaining this pace for ten minutes.':(750-stats.count)+' more characters would bring you to 30 WPM.','et-goal-result');
 }
 function chart(canvas,compact=false){
   canvas.width=1100;canvas.height=compact?510:310;
   const ctx=canvas.getContext('2d');
   const max=Math.ceil(Math.max(...points,goal,10)/10)*10;
   const x=i=>55+i*990/(points.length-1), y=v=>compact?393-284*v/max:245-181*v/max;
   ctx.fillStyle='#ffffff';ctx.fillRect(0,0,1100,canvas.height);
   ctx.font=compact?'600 46px Arial':'600 25px Arial';ctx.textAlign='center';
   ctx.strokeStyle='#e0e8e5';ctx.lineWidth=2;
   for(const v of [0,max/2,max]){
     ctx.beginPath();ctx.moveTo(32,y(v));ctx.lineTo(1068,y(v));ctx.stroke();
   }
   ctx.setLineDash([12,8]);ctx.strokeStyle='#bb5d26';ctx.lineWidth=4;
   ctx.beginPath();ctx.moveTo(20,y(goal));ctx.lineTo(1080,y(goal));ctx.stroke();
   ctx.setLineDash([]);ctx.beginPath();
   points.forEach((v,i)=>ctx.lineTo(x(i),y(v)));
   ctx.strokeStyle='#11624e';ctx.lineWidth=6;ctx.stroke();
   points.forEach((v,i)=>{
     ctx.fillStyle='#155747';ctx.beginPath();ctx.arc(x(i),y(v),8,0,2*Math.PI);ctx.fill();
     ctx.fillStyle='#fff';ctx.strokeStyle='#fff';ctx.lineWidth=compact?10:6;
     const top=y(v)-(compact?31:19);
     ctx.strokeText(String(v),x(i),top,100);
     ctx.fillStyle='#153932';ctx.fillText(String(v),x(i),top,100);
     ctx.fillStyle='#645347';ctx.fillText(String(i+1),x(i),compact?478:289);
   });
 }
 if(stamps){
   for(const m of stamps)series[m].n++;
   for(const e of edits){
     const row=series[stamps[e.pos]??stamps[stamps.length-1]];
     row.errors.push(e);
     if(!e.actual)row.missing++;
   }
   const first=totals(series.slice(0,five?2:5)),last=totals(series.slice(five?3:5));
   const delta=last.speed-first.speed;
   const halves=add(host,'div','','et-halves');
   for(const [title,r] of [[five?'Minutes 1–2':'Minutes 1–5',first],[five?'Minutes 4–5':'Minutes 6–10',last]]){
     const box=add(halves,'div',title);
     add(box,'b',fmt(r.speed)+' WPM');
     add(box,'small',r.accuracy+' accuracy');
   }
   splitText=(five?'First two minutes ':'First half ')+fmt(first.speed)+(five?' WPM   /   Last two minutes ':' WPM   /   Second half ')+fmt(last.speed)+' WPM';
   if(five){
     add(host,'p','Closing pace compared with the first two minutes: '+(delta>0?'+':'')+fmt(delta)+' WPM. Minute 3 appears in the chart.');
     add(host,'p',stats.accuracy<95?'Retry the highlighted sentences slowly before raising your speed.':stats.speed<goal?'Keep this accuracy and practise a steady pace.':'Both practice targets reached. Try the ten-minute test.');
   }else add(host,'p',delta===0?'You kept the same speed in both halves.':'Your second half was '+fmt(Math.abs(delta))+' WPM '+(delta>0?'faster.':'slower.'));
   add(host,'b','Speed by minute · WPM');
   points=series.map(x=>x.n/5);
   const graph=add(host,'canvas','','et-plot');
   graph.setAttribute('role','img');graph.setAttribute('aria-label','WPM by minute, in order. '+points.join(', '));
   let compact=host.clientWidth<480;
   chart(graph,compact);
   if(window.ResizeObserver){
     const watcher=new ResizeObserver(()=>{
       if(!graph.isConnected){watcher.disconnect();return}
       const narrow=host.clientWidth<480;
       if(compact!==narrow){compact=narrow;chart(graph,compact)}
     });
     watcher.observe(graph);
   }
   add(host,'small','Minutes 1–'+series.length+' · Dashed line = '+goal+' WPM goal. An idle minute shows 0 WPM.');
   const worst=series.reduce((a,r)=>a.errors.length>=r.errors.length?a:r);
   if(worst.errors.length){
     const no=series.indexOf(worst)+1;
     add(host,'p','Most edits needed in minute '+no+' ('+worst.errors.length+').');
     const action=add(host,'button','Retry sentences from minute '+no,'et-weak');
     action.type='button';action.onclick=()=>retry(worst.errors);
   }
   const d=add(host,'details','');
   add(d,'summary','Minute-by-minute accuracy and errors');
   const table=add(d,'table','');
   const line=add(table,'tr','');
   for(const col of ['Min','WPM','Accuracy','Errors'])add(line,'th',col);
   series.forEach((r,i)=>{
     const row=add(table,'tr',''),a=totals([r]);
     for(const v of [i+1,fmt(a.speed),a.accuracy,a.count])add(row,'td',v);
   });
   add(d,'small','Based on the characters left after edits. A missing character counts with the next typed character. A dash means no text.');
 }else{
   const missing=edits.filter(e=>!e.actual).length,extra=edits.filter(e=>!e.expected).length;
   add(host,'p','Missing '+missing+' · Extra '+extra+' · Replaced '+(edits.length-extra-missing));
   if(goal)add(host,'small',stats.count===stats.length?'Your time includes any corrections.':'Speed uses the typed length. A missing character still affects accuracy.');
 }
 const card=document.getElementById('et-card');
 card.hidden=window.lab?.config.card==='Off';
 if(card.hidden){card.onclick=null;return}
 card.onclick=()=>{
   const c=document.createElement('canvas');c.width=1200;c.height=stamps?910:565;
   const ctx=c.getContext('2d');
   const line=(s,y,size=32,colour='#173933')=>{
     ctx.fillStyle=colour;ctx.font='600 '+size+'px Arial';ctx.fillText(s,54,y,1080);
   };
   ctx.fillStyle='#fff8ee';ctx.fillRect(0,0,c.width,c.height);
   ctx.fillStyle='#153d36';ctx.fillRect(0,0,1200,104);
   line('JOBE3     /     ENGLISH TYPING PRACTICE',66,32,'#ffffff');
   line(label,176,37);
   line(fmt(stats.speed)+' WPM      '+pct(stats.accuracy)+' accuracy',265,57,'#125346');
   line(stats.count+' characters     /     '+fmt(stats.seconds)+' seconds     /     '+stats.errors+' errors',330,31);
   if(summary)line(summary,389,31,'#9e390e');
   if(stamps){
     line(splitText,451,31);
     const graph=document.createElement('canvas');chart(graph);
     ctx.drawImage(graph,50,484);
     line('WPM by minute     /     Dashed line = '+goal+' WPM',831,24);
   }
   line('Personal practice score     /     '+new Date().toLocaleDateString('en-IN')+'     /     jobe3.com',c.height-30,24,'#665248');
   const a=document.createElement('a');a.download='Jobe3-'+stats.label.replaceAll(' ','-')+'-'+stats.id+'.png';
   a.href=c.toDataURL('image/png');a.click();
 };
};
