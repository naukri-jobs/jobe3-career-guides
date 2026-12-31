(()=>{
'use strict';
const $=id=>document.getElementById(id),mode=$('skills').dataset.tool;
if(mode==='percent'){
 const cases=[
 ['Percentage of a total','Marks','Total',432,500,'=B2/C2',(a,b)=>b?a/b*100:null,'Divide the part by the total. Format D2 as Percentage.',true],
 ['Percentage change','Original','New',800,920,'=(C2-B2)/B2',(a,b)=>a?(b-a)/a*100:null,'Subtract the original, then divide by the original. A decline is negative.',true],
 ['Amount at a rate','Amount','Rate (%)',2400,15,'=B2*C2',(a,b)=>a*b/100,'Multiply by the rate. Use Currency or Number for D2.'],
 ['Price after discount','Price','Discount (%)',1250,12,'=B2*(1-C2)',(a,b)=>a*(1-b/100),'The remaining share is one minus the discount.'],
 ['Increase by a percentage','Base','Increase (%)',15000,8,'=B2*(1+C2)',(a,b)=>a*(1+b/100),'Add the increase to the original 100%.'],
 ['Reverse a discount','Paid','Discount (%)',1100,12,'=B2/(1-C2)',(a,b)=>b===100?null:a/(1-b/100),'Divide by the fraction you paid. A 100% discount hides the original price.']];
 const sel=$('operation');
 cases.forEach(c=>sel.add(new Option(c[0])));
 function calc(){
 const i=sel.selectedIndex,c=cases[i],a=$('a').valueAsNumber,b=$('b').valueAsNumber;
 const valid=Number.isFinite(a)&&Number.isFinite(b)&&(![3,5].includes(i)||b>=0&&b<=100);
 const r=valid?c[6](a,b):null;
 $('formula').textContent='D2   '+c[5];
 $('answer').textContent=!valid?'Check both values':!Number.isFinite(r)?'Undefined':r.toLocaleString('en-IN',{maximumFractionDigits:2})+(c[8]?'%':'');
 $('hint').textContent=(!valid?(!Number.isFinite(a)||!Number.isFinite(b)?'Enter both numbers. ':'Discounts must be between 0 and 100. '):r===null?'Division by zero. ':'')+c[7]+(i>1&&valid?' Enter '+b+'% in Excel cell C2.':'');
 }
 sel.onchange=()=>{const c=cases[sel.selectedIndex];$('left').textContent='B2 · '+c[1];$('right').textContent='C2 · '+c[2];$('a').value=c[3];$('b').value=c[4];calc()};
 $('a').oninput=$('b').oninput=calc;sel.onchange();
 let correct=new Set();
 const tally=()=>$('score').textContent=correct.size+' / 6 correct';
 cases.forEach((c,i)=>{
 const [a,b]=[[378,450],[960,840],[3500,18],[750,20],[480,12.5],[720,10]][i],ans=c[6](a,b);
 const div=document.createElement('div');
 div.innerHTML='<label for="task'+i+'">'+(i+1)+'. '+c[0]+' · '+c[1]+' '+a+', '+c[2]+' '+b+(i>1?'%':'')+'</label><input type="number" step="any" inputmode="decimal" id="task'+i+'"><button>Check</button> <span role="status"></span><details><summary>Answer and formula</summary><p>'+c[5]+' → '+Number(ans.toFixed(2))+(c[8]?'%':'')+'. '+c[7]+'</p></details>';
 const field=div.querySelector('input'),out=div.querySelector('span');
 field.oninput=()=>{field.removeAttribute('aria-invalid');correct.delete(i);out.textContent='';tally()};
 div.querySelector('button').onclick=()=>{const ok=Math.abs(field.valueAsNumber-ans)<.005;field.setAttribute('aria-invalid',String(!ok));if(ok)correct.add(i);else correct.delete(i);out.textContent=ok?'Correct':'Try again';tally();if([...$('tasks').querySelectorAll('input')].every(e=>e.hasAttribute('aria-invalid')))window.lab?.score(correct.size,6,'Percentage quiz')};
 $('tasks').append(div)
 });tally();
const examples=[
 ['Subtract in Excel','B2 contains 850 and C2 contains 630. Find the difference using the minus operator.',['=B2-C2'],'220. Excel uses the minus sign between cells. Reversing them gives −220.'],
 ['Subtract a percentage','B2 is 850 and C2 is 10%. Return the remaining price.',['=B2*(1-C2)','=B2-B2*C2','=(1-C2)*B2','=B2-C2*B2'],'765. Multiply by the remaining 90%, or subtract the discount amount from the price.'],
 ['Keep the denominator fixed','B2 holds 18,000. B4 is the total of 45,000. Write a share formula that locks both the row and column of the total.',['=B2/$B$4'],'40%. After filling down, B2 becomes B3 while $B$4 stays fixed.'],
 ['Combine two groups','B2:B3 hold passes (9 and 10). C2:C3 hold attempts (10 and 20). Divide the totals using SUM.',['=SUM(B2:B3)/SUM(C2:C3)','=SUM(B2,B3)/SUM(C2,C3)'],'63.33%. Divide 19 by 30. Averaging the two rates would incorrectly give both groups the same weight.']
];
for(const [title,prompt,allowed,why] of examples){
 const d=document.createElement('div');
 d.innerHTML='<label>'+title+'<br><small>'+prompt+'</small><input placeholder="= …" spellcheck="false" autocomplete="off"></label><button>Check formula</button> <span role="status"></span><details><summary>Show worked answer</summary><p>'+allowed[0]+' → '+why+'</p></details>';
 const input=d.querySelector('input'),status=d.querySelector('span');
 input.oninput=()=>status.textContent='';
 d.querySelector('button').onclick=()=>status.textContent=allowed.includes(input.value.toUpperCase().replace(/\s+/g,''))?'Correct':'No match. Compare with the worked answer.';
 $('formula-drills').append(d)
}
}
if(mode==='exam'){
 const papers=JSON.parse($('papers').textContent),box=$('copyBox'),paper=$('paper'),minutes=$('minutes'),goal=$('goal');
 let reference,begin=null,limit,timer,prior='';
 const elapsedSeconds=()=> (performance.now()-begin)/1000;
 function prepare(){
 reference=Array.from({length:10},(_,i)=>papers[(paper.selectedIndex*3+i)%10].text).join(' ');
 $('paperText').textContent=reference;$('paperText').scrollTop=0;
 limit=Number(minutes.value)*60;$('clock').textContent=minutes.value+':00';
 $('pace').textContent=Number(goal.value)*limit/12+' characters at '+goal.value+' WPM';
 box.value='';box.disabled=true;$('review').textContent='';
 }
 for(const el of [paper,minutes,goal])el.onchange=prepare;
 function resizeExam(){
 $('skills').style.setProperty('--sk-vh',(window.visualViewport?.height||window.innerHeight)+'px');
 if(begin!==null&&window.innerWidth<700)$('skills').scrollIntoView({block:'start',behavior:'instant'});
 }
 window.visualViewport?.addEventListener('resize',resizeExam);
 function lock(on){
 $('skills').classList.toggle('is-running',on);$('submitExam').hidden=!on;
 for(const el of [paper,minutes,goal,$('start')])el.disabled=on;box.disabled=$('submitExam').disabled=!on}
 function compare(words){
 const src=reference.split(' ').slice(0,words.length*2+1);
 const rows=[Uint16Array.from({length:src.length+1},(_,i)=>i)];
 words.forEach((w,i)=>{
 const last=rows[i],row=new Uint16Array(last.length);row[0]=i+1;
 for(let j=1;j<row.length;j++)row[j]=Math.min(last[j]+1,row[j-1]+1,last[j-1]+Number(w!==src[j-1]));
 rows.push(row)
 });
 let i=words.length,j=Math.min(i,src.length);
 for(let k=0;k<=src.length;k++)if(rows[i][k]<rows[i][j])j=k;
 const errors=rows[i][j],notes=[];let matched=0;
 while(i||j){
 const same=i&&j&&words[i-1]===src[j-1];
 if(i&&j&&rows[i][j]===rows[i-1][j-1]+Number(!same)){
 if(same)matched++;else notes.push('Word '+j+': '+words[i-1]+' → '+src[j-1]);i--;j--;
 }else if(i&&rows[i][j]===rows[i-1][j]+1){notes.push('Extra: '+words[--i])}
 else notes.push('Missing: '+src[--j])
 }
 return {errors,notes:notes.reverse(),accuracy:matched?100*matched/(matched+errors):0}
 }
 function finish(){
 if(begin===null)return;
 const elapsed=Math.min(limit,elapsedSeconds());begin=null;clearInterval(timer);lock(false);
 const words=prior.trim().split(/\s+/).filter(Boolean),result=compare(words),speed=prior.length*12/Math.max(1,elapsed);
 if(prior.length)window.lab?.score(result.accuracy,100,(elapsed<5?'Under 5s · speed unavailable':speed.toFixed(1)+' WPM')+' · '+result.errors+' errors',elapsed,[],elapsed>=limit);
 $('clock').textContent=elapsed>=limit?'Time up':'Practice only';
 $('pace').textContent=(elapsed<5?'Under 5s · speed unavailable':speed.toFixed(1)+' gross WPM')+' · '+result.accuracy.toFixed(1)+'% word accuracy';
 $('review').textContent=[words.length+(words.length===1?' word typed':' words typed')+' · '+result.errors+(result.errors===1?' word error · ':' word errors · ')+elapsed.toFixed(1)+' seconds',elapsed<limit?'Early submission. Complete the timer for a target comparison.':speed>=Number(goal.value)?'Speed target met.':'Speed target missed.',result.errors?'First corrections':'',...result.notes.slice(0,10)].join('\n');
 if(document.body.classList.contains('embed')){
    const host=$('review'),grid=document.createElement('div');
    host.replaceChildren();grid.className='result-grid';
    for(const [label,value] of [['Words',words.length],['Errors',result.errors],['Seconds',Math.round(elapsed)]]){
     const stat=document.createElement('div'),n=document.createElement('b');
     n.textContent=value;stat.append(label,n);grid.append(stat);
    }
    host.append(grid);
    const advice=document.createElement('p');
    advice.textContent=!words.length?'No words entered. Start again and copy the first line.':elapsed<limit?'Practice only. Finish the full timer for a comparable score.':result.accuracy<95?'Try the same paper slowly and check punctuation.':speed>=Number(goal.value)?'Speed target reached. Try another paper.':'Keep your accuracy and aim for a steadier pace.';
    host.append(advice);
    if(result.errors){
     const list=document.createElement('ol');
     for(const entry of result.notes.slice(0,10)){const li=document.createElement('li');li.textContent=entry;list.append(li)}
     host.append('Corrections · first '+list.children.length,list)
    }
 }
 $('start').textContent='Retry paper';requestAnimationFrame(()=>document.body.classList.contains('embed')?window.scrollTo(0,0):$('review').scrollIntoView({block:'center'}));
 }
 function tick(){
 if(begin===null)return;
 const s=Math.ceil(limit-elapsedSeconds());
 if(s<=0){finish();return}
 $('clock').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
 $('pace').textContent=prior.length+' characters · target '+Number(goal.value)*limit/12;
 }
 $('start').onclick=()=>{$('skills').classList.remove('finished');prepare();lock(true);prior='';begin=performance.now();box.maxLength=reference.length;box.focus({preventScroll:true});resizeExam();timer=setInterval(tick,200);tick()};
 if(document.body.classList.contains('embed'))window.finishMock=finish;
 $('submitExam').onclick=()=>{if(confirm('Submit now? This attempt will be marked as practice.'))finish()};
 box.onpaste=box.ondrop=e=>e.preventDefault();
 box.oninput=e=>{
 if(begin===null||elapsedSeconds()>=limit||/paste|drop/i.test(e.inputType)){box.value=prior;tick();return}
 prior=box.value;
 if(document.body.classList.contains('embed'))return;
 const pane=$('paperText');
 const at=Math.min(prior.length,reference.length-1);
 const range=document.createRange();range.setStart(pane.firstChild,at);range.setEnd(pane.firstChild,at+1);
 const top=range.getBoundingClientRect().top-pane.getBoundingClientRect().top;
 if(top>pane.clientHeight*.75||top<0)pane.scrollTop+=top-pane.clientHeight*.32;
 };
 document.addEventListener('visibilitychange',tick);prepare();
}
})();
