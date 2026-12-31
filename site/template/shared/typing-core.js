// Shared by the timed English tests, embedded widget and Shorts challenges.
window.jobeTypingCore=(()=>{
'use strict';
function generate(passages,type,seed){
  let n=seed;
  const random=()=>((n=n*16807%2147483647)/2147483647);
  const words=passages.flatMap(x=>x.text.toLowerCase().match(/[a-z]+/g)||[]);
  passages.forEach((x,i)=>{
   x.name=type+' '+(i+1);x.focus=type;
   x.text=Array.from({length:120},()=>type==='Numbers'?String(Math.floor(random()*100000)).padStart(5,'0'):words[Math.floor(random()*words.length)]).join(' ')
  });
}
function scorer(){
let rows;
  // A prefix ending beyond twice the typed length cannot beat deleting all input.
  // Store predecessors as bytes. Only the final cost row is needed to extend the prefix.
  let costs;
  // A short undo buffer avoids rebuilding a long attempt on every Backspace.
  const undo=new Map();
  return function align(reference,previous,value,whole=false,exact=false){
   const n=value.length, m=reference.length;
   if(!whole&&!exact&&previous.startsWith(value)&&undo.has(n)){
     costs=undo.get(n);rows.length=n+1;
     for(const k of undo.keys())if(k>n)undo.delete(k);
   }else if(!value.startsWith(previous)||whole||exact){
     rows=[];costs=null;undo.clear();
   }
   if(!costs){
     costs=Uint16Array.from({length:m+1},(_,i)=>i);
     rows=[null];
   }
   for(let i=rows.length;i<=n;i++){
     const width=whole?m:exact?Math.min(m,2*n+1):Math.min(m,2*i+64);
     const next=new Uint16Array(width+1),path=new Uint8Array(width+1);
     next[0]=i;
     for(let j=1;j<=width;j++){
       const diagonal=(costs[j-1]??Infinity)+(value[i-1]===reference[j-1]?0:1);
       const extra=(costs[j]??Infinity)+1, missing=next[j-1]+1;
       const best=Math.min(diagonal,extra,missing);
       next[j]=best;
       path[j]=best===diagonal?0:best===extra?1:2;
     }
     if(!whole&&!exact){undo.set(i-1,costs);undo.delete(i-25)}
     costs=next;rows.push(path);
   }
   let end=whole?m:Math.min(n,m);
   if(!whole)for(let j=0;j<costs.length;j++){
     if(costs[j]<costs[end]||costs[j]===costs[end]&&Math.abs(j-n)<Math.abs(end-n))end=j;
   }
   const edits=[];
   for(let i=n,j=end;i||j;){
     const op=!i?2:!j?1:rows[i][j];
     if(op===0){
       i--;j--;
       if(value[i]!==reference[j])edits.push({pos:i,at:j,expected:reference[j],actual:value[i]});
     }else if(op===1)edits.push({pos:i-1,at:j,actual:value[--i]});
     else edits.push({pos:i,at:--j,expected:reference[j]});
   }
   const size=Math.max(n,end);
   return {end,edits:edits.reverse(),accuracy:size?100*(1-edits.length/size):0};
  };
}
return {generate,scorer};
})();
