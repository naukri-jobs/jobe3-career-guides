
((f)=>{
 const rows=f.querySelectorAll('small'),out=f.querySelector('output');
 f.onreset=f.onchange=()=>{out.textContent='';rows.forEach(x=>x.textContent='')};
 f.onsubmit=e=>{
  e.preventDefault();let score=0;
  rows.forEach((x,i)=>{
   const [a,b]=x.parentElement.querySelectorAll('select'),[d,c,tip]=[[1,2,'An owner contribution increases equity.'],[3,1,'Current rent is an expense.'],[4,5,'The cost belongs to this month even though payment comes later.'],[5,1,'Settlement clears the liability without recording the expense twice.']][i];
   const ok=a.selectedIndex===d&&b.selectedIndex===c;if(ok)score++;
   x.textContent=(ok?'Correct. ':'Review. ')+'Dr '+a.options[d].text+', Cr '+b.options[c].text+'. '+tip;
  });out.textContent=score+' / 4 correct. Closing bank balance after settlement: INR 12,200.';
 };
})(document.currentScript.previousElementSibling);
