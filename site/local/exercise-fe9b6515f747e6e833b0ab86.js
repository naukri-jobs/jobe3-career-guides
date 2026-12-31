
((panel)=>{
 const cases=[
  ['A tailor gives you a UPI ID containing @. Your screen only shows mobile contacts. Where do you go?', 'Choose a similar contact','Open the bank or UPI ID option',1,'Use the full address the tailor supplied. A similar contact name does not identify the destination.'],
  ['You copied an ID from the end of a sentence. PhonePe cannot verify it. What should you check first?', 'Look for extra punctuation','Try a different bank handle',0,'Compare the pasted address to the original. If you are unsure where the ID ends, ask for it on a line of its own.'],
  ['You expected Hill Road Books but see R. Kumar. What would you do?', 'Trust the address','Pause and confirm',1,'A shop may use a personal account. Confirm the full address and account name with the shop through a contact you already trust. Stop if the details still differ.'],
  ['The invoice says books@abc. A saved entry says books@xyz. Can you rely on the part before @?', 'Check the full ID','Use the saved entry',0,'The two handles differ. Ask the shop to confirm its full current address independently. Do not guess which one is current.'],
  ['Your first attempt still says Pending. A cashier offers a different QR code. What comes first?', 'Scan and pay again','Check the original entry',1,'A second payment can create a second debit. Check the original transaction in History and use its help option if you need support.'],
  ['A caller offers you a refund. A screen asks you to approve a payment with your PIN. What should you do?', 'Stop and close the request','Enter the PIN to receive it',0,'A normal incoming UPI credit does not require your PIN. Do not authorise a debit to collect a refund.']
 ];
 const find=s=>panel.querySelector(s),choices=panel.querySelectorAll('.route-check button'),next=find('.route-nav button'),question=find('strong'),feedback=find('output');
 let n=0,hits=0,first=true;
 const score=()=>find('.route-nav span').textContent=hits+' / '+cases.length+' correct on first try';
 function show(){
  const row=cases[n];first=true;next.disabled=true;feedback.textContent='';
  find('.route-label').textContent='CHECK '+(n+1)+' OF '+cases.length;
  question.textContent=row[0];next.textContent=n===cases.length-1?'See score':'Next case →';
  choices.forEach((b,i)=>{b.textContent=row[i+1];b.setAttribute('aria-pressed',false)});
  score()
 }
 choices.forEach((b,i)=>b.onclick=()=>{
  const ok=i===cases[n][3];
  if(first&&ok)hits++;first=false;
  choices.forEach(c=>c.setAttribute('aria-pressed',c===b));
  feedback.dataset.ok=ok?'yes':'no';
  feedback.textContent=(ok?'Correct. ':'Think again. ')+cases[n][4];
  next.disabled=!ok;score()
 });
 next.onclick=()=>{
  if(++n===cases.length){
    find('.route-label').textContent='PRACTICE COMPLETE';
    question.textContent=hits+' of '+cases.length+' correct on your first try.';
    feedback.textContent='';find('.route-check').hidden=true;next.textContent='Try again';
  }else{
    if(n>cases.length){hits=n=0;find('.route-check').hidden=false}
    show()
  }
  question.focus()
 };
 show();panel.hidden=false
})(document.currentScript.parentElement.querySelector('.route-quiz'));
