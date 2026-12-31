
(()=>{
const el=id=>document.getElementById(id),input=el('entry'),sample=el('sample'),score=el('score');
const modes=[...el('typing-drill').querySelectorAll('[data-mode]')];
const formats={
 tenkey:['10 Key','Use the number pad to enter each reference or amount, including zeros and decimal points. Press Enter between records. On a phone, use the standard keyboard for Enter.'],
 alpha:['Alphanumeric','Copy each stock code exactly. Keep capital letters, hyphens and leading zeros. Watch for O and 0, or I and 1. Press Enter after each code.'],
 rows:['Mixed orders','Copy the order ID, city, quantity and amount. Use a single space between fields and Enter between rows.'],
 digits:['Numeric records','Copy record number, branch, units and amount. Keep all zeros, with one space between fields. Press Enter between rows.']
};
let kind,limit,panel,lines,start,timer,previous,assisted,current,retry,errors=[];
const rand=n=>Math.floor(Math.random()*n);
const digits=n=>String(rand(10**n)).padStart(n,'0');
function makeRow(i){
 switch(kind){
  case 'tenkey': return i%3===1?String(10+rand(9990))+'.'+digits(2):(i%3===0?'00'+digits(5):digits(8));
  case 'alpha': return ['K0','PO','B1','IN','SO','IQ'][i%6]+digits(3)+'-'+String.fromCharCode(65+rand(26))+digits(2);
  case 'digits': return [100000+i,digits(3),10+i%90,1000+i*7].join(' ');
  default:return ['IN'+String(i+1).padStart(3,'0'),['Pune','Delhi','Kochi','Surat'][i%4],10+rand(80),(100+Math.random()*1900).toFixed(2)].join(' ');
 }
}
function configure(next){
 kind=next;limit=Number(el('entry-limit').value);
 modes.forEach(b=>b.setAttribute('aria-pressed',String(kind===b.dataset.mode)));
 el('entry-panel').replaceChildren();
 panel=window.jobeTypingPanel?.(el('typing-drill'),kind+(limit===60?'':'-'+limit),formats[kind][0]+' · '+limit+' s');
 if(panel)el('entry-panel').append(panel.card);
 reset();
}
function highlight(i){
 if(current===i)return;
 sample.children[current]?.removeAttribute('aria-current');
 current=i;sample.children[i]?.setAttribute('aria-current','true');
 sample.scrollTop=Math.max(0,i-1)*parseFloat(getComputedStyle(sample).lineHeight);
 el('entry-row').textContent='Row '+(i+1);
}
function reset(again=false){
 panel?.reset();clearInterval(timer);start=null;assisted=false;previous='';retry=again;
 input.value='';input.readOnly=false;el('finish').disabled=true;el('entry-retry').hidden=true;
 el('entry-review').replaceChildren();
 lines=again?errors.slice():Array.from({length:limit*3},(_,i)=>makeRow(i));errors=[];
 el('entry-state').textContent=again?'Error review · unranked':'Ready';
 el('entry-help').textContent=(again?'Retry just the missed records. ':'')+formats[kind][1];
 sample.replaceChildren(...lines.map((s,i)=>{const line=document.createElement('div');line.dataset.n=i+1;line.textContent=s;return line}));
 current=-1;highlight(0);
 score.textContent='';el('seconds').textContent=limit+' s';el('entry-time').max=limit;el('entry-time').value=0;
}
function diagnose(want,got){
 if(!got)return 'missing';
 let j=0;
 while(j<Math.min(want.length,got.length)&&want[j]===got[j])j++;
 if(got.length===want.length-1 && want.slice(j+1)===got.slice(j))return want[0]==='0'&&want[j]==='0'&&/^0*$/.test(want.slice(0,j))?'missing leading zero':'one character omitted';
 if(got.length===want.length+1&&want.slice(j)===got.slice(j+1))return 'one extra character';
 if(got.toUpperCase()===want.toUpperCase())return 'letter case';
 if(got[j]===want[j+1]&&got[j+1]===want[j]&&got.slice(j+2)===want.slice(j+2))return 'adjacent characters swapped';
 return 'check character '+(j+1);
}
function finish(){
 if(start===null||input.readOnly)return;
 clearInterval(timer);input.readOnly=true;el('finish').disabled=true;
 const secs=Math.min(limit,Math.max(.01,(performance.now()-start)/1000));
 let total=0,correct=0,exact=0,attempts=0;
 const rows=input.value.split('\n'),notes=el('entry-review');
 const labels={rows:['Order ID','City','Quantity','Amount'],digits:['Record','Branch','Units','Amount']};
 rows.forEach((row,i)=>{
  const target=lines[i],last=i===rows.length-1;
  if(!row&&last)return;
  attempts++;
  const n=last?row.length:Math.max(row.length,(target||'').length);
  total+=n;
  for(let j=0;j<n;j++)if(row[j]!==undefined&&row[j]===target?.[j])correct++;
  if(target===row){exact++;return}
  if(target)errors.push(target);
  if(notes.children.length>=20)return;
  const msg=[];
  if(!target)msg.push('Extra line.');
  else if(last&&target.startsWith(row))msg.push('Unfinished. Complete the record as '+target+'.');
  else{
   const fields=labels[kind]?row.split(' '):[row];
   const wanted=target.split(' ');
   if(fields.length!==wanted.length)msg.push('Check spacing. Expected '+target+'.');
   else wanted.forEach((v,k)=>{
    if(v!==fields[k])msg.push((labels[kind]?.[k]||'Value')+' ('+diagnose(v,fields[k])+'): '+(fields[k].slice(0,35)||'blank')+' → '+v+'.');
   });
  }
  const li=document.createElement('li');li.textContent='Row '+(i+1)+' · '+msg.join(' ');notes.append(li);
 });
 const count=input.value.replace(/\n/g,'').length;
 const acc=total?100*correct/total:0, speed=count*12/secs;
 const eligible=count>0&&!assisted&&!retry&&secs>=5;
 el('entry-state').textContent=secs>=limit?'Time up':'Finished';
 el('seconds').textContent=secs.toFixed(1)+' s';el('entry-time').value=secs;
 el('entry-retry').hidden=!errors.length;
 if(!count){score.textContent='No characters to score. Start a new round.';return}
 score.textContent=(eligible?Math.round(count*3600/secs).toLocaleString('en-IN')+' estimated KPH · '+speed.toFixed(1)+' gross WPM':assisted?'Pasted text · speed excluded':retry?'Error review · practice only':'Under 5 seconds · speed excluded')+
 ' · '+acc.toFixed(1)+'% accuracy · '+exact+' / '+attempts+' exact records.'+(attempts-exact>20?' First 20 differences shown.':'');
 if(eligible)panel?.finish(secs,speed,acc,secs>=limit);
}
function tick(){
 const used=(performance.now()-start)/1000;
 if(used>=limit){finish();return}
 el('seconds').textContent=Math.ceil(limit-used)+' s';el('entry-time').value=used;
}
input.addEventListener('paste',()=>assisted=true);
input.addEventListener('drop',()=>assisted=true);
input.oninput=e=>{
 if(input.readOnly)return;
 if(e.inputType==='insertFromPaste'||e.inputType==='insertFromDrop')assisted=true;
 if(start===null){
  if(!input.value)return;
  start=performance.now();timer=setInterval(tick,150);el('finish').disabled=false;el('entry-state').textContent=retry?'Error review':'In progress';
 }
 if(performance.now()-start>=limit*1000){input.value=previous;finish();return}
 previous=input.value;
 const rows=previous.split('\n');
 if(rows.length>lines.length||(rows.length===lines.length&&rows.at(-1)===lines.at(-1))){finish();return}
 highlight(rows.length-1);
};
el('entry-limit').onchange=()=>configure(kind);
modes.forEach(b=>b.onclick=()=>{if(kind!==b.dataset.mode)configure(b.dataset.mode)});
el('restart').onclick=()=>{reset();input.focus()};
el('entry-retry').onclick=()=>{reset(true);input.focus()};
el('finish').onclick=finish;
const route=()=>modes.find(b=>b.id && '#'+b.id===location.hash)?.dataset.mode;
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(a && a.pathname===location.pathname && a.hash===location.hash && route() && route()!==kind)configure(route());
});
configure(route()||'tenkey');
window.addEventListener('hashchange',()=>{if(route()&&route()!==kind)configure(route())});
})();
