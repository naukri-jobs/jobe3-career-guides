(()=>{const host=document.getElementById('application-message');
const find=selector=>host.querySelector(selector);
const buttons=[...host.querySelectorAll('.wa-modes button')];
const inputs=[...host.querySelectorAll('input')];
const [name,job,hr,ref,proof,date]=inputs;
const answer=find('#wa-text'), status=find('[role=status]'), undo=find('.wa-undo');
const hints=[
    'Use this when a vacancy explicitly invites applications on WhatsApp.',
    'Reply in the existing chat. Mention the role so HR can match the file to your application.',
    'Use this after the stated response date. Ask once about the next step, without attaching the CV again.'
];
let mode=0;
const versions=[null,null,null];
const sample=['Asha Rao','Data Entry Operator','Ms Shah','DE14','I checked duplicate rows in an Excel practice file.','18 December'];
let example=false;
let importedExampleName='';
let fromResume=null;
const resume=document.querySelector('#resume-builder[data-part-cv]');
const changedResume=()=>fromResume && (
    resume.querySelector('[data-field="0"]').value.trim()!==fromResume[0] ||
    resume.querySelector('[data-field="3"]').value.trim()!==fromResume[1]);
const reviewResume='Your CV name or role changed. Check this draft or import the current CV details.';
function hasSample(){
    return (importedExampleName && name.value.trim()===importedExampleName) ||
        (example && inputs.some((field,i)=>!field.parentElement.hidden&&field.value===sample[i]));
}
function compose(){
    const [who,role,person,code,line,when]=inputs.map(el=>el.value.trim());
    const hello=person?'Hello '+person+',':'Hello,';
    const opening=hello+' I’m '+(who||'[your name]')+'.';
    const title=(role||'[job title]')+' role'+(code?' (ref '+code+')':'');
    const evidence=line?' '+line+(/[.?!]$/.test(line)?'':'.'):'';
    if(mode===2) return opening+' I sent my CV for the '+title+(when?' on '+when.replace(/^on\s+/i,''):'')+'. Could you please let me know if there is an update on the next step? Thank you.';
    if(mode===1) return opening+' Thank you for getting in touch. As requested, I’ve attached my CV for the '+title+'.'+evidence+' Please let me know if you need any further details.';
    return opening+' I’m applying for the '+title+'.'+evidence+' I’ve attached my CV for your review. Thank you.';
}
function showCount(){
    const n=answer.value.trim().split(/\s+/).filter(Boolean).length;
    find('#wa-counter').textContent=n+' word'+(n===1?'':'s')+' · '+answer.value.length+' characters';
}
function render(){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===mode)));
    find('.wa-hint').textContent=hints[mode];
    date.parentElement.hidden=mode!==2;
    proof.parentElement.hidden=mode===2;
    find('.wa-file').hidden=mode===2;
    const safe=s=>s.trim().replace(/[^\p{L}\p{M}\p{N}]+/gu,'_').replace(/^_+|_+$/g,'');
    find('.wa-file div div').textContent=(safe(name.value)||'Your_Name')+'_'+(safe(job.value)||'Job_Title')+'_CV.pdf';
    const custom=versions[mode];
    answer.value=custom?custom.text:compose();
    undo.hidden=!custom;
    status.textContent=changedResume()?reviewResume:custom&&custom.original!==compose()?'Your edits are preserved. Review the changed details or rebuild the message.':
        hasSample()?'Example details are still in the fields. Replace them before applying.':'';
    showCount();
}
buttons.forEach((button,i)=>button.onclick=()=>{mode=i;render();});
inputs.forEach(input=>input.addEventListener('input',()=>{
    if(input===name||input===job) fromResume=null;
    render();
}));
answer.oninput=()=>{
    const original=versions[mode]?.original??compose();
    versions[mode]=answer.value===compose()?null:{text:answer.value,original};
    undo.hidden=!versions[mode];
    status.textContent=changedResume()?reviewResume:'';
    showCount();
};
undo.onclick=()=>{versions[mode]=null;render();answer.focus();};
find('.wa-clear').onclick=()=>{
    fromResume=null;
    importedExampleName='';
    inputs.forEach(input=>input.value='');
    example=false;versions.fill(null);mode=0;render();name.focus();
};
find('.wa-sample').onclick=()=>{
    if((inputs.some(x=>x.value.trim())||versions.some(Boolean))&&!window.confirm('Replace all fields and edited drafts with the example?'))return;
    fromResume=null;
    importedExampleName='';
    example=true;
    sample.forEach((v,i)=>inputs[i].value=v);
    versions.fill(null);render();
    status.textContent='Example only. Replace the fictional details before applying.';
};
const fill=find('.wa-fill');
if(fill && resume){
    const cv=resume;
    fill.onclick=()=>{
        const source=cv.querySelectorAll('[data-field]');
        if(!source[0].value.trim()||!source[3].value.trim()){
            find('.wa-hint').textContent='Enter your name and target role in the resume builder first.';
            return;
        }
        if(example){
            if(versions.some(Boolean)&&!window.confirm('Replace edited example drafts with your CV details?'))return;
            inputs.forEach((field,i)=>{if(field.value===sample[i])field.value='';});
            versions.fill(null);example=false;
        }
        name.value=source[0].value;
        job.value=source[3].value;
        fromResume=[name.value.trim(),job.value.trim()];
        importedExampleName=cv.querySelector('[data-sample].is-active') ? name.value.trim() : '';
        render();
    };
    cv.addEventListener('cv-updated',()=>{
        if(fromResume) status.textContent=changedResume()?reviewResume:
            (hasSample()?'Example details are still in the fields. Replace them before applying.':'');
    });
    cv.addEventListener('cv-cleared',()=>{
        fromResume=null;
        importedExampleName='';
        inputs.forEach(input=>input.value='');example=false;versions.fill(null);mode=0;render();
    });
}
find('.wa-copy').onclick=async()=>{
    const text=answer.value.trim();
    if(!text||/\[(your name|job title)\]/i.test(text)){
        status.textContent='Add your name and job title or edit the draft to replace the placeholders.';
        if(!name.value.trim())name.focus();
        else if(!job.value.trim())job.focus();
        else answer.focus();
        return;
    }
    const edited=versions[mode];
    if(changedResume() || (edited&&edited.original!==compose())){
        status.textContent=changedResume()?reviewResume:'Check your edited draft against the new details. Rebuild it or confirm the text before copying.';
        if(!window.confirm('The fields have changed. Copy the edited message exactly as shown?'))return;
    }
    const selected=mode;
    let copied=false;
    try{await navigator.clipboard.writeText(text);copied=true;}catch{
        answer.focus();answer.select();
        try{copied=document.execCommand('copy');}catch{}
    }
    if(copied)host.dispatchEvent(new Event('practice-finish'));
    if(selected!==mode||answer.value.trim()!==text)return;
    status.textContent=copied&&hasSample()?'Example copied. Replace fictional details before applying.':copied?(mode===2?'Copied. Check the original chat before pasting.':'Copied. Attach the correct PDF in the recruiter’s chat.'):'Select the text and choose Copy on your device.';
};
render();
host.hidden=false;
})();