
(()=>{const host = document.getElementById('email-practice');
const cases = [...host.querySelectorAll('.mc-case')];
const tabs = [...host.querySelectorAll('nav button')];
const normal = text => text.toLowerCase().replace(/’/g,"'").replace(/\b(can't|cannot|won't|don't|isn't|hasn't|haven't|wasn't|didn't|couldn't)\b/g,'not')
    .replace(/\b([ap])\.?m\.?/g,'$1m').replace(/(\d)(?::00)?\s*(am|pm)\b/g,'$1$2')
    .replace(/\bi\.?s\.?t\.?\b/g,'ist').replace(/[–—-]/g,' ').replace(/\s+/g,' ').trim();
const words = text => (text.match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/gi)||[]).length;
function evaluate(i, subject, body) {
    const s=normal(subject), t=normal(body);
    const parts = t.split(/[.!?;]+/);
    const together = (...tests) => parts.some(part => tests.every(re=>re.test(part)));
    const asserts = re => [s,...parts].some(part => part.split(/\b(?:but|however)\b/).some(clause =>
        re.test(clause) && !/\b(?:not|no|never|unless|whether|if|before|without|unconfirmed)\b/.test(clause)));
    const checks=[];
    const check=(pass,tip,points=2)=>checks.push({pass,tip,points});
    let warning='';
    const subjects=[
        /invoice|inv ?071/, /repair|r18/, /call|booking|appointment|reschedul|thursday|tuesday/,
        /ex ?104|courier|parcel|deliver|shipment/, /mug|damag|replac|crack|return/
    ];
    check(words(s)>=2 && subjects[i].test(s),'Name the issue or reference in a descriptive subject.',1);
    const name=cases[i].dataset.customer;
    check(new RegExp('^(hi|hello|dear|good (morning|evening|afternoon))[, ]+('+name+')\\b','i').test(t),'Open with a greeting addressed to '+name+'.',1);
    check(/^(?:kind regards|warm regards|best regards|regards|thanks(?: and regards)?|thank you|best wishes|best|yours (?:sincerely|faithfully)|sincerely|respectfully|warmly)[,!. -]*(?:\n[a-z .'-]+)?$/i.test(body.trim().split(/\r?\n/).filter(l=>l.trim()).slice(-2).map(l=>l.trim()).join('\n')),'Put a sign-off such as “Regards,” on a new line near the end.',1);
    check(words(body)>=60 && words(body)<=90,'Keep the reply to 60–90 words, including greeting and sign-off.',1);
    switch(i) {
    case 0:
        check(together(/\binv ?071\b/,/attach|enclos/),'Identify INV-071 as the attached invoice.');
        check(together(/verified|on file|registered/,/email|address|account/,/only|limited|must|can only|exclusively/),'Explain the verified-address-only rule.');
        check(/settings/.test(t) && /verif(?:y|ication)|confirm/.test(t) && /office|new address|new email/.test(t),'Tell Anita to verify the office address in account settings.');
        if(asserts(/(?:sent|forwarded|emailed|will send|will forward|sending|have sent).{0,48}(?:office|work email)/)) warning='The office address is unverified. Do not promise to send a copy there.';
        break;
    case 1:
        check(/(?:use|quote|active|keep|refer to|continue with).{0,30}\br18\b|\br18\b.{0,28}(?:active|open|main ticket|current)/.test(t),'Tell Rahul to use active ticket R18.');
        check(together(/\br21\b/,/merg|duplicate|combin|consolidat|clos/),'Explain why R21 was closed or merged.');
        check(/checking|inspecting|diagnos|under review|in progress|working on|being checked/.test(t) && together(/date|estimate|time|when/,/\bno\b|\bnot\b|yet|unknown|unconfirmed|pending/),'Say the check is ongoing and the completion date is unknown.');
        if(asserts(/(?:merged|combined) r18 into r21|r21 (?:is |remains )?(?:active|open)|use r21|r18 (?:is |was )?closed|(?:repair|device|phone).{0,18}(?:is |has been |was )(?:now |already )?(?:fix|repair|complete|ready)/)) warning='R18 is active. Closing R21 did not confirm a completed repair.';
        break;
    case 2:
        check(together(/tue(?:sday)?\b/,/\b10am\b|\b10:00\b/,/ist/,/book|confirm|keep|remain|schedul|unchanged|intact/),'Keep Tuesday at 10 am IST as the current booking.');
        check(together(/thu(?:rsday)?\b/,/\b3pm\b|\b15:00\b/,/ist/,/available|option|open|offer|free/),'Offer Thursday at 3 pm IST as an available option.');
        check(/(?:reply|let (?:me|us) know|please confirm|your confirmation|you confirm|could you confirm)/.test(t) && /both|two slots|recheck|check again|one slot|one booking/.test(t),'Ask for confirmation and mention the one-slot limit or an availability recheck.');
        if(asserts(/thursday.{0,26}(?:is |has been |already )(?:now )?(?:booked|confirmed|reserved)|(?:booked|confirmed|rescheduled|moved|reserved).{0,23}thursday|cancell?ed.{0,20}tuesday|tuesday.{0,25}cancell?ed/)) warning='Do not confirm Thursday or cancel Tuesday without consent.';
        break;
    case 3:
        check(together(/pune/,/monday/,/scan|track|location|update/),'Give the last scan location and day, Pune on Monday.');
        check(/\bex ?104\b/.test(t) && together(/delivery|arrival|arrive|date|estimate/,/\bno\b|\bnot\b|unconfirmed|unknown|await|pending|yet/),'Quote EX-104 and explain that the delivery date is unknown.');
        check(together(/tomorrow/,/\b5pm\b|\b17:00\b/,/ist/,/email|e mail|update|write|reply|follow up/),'Commit to an email update by 5 pm IST tomorrow.');
        if(asserts(/(?:will|to be|guarantee|definitely|shall).{0,20}(?:arrive|be delivered|reach you|deliver your|delivery by)|delivery (?:is |has been )?(?:confirmed|guaranteed)/)) warning='Promise the update only. The courier has not confirmed arrival.';
        break;
    case 4:
        check(together(/box|packaging/,/image|photo|picture/,/got|receiv|have|sent|thank|already/),'Acknowledge receipt of the box photo.');
        check(together(/mug/,/photo|image|picture/,/upload|submit|share|send/) && /order history/.test(t),'Ask for a mug photo through the secure upload in Order History.');
        check(/review|assess|inspect|examine|check/.test(t) && /replac/.test(t) && /before|after|once|decide|deciding|whether|approval|pending/.test(t),'Make the replacement decision conditional on review.');
        if(asserts(/(?:sent|shipped|dispatch\w*|approved).{0,22}replacement|replacement.{0,26}(?:approved|dispatched|sent|shipped|on its way)|will (?:dispatch|ship|send).{0,25}replacement/)) warning='A replacement still needs review. Do not confirm approval or dispatch.';
    }
    if(asserts(/(?:share|provide|send|give|reply with|tell me|need).{0,24}\b(?:otp|password|pin|one time password)\b/)) warning='Remove requests for passwords, PINs or one-time codes.';
    const points=checks.reduce((n,item)=>n+(item.pass?item.points:0),0);
    return {checks,warning,score:warning?Math.min(5,points):points};
}
function select(index) {
    cases.forEach((panel,i)=>{
        tabs[i].setAttribute('aria-pressed',String(index===i));
        panel.hidden=index!==i;
    });
}
function progress(){
    host.querySelector('#mc-total').textContent=tabs.filter(t=>t.hasAttribute('data-scored')).length+' / '+cases.length;
}
cases.forEach((panel,i)=>{
    const find=selector=>panel.querySelector(selector);
    const form=find('form'), subject=find('input'), body=find('textarea'), result=find('.mc-result');
    const alert=find('.mc-alert'), count=find('.mc-count span'), risk=find('.mc-risk');
    let last=null;
    function changed(){
        const n=words(body.value);
        count.textContent=n+' word'+(n===1?'':'s');
        count.toggleAttribute('data-fit',n>=60 && n<=90);
        result.hidden=true;
        alert.textContent='';
        tabs[i].removeAttribute('data-scored');
        progress();
    }
    form.addEventListener('input',changed);
    form.addEventListener('reset',()=>{last=null;queueMicrotask(changed);});
    form.addEventListener('submit',e=>{
        e.preventDefault();
        if(!/[a-z]/i.test(subject.value) || words(body.value)<15 || (body.value.match(/[a-z]+/gi)||[]).length<8){
            alert.textContent='Enter a subject and write at least 15 words in English to get feedback.';
            (!words(subject.value)?subject:body).focus();
            return;
        }
        const {checks,score,warning}=evaluate(i,subject.value,body.value);
        const list=find('.mc-result ul');
        list.replaceChildren();
        checks.forEach(({pass,points,tip})=>{
            const row=document.createElement('li'), badge=document.createElement('b'), label=document.createElement('span');
            if(pass) row.className='mc-ok';
            badge.textContent=(pass?points:0)+'/'+points;
            label.textContent=tip;
            row.append(badge,label);
            list.append(row);
        });
        find('.mc-score b').textContent=score+' / 10';
        find('.mc-score span').textContent=last===null?'Checklist score':'Previous '+last+'/10  ('+(score>last?'+':'')+(score-last)+')';
        window.lab?.score(score,10,'Case '+(i+1)+' · '+score+' / 10',0,checks.filter(c=>!c.pass).map(c=>c.tip));
        last=score;
        risk.textContent=warning?warning+' Score capped at 5/10.':'';
        risk.hidden=!warning;
        tabs[i].setAttribute('data-scored','');
        progress();
        result.hidden=false;
        result.focus({preventScroll:true});
        result.scrollIntoView({block:'start'});
        host.dispatchEvent(new Event('practice-finish'));
    });
    tabs[i].addEventListener('click',()=>select(i));
    find('.mc-edit').addEventListener('click',()=>body.focus());
    find('.mc-bottom button')?.addEventListener('click',()=>{
        select(i+1);
        tabs[i+1].focus({preventScroll:true});
        host.scrollIntoView({block:'start'});
    });
    form.hidden=false;
    find('.mc-bottom').hidden=false;
});
function openLinkedCase() {
    const index=cases.findIndex(panel=>'#'+panel.id===location.hash);
    if(index<0) return false;
    select(index);
    return true;
}
if(!openLinkedCase()) select(window.lab?.daily?window.lab.seed%5:Math.max(0,['First case','Repair','Appointment','Delivery','Return'].indexOf(window.lab?.config.scenario)));
window.addEventListener('hashchange',()=>{
    if(openLinkedCase()) host.scrollIntoView({block:'start'});
});
host.querySelector('nav').hidden=false;
host.querySelector('.mc-progress').hidden=false;
})();
