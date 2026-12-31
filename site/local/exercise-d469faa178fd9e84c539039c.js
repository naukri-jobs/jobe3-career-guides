
(()=>{
const rows=[["2026-03-31 22:00","E04","Delhi","Present"],["2026-04-01 08:55","E01","Pune","Present"],["2026-04-01 09:13","E02","Pune","Late"],["2026-04-01 09:13","E02","Pune","Late"],["2026-04-01 10:00","E03","Delhi","Leave"],["2026-04-01 22:00","E04","Delhi","Present"],["2026-04-02 08:57","E01","Pune","Present"],["2026-04-02 09:10","E02","Pune","Late"],["2026-04-02 09:11","E03","Delhi","Late"],["2026-04-02 22:00","E04","Delhi",""],["2026-04-03 00:00","E05","Delhi","Present"],["2026-04-03 08:58","E01","Pune","Present"]], tasks=[["How many rows say Present?","=COUNTIF(Log!D2:D13,\"Present\")",[2,3,7,8,12,13],"D2:D13 holds the status text. Quotation marks make Present a literal condition. E01 appears on three dates, so those three records count separately."],["How often does employee E02 appear?","=COUNTIF(Log!B2:B13,\"E02\")",[4,5,9],"Change the range to the ID column. E02 has three records but only two shift dates. Rows 4 and 5 even have the same timestamp."],["How many statuses start with L?","=COUNTIF(Log!D2:D13,\"L*\")",[4,5,6,9,10],"The asterisk matches any following characters. Leave begins with L too. Replace L* with Late to narrow the five matches to four."],["How many rows still need a status?","=COUNTIF(Log!D2:D13,\"\")",[11],"The two quotes specify an empty value. E04 has an entry on 2 April at 22:00, but D11 is empty. A missing status needs review before anyone marks an absence."],["How many statuses have been filled in?","=COUNTIF(Log!D2:D13,\"<>\")",[2,3,4,5,6,7,8,9,10,12,13],"The operator <> means not equal. With nothing after it, this tests for a non-empty cell. Eleven filled cells plus the one gap from Q4 account for all twelve rows."],["How many Pune records are marked Late?","=COUNTIFS(Log!C2:C13,\"Pune\",Log!D2:D13,\"Late\")",[4,5,9],"Pair each range with its test. A record must pass both. Row 10 is late but belongs to Delhi. Both copies of the Pune entry still pass."],["How many rows fall on 1 or 2 April 2026, including night shifts?","=COUNTIFS(Log!A2:A13,\">=\"&DATE(2026,4,1),Log!A2:A13,\"<\"&DATE(2026,4,3))",[3,4,5,6,7,8,9,10,11],"Join the operators to real dates with &. Start at midnight on 1 April and stop just before 3 April. Row 11 is inside even though its status is missing. Row 12 is exactly at the upper limit."],["How many records show either Present or Late?","=COUNTIF(Log!D2:D13,\"Present\")+COUNTIF(Log!D2:D13,\"Late\")",[2,3,4,5,7,8,9,10,12,13],"Each cell has one status. Add six Present records to four Late records. Putting both tests on the same status cell inside COUNTIFS would require it to hold both values at once."],["How many log entries share the employee and time in row 4?","=COUNTIFS(Log!B2:B13,Log!B4,Log!A2:A13,Log!A4)",[4,5],"The two criteria refer to cells, so leave out quotation marks. Count both occurrences including the original. Two hits mean one extra copy to investigate."],["After confirming row 5 repeats row 4, how many Pune shifts were late?","=COUNTIFS(Log!C2:C13,\"Pune\",Log!D2:D13,\"Late\")-COUNTIFS(Log!C5,\"Pune\",Log!D5,\"Late\")",[4,9],"Start with three Pune late entries. The second COUNTIFS tests just the confirmed extra row. It subtracts one here. Keep row 9 because the same employee arrived late on a different date. This adjustment is specific to this log."]];
const get=id=>document.getElementById('ct-'+id),tr=document.querySelectorAll('#count-lab tbody tr');
function report(){
 const city=get('city').value,status=get('status').value,period=+get('date').value;
 const start=period===2?2:1,end=period===1?2:3;
 const terms=[];
 if(city)terms.push('Log!C2:C13,"'+city+'"');
 if(status)terms.push('Log!D2:D13,"'+(status==='blank'?'':status==='filled'?'<>':status)+'"');
 if(period)terms.push('Log!A2:A13,">="&DATE(2026,4,'+start+')','Log!A2:A13,"<"&DATE(2026,4,'+end+')');
 let n=0;
 rows.forEach(([time,id,desk,s],i)=>{
  const day=Number(time.slice(5,7))*100+Number(time.slice(8,10));
  const match=(!city||city===desk)&&(!period||day>=400+start&&day<400+end)&&
   (!status||(status==='blank'?!s:status==='filled'?!!s:status==='L*'?s.startsWith('L'):s===status));
  tr[i].classList.toggle('ct-match',match);
  if(match)n++;
 });
 get('total').textContent=n+' of '+rows.length+' records match';
 get('fx').textContent=terms.length?'=COUNTIF'+(terms.length>1?'S':'')+'('+terms.join(',')+')':'=ROWS(Log!A2:A13)';
}
let i=0,score=0,marked=false;
function ask(){
 const n=i+1;
 get('q').textContent='Q'+n+' / '+tasks.length+'  '+tasks[i][0];
 get('jump').href='#worked-q'+n;get('note').textContent='';get('explain').replaceChildren();
 get('a').disabled=false;get('a').value='';get('next').textContent='Check answer';marked=false
}
get('quiz').onsubmit=e=>{
 e.preventDefault();
 if(marked){if(++i===tasks.length){i=score=0}ask();get('a').focus();return}
 const expected=tasks[i][2].length,ok=get('a').valueAsNumber===expected;
 if(ok)score++;
 marked=true;get('a').disabled=true;
 get('note').textContent=(ok?'Correct. ':'Review the matching rows. ')+'Score '+score+' / '+(i+1);
 get('explain').replaceChildren(document.querySelector('#worked-q'+(i+1)+' .wg-step').cloneNode(true));
 const last=i===tasks.length-1;get('next').textContent=last?'Try again':'Next question';
 if(last)document.getElementById('count-lab').dispatchEvent(new Event('practice-finish'))
};
get('controls').hidden=get('quiz').hidden=false;
get('status').value='Present';get('controls').onchange=report;
report();ask()
})();
