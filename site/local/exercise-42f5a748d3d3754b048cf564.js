
(()=>{
const root=document.getElementById('shift-test'), form=root.querySelector('form');
const items=[...form.querySelectorAll('.hi-row,.hi-inputs label,fieldset')];
const answers=['Release','Hold','Hold','Release','Hold','Hold','Release','Release','4','3','21','1','2','0','1'];
const tips=[
'BX41 is unique. Both quantities are 6.','BX42 also occurs in A06. Retain both.','A03 has no verified count.','Both quantities are 4 and the ID is unique.',
'The count is one unit short.','BX42 also occurs in A02. Do not discard the second row.','BX46 is unique and all 9 units match.','BX47 is unique and both units match.',
'Count A02, A03, A05 and A06.','Count BX42 only once, then add BX43 and BX45.','Add 6 + 4 + 9 + 2. Exclude the entire mismatch.',
'Ask for physical checks while the desk is available.','A matching quantity cannot prove which copy is valid.','A blank count means the check is outstanding. Zero would mean someone counted none.','A handover needs the ID, discrepancy, owner, deadline and status.'];
const score=form.querySelector('.hi-score'), progress=form.querySelector('.hi-progress');
const field=item=>item.querySelector('select,input[type=number],input:checked');
const answer=item=>field(item)?.value??'';
let previous=null;
function changed(){
 score.hidden=true;
 items.forEach(el=>{el.querySelector('small').hidden=true;delete el.dataset.correct;});
 progress.textContent=items.filter(el=>answer(el)!=='').length+' / '+items.length+' answered';
}
form.oninput=changed;
form.onreset=()=>{previous=null;queueMicrotask(changed)};
form.onsubmit=e=>{
 e.preventDefault();
 const results=items.map((item,i)=>{
  const value=answer(item);
  const ok=(i>=8&&i<=10?Number(value)===Number(answers[i]):value===answers[i]);
  item.dataset.correct=String(ok);
  const label=item.querySelector('small');
  const expected=i<11?answers[i]:item.querySelectorAll('label')[Number(answers[i])].textContent.trim();
  label.textContent=(ok?'Correct. ':'Answer: '+expected.replace(/[.]$/, '')+'. ')+tips[i];label.hidden=false;
  return ok;
 });
 const total=results.filter(Boolean).length;
 score.querySelector('strong').textContent=total+' / 15'+(previous===null?'':'  (previous '+previous+')');
 previous=total;
 score.querySelector('div').textContent='Decisions '+results.slice(0,8).filter(Boolean).length+'/8 · Totals '+results.slice(8,11).filter(Boolean).length+'/3 · Interview '+results.slice(11).filter(Boolean).length+'/4';
 const review=score.querySelector('button');
 review.hidden=total===15;
 review.onclick=()=>{const el=items[results.indexOf(false)];field(el).focus({preventScroll:true});el.scrollIntoView({block:'center'});};
 score.hidden=false;score.focus({preventScroll:true});score.scrollIntoView({block:'center'});
 root.dispatchEvent(new Event('practice-finish'));
};
form.hidden=false;changed();
})();
