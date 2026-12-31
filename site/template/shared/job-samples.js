(() => {
    'use strict';
    function download(name, text) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob([text], {type:'text/plain;charset=utf-8'}));
        link.download = name + '.txt';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }
    function report(form, good, title, details) {
        const status = form.querySelector('[role=status]');
        const head = document.createElement('strong');
        head.textContent = title;
        status.className = good ? 'ws-good' : 'ws-bad';
        status.replaceChildren(head);
        for (const text of details) {
            const p = document.createElement('p');
            p.textContent = text;
            status.append(p);
        }
    }
    function finish(form) {
        form.dispatchEvent(new CustomEvent('practice-finish', {bubbles:true}));
    }
    function clear(form) {
        const status = form.querySelector('[role=status]');
        status.replaceChildren();
        status.className = '';
        const save = form.querySelector('[data-letter], [data-save]');
        if (save) save.hidden = true;
    }

    const trial = document.getElementById('copy-trial');
    if (trial) {
        const tabs = [...trial.querySelectorAll('.ws-tabs button')];
        const briefs = [...trial.querySelectorAll('[data-brief]')];
        const area = trial.querySelector('textarea');
        const save = trial.querySelector('[data-save]');
        const answers = [
            'The reading room opens at 8 am on Friday. Please bring your library card.',
            'BX-0074\nPune 411001\nGate B',
            'Send the [unclear] folder to Room 12 by noon.'
        ];
        const notes = [
            'The original wraps were removed. There is a single space between the two sentences.',
            'The reference keeps its leading zeros. The three values occupy separate lines.',
            'Page 1, line 1. Please confirm the word between "the" and "folder".'
        ];
        const drafts = answers.map(() => '');
        const passed = new Set();
        let current = 0;
        document.querySelector('[data-note-brief]')?.addEventListener('click',()=>tabs[2].click());
        function progress() {
            trial.querySelector('[data-count]').textContent = passed.size + ' of 3 passed';
        }
        function showSuccess() {
            report(trial,true,'Exact match', [notes[current],passed.size === 3 ? 'All three deliveries passed.' : 'Try another brief or save your sample.']);
            save.hidden = false;
        }
        tabs.forEach((button, i) => button.addEventListener('click', () => {
            current = i;
            tabs.forEach((tab, k) => {
                tab.setAttribute('aria-pressed',String(i === k));
                briefs[k].hidden = i !== k;
            });
            area.value = drafts[i];
            clear(trial);
            if (passed.has(i)) showSuccess();
        }));
        function edit() {
            drafts[current] = area.value;
            passed.delete(current);
            progress();
            clear(trial);
        }
        area.addEventListener('input',edit);
        trial.addEventListener('reset', () => { area.value = ''; edit(); });
        const describe = c => c === '\n' ? 'a line break' : c === ' ' ? 'a space' : c ? '"' + c + '"' : 'the end of the text';
        trial.addEventListener('submit', e => {
            e.preventDefault();
            const actual = area.value;
            const target = answers[current];
            if (actual === target) {
                passed.add(current);
                progress();
                showSuccess();
                finish(trial);
                return;
            }
            if (actual.startsWith(target) && /^\s+$/.test(actual.slice(target.length))) {
                report(trial,false,'Extra whitespace at the end',['The text matches. Remove the final space or line break, then check again.']);
                area.setSelectionRange(target.length,actual.length);
                return;
            }
            let i = 0;
            while (target[i] === actual[i]) i++;
            const lines = actual.slice(0,i).split('\n');
            report(trial,false,'Check line ' + lines.length + ', character ' + (lines.at(-1).length + 1),
                ['Expected ' + describe(target[i]) + ', found ' + describe(actual[i]) + '.',
                 'First ' + i + ' of ' + target.length + ' characters match. Correct this point and check again.']);
            area.setSelectionRange(i,i+1);
        });
        save.addEventListener('click', () => {
            if (!passed.has(current) || area.value !== answers[current]) return;
            download('copy-sample-' + (current+1), ['Copy typing | Fictional practice sample',tabs[current].textContent,
                'Brief\n' + briefs[current].querySelector('p').textContent,
                'Delivery\n' + area.value, 'Reviewer note\n' + notes[current]].join('\n\n'));
        });
    }

    const quote = document.getElementById('copy-quote');
    if (quote) {
        const money = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'});
        const rs = n => money.format(n);
        quote.addEventListener('input', () => clear(quote));
        quote.addEventListener('reset', () => clear(quote));
        quote.addEventListener('submit', e => {
            e.preventDefault();
            const {pages,paid,rate,pace,extra,costs,target} = Object.fromEntries(
                Array.from(new FormData(quote), ([k,v]) => [k,Number(v)]));
            if (paid > pages) {
                report(quote,false,'Check paid pages',['Paid pages cannot exceed the number delivered.']);
                return;
            }
            const minutes = Math.round((pages*pace+extra)*10)/10;
            const gross = paid*rate;
            const hourly = (gross-costs)*60/minutes;
            // Round the minimum quote up to a whole paise using integer time and cost units.
            const needed = target*Math.round(minutes*10) + Math.round(costs*100)*6;
            const floor = paid ? Math.ceil(needed/(6*paid))/100 : null;
            report(quote,paid > 0 && rate >= floor,rs(hourly) + ' per hour',[
                pages + ' pages in ' + minutes + ' minutes including extra time. ' + paid + ' paid at ' + rs(rate) + ' each.',
                rs(gross) + ' gross less ' + rs(costs) + ' costs leaves ' + rs(gross-costs) + '.',
                paid ? 'For ' + rs(target) + '/hour, quote at least ' + rs(floor) + ' per paid page assuming the same time and approval count.'
                     : 'No page rate can cover your target if no pages are paid. Agree an acceptance rule first.'
            ]);
            finish(quote);
        });
    }

    const inbox = document.querySelector('#job-shift form');
    if (inbox && document.getElementById('va-day')) {
        const saveInbox = document.createElement('button');
        saveInbox.type = 'button';
        saveInbox.textContent = 'Download morning decisions (.txt)';
        saveInbox.hidden = true;
        inbox.append(saveInbox);
        inbox.addEventListener('submit', () => {
            saveInbox.hidden = false;
        });
        for (const event of ['change','reset']) inbox.addEventListener(event, () => {
            saveInbox.hidden = true;
        });
        saveInbox.addEventListener('click', () => {
            if (!inbox.checkValidity()) return;
            const lines = ['Tuesday morning, IST', 'Fictional virtual assistant practice', inbox.querySelector('output').textContent];
            for (const question of inbox.querySelectorAll('fieldset')) {
                lines.push(question.querySelector('legend').textContent,
                    'My action - '+question.querySelector(':checked').closest('label').textContent.trim(),
                    'Review - '+question.querySelector('small').textContent);
            }
            download('morning-decisions',lines.join('\n\n'));
        });
    }

    const planner = document.getElementById('va-hours');
    if (planner) {
        const fields = planner.elements;
        const letter = planner.querySelector('[data-letter]');
        const draft = letter.querySelector('textarea');
        const IST = 330;
        fields.day.defaultValue = new Date(Date.now()+IST*60000).toISOString().slice(0,10);
        const minute = field => field.valueAsNumber/60000;
        const format = zone => new Intl.DateTimeFormat('en-GB',{
            timeZone:zone,weekday:'short',day:'numeric',month:'short',year:'numeric',
            hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'
        });
        const revision = letter.querySelector('[data-revision]');
        const proposed = revision.querySelector('textarea');
        const notice = letter.querySelector('[data-notice]');
        let previous = '';
        const edited = () => draft.value !== previous;
        function accept() {
            draft.value = previous = proposed.value;
            revision.hidden = true;
            notice.textContent = '';
        }
        revision.querySelector('button').addEventListener('click', () => {
            if (confirm('Replace your edited letter with the new suggestion?')) accept();
        });
        planner.addEventListener('input', e => {
            if (letter.contains(e.target)) return;
            clear(planner);
            revision.hidden = true;
            if (edited()) {
                letter.hidden = false;
                notice.textContent = 'Your edits are safe. Compare hours to see an updated suggestion.';
            }
        });
        planner.addEventListener('reset', e => {
            if (edited() && !confirm('Clear your edited application and reset the hours?')) {
                e.preventDefault();
                return;
            }
            previous = '';
            revision.hidden = true;
            clear(planner);
        });
        planner.addEventListener('submit', e => {
            e.preventDefault();
            const start = minute(fields.start), end = minute(fields.end);
            const duration = (minute(fields.until)-minute(fields.from)+1440)%1440;
            if (!duration || start === end) {
                report(planner,false,'Choose distinct start and finish times',['Set a window shorter than 24 hours for each side.']);
                return;
            }
            const base = fields.day.valueAsNumber+(minute(fields.from)-IST)*60000;
            const at = m => base + m*60000;
            const local = format(fields.zone.value);
            const india = format('Asia/Kolkata');
            const city = fields.zone.selectedOptions[0].textContent;
            const clock = new Intl.DateTimeFormat('en-GB',{timeZone:fields.zone.value,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
            // Walk actual elapsed minutes, including skipped or repeated hours on a clock change.
            const spans = [];
            let overlap = 0;
            for (let m=0; m<duration; m++) {
                const [h,min] = clock.format(at(m)).split(':').map(Number);
                const time = h*60+min;
                if (start < end ? time >= start && time < end : time >= start || time < end) {
                    overlap++;
                    if (spans.at(-1)?.[1] === m) spans.at(-1)[1] = m+1;
                    else spans.push([m,m+1]);
                }
            }
            const range = (fmt,a,b) => fmt.format(at(a)) + ' to ' + fmt.format(at(b));
            const slot = range(local,0,duration);
            const shared = spans.map(([a,b]) => range(india,a,b));
            report(planner,overlap > 0,overlap + ' min of shared time',[
                'Your ' + duration + ' minutes in ' + city + ' time run from ' + slot + '.',
                shared.length ? 'Shared time in India: ' + shared.join(' and ') + '.' : 'No shared time. Ask whether the client accepts work delivered for later review.',
                'Confirm the dates and required working days before agreeing to a recurring shift.'
            ]);
            proposed.value = 'Hello,\n\nI am applying for the virtual assistant role. I am available from ' +
                range(india,0,duration) + ' in India (' + slot + ' in ' + city + ').\n\n' +
                (overlap ? 'I can cover ' + overlap + ' minutes of your requested window. Would that work for your inbox checks?'
                        : 'My hours fall outside your live shift. Would you consider a written handover for your next working day?') +
                '\n\nI can prepare a sample with a priority list, a proposed meeting slot and replies awaiting approval. Which messages may I send independently, and who signs off on calendar changes?\n\nThank you,\n[Your name]';
            if (edited()) {
                revision.hidden = false;
                notice.textContent = 'Your draft is unchanged. Check the new dates and hours before sending.';
            } else accept();
            letter.hidden = false;
            finish(planner);
        });
        letter.querySelector('[data-save]').addEventListener('click', () => {
            if (draft.value.trim()) download('assistant-application',draft.value);
        });
    }
})();
