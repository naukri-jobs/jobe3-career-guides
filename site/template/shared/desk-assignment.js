(() => {
    'use strict';
    const nav = document.querySelector('.desk-projects .ws-tabs');
    if (nav) {
        nav.hidden = false;
        const cards = document.querySelectorAll('.desk-cards section');
        const buttons = [...nav.querySelectorAll('button')];
        buttons.forEach((btn,i) => btn.addEventListener('click', () => {
            buttons.forEach(b => b.setAttribute('aria-pressed',String(btn === b)));
            cards.forEach((card,k) => card.hidden = i !== 0 && i !== k+1);
        }));
    }
    function append(parent, tag, text) {
        const el = document.createElement(tag);
        el.textContent = text;
        parent.append(el);
        return el;
    }
    const sampleStyle = 'body{font:16px/1.5 system-ui;color:#203933;margin:6% auto;padding:0 5%;max-width:660px;overflow-wrap:anywhere}small{color:#924120}h3{font-size:24px;border-bottom:2px solid #245943}p{white-space:pre-wrap;break-inside:avoid}b{color:#165843}@media print{body{font-size:11pt;margin:0}}';
    document.querySelectorAll('form.desk-task,form.desk-test').forEach(form => {
        const checkInputs = [...form.querySelectorAll('[data-expect]')];
        const note = form.querySelector('[data-note]');
        const portfolio = form.querySelector('[data-portfolio]');
        const status = form.querySelector('[role=status]');
        const progress = form.querySelector('[data-progress]');
        const copy = form.dataset.task === 'copy';
        const value = el => el.matches('input') ? el.value.trim() : el.querySelector(':checked')?.value;
        const entry = el => el.matches('input') ? el.closest('label') : el;
        function clearResults() {
            progress.textContent = checkInputs.filter(x=>value(x)).length + ' of ' + checkInputs.length + ' answered';
            status.replaceChildren();
            status.className = '';
            checkInputs.forEach(el => {
                const group = entry(el);
                group.removeAttribute('data-correct');
                group.querySelector('small').textContent = '';
            });
            if (portfolio) portfolio.hidden = true;
        }
        function buildSample() {
            const preview = portfolio.querySelector('.desk-preview');
            const name = portfolio.querySelector('[data-person]').value.trim();
            preview.replaceChildren();
            append(preview,'small','Jobe3   /   Fictional work sample');
            append(preview,'h3',copy ? 'Pune dispatch records' : 'Tuesday handover, India time');
            if (name) append(preview,'b',name);
            append(preview,'p',status.querySelector('strong').textContent + ' on the practice check');
            checkInputs.forEach(el => {
                const p = append(preview,'p','');
                const key = copy ? entry(el).firstChild.textContent : el.querySelector('legend').textContent;
                const answer = copy ? value(el) : el.querySelector(':checked + span').textContent;
                append(p,'b',key+'  ');
                p.append(answer);
                if (entry(el).dataset.correct === 'false') p.append(' (needs review)');
            });
            append(preview,'b',copy ? 'Query to the editor' : 'Open items and next steps');
            append(preview,'p',note.value.trim());
        }
        if (portfolio) {
            portfolio.querySelector('[data-person]').addEventListener('input',buildSample);
            portfolio.querySelector('[data-export]').addEventListener('click', () => {
                const file = '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Practice portfolio</title><style>'+sampleStyle+'</style></head><body>'+
                    portfolio.querySelector('.desk-preview').innerHTML+'</body></html>';
                const link = document.createElement('a');
                link.href = URL.createObjectURL(new Blob([file],{type:'text/html;charset=utf-8'}));
                link.download = copy ? 'dispatch-work-sample.html' : 'assistant-handover.html';
                link.click();
                setTimeout(()=>URL.revokeObjectURL(link.href),10000);
            });
            portfolio.querySelector('[data-print]').addEventListener('click', () => {
                document.getElementById('ws-print')?.remove();
                const page = portfolio.querySelector('.desk-preview').cloneNode(true);
                page.id = 'ws-print';
                document.body.append(page);
                window.addEventListener('afterprint',()=>page.remove(),{once:true});
                window.print();
            });
        }
        form.addEventListener('input',e=>{
            if (portfolio?.contains(e.target)) return;
            if (note) note.setCustomValidity('');
            clearResults();
        });
        form.addEventListener('reset',()=>{
            if (note) note.setCustomValidity('');
            form.querySelectorAll('details').forEach(x=>x.open=false);
            queueMicrotask(clearResults);
        });
        form.addEventListener('submit',e=>{
            e.preventDefault();
            if (note && note.value.trim().length<20) {
                note.setCustomValidity('Write a note of at least 20 characters.');
                note.reportValidity();
                return;
            }
            clearResults();
            let score=0;
            checkInputs.forEach(el=>{
                const group=entry(el);
                const right = el.dataset.expect;
                const correct = right === value(el);
                if (correct) score++;
                group.dataset.correct = String(correct);
                const model = copy ? right : el.querySelectorAll('span')[Number(right)].textContent;
                group.querySelector('small').textContent = (correct?'Correct. ':'Review. Expected '+model+'. ') + (el.dataset.tip || '');
                const explanation = group.querySelector('details');
                if (explanation) explanation.open = !correct;
            });
            status.className = score === checkInputs.length ? 'ws-good' : 'ws-bad';
            append(status,'strong',score+' of '+checkInputs.length+' correct');
            if (score < checkInputs.length) {
                const review = append(status,'button','Review first missed item');
                review.type='button';
                review.addEventListener('click',()=>{
                    const missed = form.querySelector('[data-correct=false]');
                    missed.querySelector('input').focus({preventScroll:true});
                    missed.scrollIntoView({block:'center'});
                });
            } else append(status,'p',portfolio?'Check your written note before sharing.':'Try explaining each choice without the prompts.');
            if (portfolio) {
                buildSample();
                portfolio.hidden=false;
            }
            form.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true}));
        });
        clearResults();
    });
})();
