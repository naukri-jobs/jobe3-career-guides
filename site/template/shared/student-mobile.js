(() => {
  'use strict';
  const guide = document.querySelector('.sm-guide');
  if (!guide) return;
  const check = guide.querySelector('#student-job-check');
  const form = check.querySelector('form');
  const result = check.querySelector('.sm-result');
  const save = result.querySelector('a[download]');
  const fields = form.elements;
  const stages = {
    apply:'submit my application', interview:'attend the interview', assessment:'take the skills test',
    train:'finish training', work:'do the daily work', send:'upload the final file'
  };
  const briefs = {
    custom: ['Use one listing at a time. Leave anything the advert does not cover as “Not confirmed”.', {}, '', 'unknown'],
    interview: ['Sample A · A recruiter accepts a CV and video interview by phone. The advert says nothing about training, shift length or final delivery.',
      {apply:'yes',interview:'yes'}, '', 'unknown'],
    desktop: ['Sample B · Apply on your phone. The company requires a computer for the 40-minute reporting task and upload. No other steps or fees.',
      {apply:'yes',interview:'none',assessment:'none',train:'none',work:'pc',send:'pc'},40,'no'],
    photo: ['Sample C · A 25-minute photo brief accepts phone submission in the app. No extra steps or fees.',
      {apply:'yes',interview:'none',assessment:'none',train:'none',work:'yes',send:'yes'},25,'no'],
    catalogue: ['Sample D · A seller accepts phone edits for a 35-minute catalogue batch. Training and file delivery are unclear. No fee.',
      {apply:'yes',interview:'none',assessment:'none',work:'yes'},35,'no'],
    support: ['Sample E · Apply by phone. Induction and two-hour live support shifts require a computer. No separate file upload or fee.',
      {apply:'yes',interview:'none',assessment:'none',train:'pc',work:'pc',send:'none'},120,'no']
  };
  function message(panel, text) {
    const box = panel.querySelector('[data-message]');
    box.hidden = !text;
    box.querySelector('textarea').value = text || '';
    box.querySelector('[role=status]').textContent = '';
  }
  guide.querySelectorAll('[data-copy]').forEach(button => {
    const box = button.parentElement;
    const area = box.querySelector('textarea');
    button.addEventListener('click', async () => {
      const value = area.value;
      if (!value || box.hidden) return;
      let note = 'Copied';
      try { await navigator.clipboard.writeText(value); }
      catch {
        if (value !== area.value) return;
        area.focus();
        area.select();
        note = 'Text selected. Use Copy on your device.';
      }
      if (value === area.value) box.querySelector('[role=status]').textContent = note;
    });
  });
  const finish = node => node.dispatchEvent(new CustomEvent('practice-finish', {bubbles:true}));
  function show(panel) {
    panel.focus({preventScroll:true});
    const rect = panel.getBoundingClientRect();
    if (rect.top < 85 || rect.bottom > innerHeight) panel.scrollIntoView({block:'start'});
  }
  const presetButtons = check.querySelectorAll('[data-brief]');
  function display(title, lines, tone, text = '') {
    result.dataset.tone = tone;
    result.querySelector('h3').textContent = title;
    result.querySelector('ul').replaceChildren(...lines.map(line => {
      const li = document.createElement('li');
      li.textContent = line;
      return li;
    }));
    message(result,text);
    if (save.href) URL.revokeObjectURL(save.href);
    save.removeAttribute('href');
    save.hidden = true;
  }
  const minutes = (value, extra = '') => value + extra + (value === 1 ? ' minute' : ' minutes');
  const joinTasks = items => items.length < 3 ? items.join(' and ') : items.slice(0,-1).join(', ')+' and '+items.at(-1);
  function review(submitted) {
    if (fields.risk.value === 'yes') {
      display('Stop here', ['Do not pay, share an OTP or move money for anyone.','Use your placement office or the employer’s independently verified contact to report the request.'], 'stop');
    } else if (!form.querySelector(':invalid')) {
      const missing = [], pc = [], facts = [], ask = [];
      for (const [name,action] of Object.entries(stages)) {
        if (fields[name].value === 'unknown') missing.push(action);
        if (fields[name].value === 'pc') pc.push(action);
      }
      const free = fields.free.valueAsNumber;
      const block = fields.block.valueAsNumber;
      const conflict = !!pc.length || block > free;
      if (pc.length) {
        facts.push('A computer is required to ' + joinTasks(pc) + '.');
        ask.push('Is there an approved way to '+joinTasks(pc)+' on my phone?');
      }
      if (missing.length) {
        const list = missing.length === 6 ? 'every step from applying to delivery' : joinTasks(missing);
        facts.push('Unconfirmed on mobile — ' + list + '.');
        ask.push(missing.length === 6 ? 'Can I use my phone for every step from applying to delivery?' : 'Can I use my phone to ' + list + '?');
      }
      if (!pc.length && !missing.length) facts.push('All required steps accept your phone.');
      if (!block) {
        facts.push('The longest session is unknown.');
        ask.push('How long is the longest uninterrupted session, including training?');
      } else if (block > free) {
        facts.push('You need '+minutes(block-free,' more')+' for a '+block+'-minute session.');
        ask.push('Can I split the work into sessions of '+minutes(free)+' or less?');
      } else facts.push(minutes(block)+' of work. You have '+minutes(free-block)+' free.');
      if (fields.risk.value === 'unknown') {
        facts.push('Check for fees or requests to use your bank account before proceeding.');
        ask.push('Can you confirm there are no fees, deposits or transfers on behalf of others?');
      }
      if (!ask.length) ask.push('Please confirm the deadline, rate and payment date in writing.');
      if (missing.length === 6 && !block && fields.risk.value === 'unknown') {
        display('Choose a brief or enter a requirement', ['Start with any detail the listing gives you, such as the device for the interview or the time needed.'], 'wait');
        if (submitted) show(result);
        return;
      }
      const uncertain = missing.length || !block || fields.risk.value === 'unknown';
      display(conflict ? 'Doesn’t fit your setup' : uncertain ? 'Ask the employer first' : 'Fits the stated requirements',
        facts, conflict ? 'stop' : uncertain ? 'wait' : 'ok',
        'Hello, I have a smartphone and '+minutes(free)+' available at a time. '+ask.join(' '));
    } else {
      display('Check your minutes', ['Use whole minutes from 1 to 1,440. Only the job length can be blank.'],'wait');
      return;
    }
    if (!submitted) return;
    const summary = [...form.querySelectorAll('label')].map(label => {
      const input = label.querySelector('select,input');
      return label.firstChild.textContent.trim()+' — '+(input.selectedOptions?.[0].textContent || input.value || 'Unknown');
    });
    const report = ['Phone-only job check',...summary,'',result.querySelector('h3').textContent,
      ...Array.from(result.querySelectorAll('li'),li=>li.textContent),result.querySelector('textarea').value].join('\n');
    save.href = URL.createObjectURL(new Blob([report], {type:'text/plain;charset=utf-8'}));
    save.hidden = false;
    finish(check);
    show(result);
  }
  // Keep the student's own listing in this tab only while comparing sample briefs.
  let customDraft;
  function loadBrief(key) {
    const restoring = key === 'custom' && customDraft;
    const [note, values, length, risk] = restoring || briefs[key];
    presetButtons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.brief === key)));
    check.querySelector('.sm-brief').textContent = note;
    for (const name of Object.keys(stages)) fields[name].value = values[name] || 'unknown';
    fields.block.value = length;
    fields.risk.value = risk;
    if (key === 'custom' && !restoring) display('Check all six steps', ['A phone interview alone tells you nothing about the work console.', 'Select a brief above or enter your own details. Check the listing to save a text copy.'],'wait');
    else review(false);
  }
  presetButtons.forEach(b => b.addEventListener('click',()=>loadBrief(b.dataset.brief)));
  form.addEventListener('reset',()=>queueMicrotask(()=>{
    customDraft = null;
    loadBrief('custom');
  }));
  form.addEventListener('input',e=>{
    if (e.target.name !== 'free' && check.querySelector('[data-brief][aria-pressed=true]')?.dataset.brief !== 'custom') {
      presetButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.brief==='custom')));
      check.querySelector('.sm-brief').textContent = 'Edited brief · The result now reflects your changes.';
    }
    if (check.querySelector('[data-brief=custom]').getAttribute('aria-pressed') === 'true') {
      const values = Object.fromEntries(Object.keys(stages).map(name => [name,fields[name].value]));
      customDraft = ['Your listing · Compare a sample and return here without losing these details.',values,fields.block.value,fields.risk.value];
    }
    review(false);
  });
  form.addEventListener('submit',e=>{ e.preventDefault(); review(true); });
  loadBrief('custom');

  const hour = guide.querySelector('#student-hour');
  const inputs = [...hour.querySelectorAll('input')];
  const time = hour.querySelector('.sm-result');
  const minuteButtons = hour.querySelectorAll('[data-min]');
  function calculate() {
    const [total,read,pace,upload] = inputs.map(i=>i.valueAsNumber);
    minuteButtons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.min===total)));
    const valid = inputs.every(i=>i.validity.valid);
    const bar = time.querySelector('.sm-bar');
    const key = time.querySelector('.sm-key');
    const advice = time.querySelector('[data-advice]');
    bar.hidden = !valid;
    key.replaceChildren();
    const title = time.querySelector('h3');
    if (!valid) {
      title.textContent = 'Check your minutes';
      advice.textContent = 'Enter whole minutes up to 1,440. Break and row time must each be at least 1 minute. Reading and upload may be zero.';
      return;
    }
    const available = total-read-upload;
    const rows = Math.max(0, Math.floor(available/pace));
    const required = read+5*pace+upload;
    const used = Math.min(rows,5)*pace;
    const spare = Math.max(0,available-used);
    title.textContent = rows===1 ? '1 row fits out of 5' : Math.min(rows,5)+' of 5 rows fit';
    const values = [read,used,upload,spare];
    ['Read','Review','Upload','Spare'].forEach((label,i)=>{
      bar.children[i].style.flexGrow = values[i];
      const span = document.createElement('span');
      span.textContent = label+' '+values[i]+' min';
      key.append(span);
    });
    advice.textContent = 'All five need '+minutes(required)+'. '+(rows>=5 ? (spare ? 'You have '+minutes(spare)+' left for a final check or the walk to class.' : 'You have no time left for delays or the walk to class.') :
      (rows ? 'Agree on a smaller batch first or allow ' : 'Allow ')+minutes(required-total,' more')+'.');
    if (available < 0) {
      bar.hidden = true;
      key.replaceChildren();
      advice.textContent = 'Reading and upload alone take '+minutes(read+upload)+'. You need '+minutes(required)+' for all five rows.';
    }
  }
  minuteButtons.forEach(b=>b.addEventListener('click',()=>{inputs[0].value=b.dataset.min;calculate();}));
  inputs.forEach(i=>i.addEventListener('input',calculate));
  calculate();

  const quiz = hour.querySelector('form');
  const score = quiz.querySelector('.sm-score');
  const answers = {
    atlas:['check','The same code shows ₹450 and ₹540. Ask for the current price before publishing either row.'],
    dictionary:['request','A blank price is unknown. Entering zero would make the item appear free.'],
    notebook:['verify','Two matching rows could be a duplicate or separate entries. Keep both until the seller confirms.']
  };
  function clearFeedback(input) {
    const feedback = quiz.querySelector('#sm-'+input.name);
    feedback.textContent = '';
    feedback.hidden = true;
    input.removeAttribute('aria-invalid');
  }
  function clearScore() {
    score.textContent = '';
    message(quiz,'');
  }
  quiz.addEventListener('reset',()=>{
    quiz.querySelectorAll('select').forEach(clearFeedback);
    clearScore();
  });
  quiz.addEventListener('input',e=>{
    if (!e.target.matches('select')) return;
    clearFeedback(e.target);
    clearScore();
  });
  quiz.addEventListener('submit',e=>{
    e.preventDefault();
    let right = 0;
    let firstError;
    for (const [name,[answer,why]] of Object.entries(answers)) {
      const item = quiz.elements[name];
      const ok = item.value===answer;
      const feedback = quiz.querySelector('#sm-'+name);
      if (ok) right++;
      else firstError ||= item;
      feedback.textContent = (ok?'Correct. ':'Try again. ')+why;
      feedback.dataset.tone = ok?'ok':'stop';
      item.setAttribute('aria-invalid',String(!ok));
      feedback.hidden = false;
    }
    score.textContent = right+' / 3 correct. '+(firstError?'Review the highlighted explanations and try again.':'Your review is ready to share.');
    if (firstError) { show(firstError); return; }
    message(quiz,'Campus bookshop practice sample — I reviewed five rows and kept all source values unchanged.\nPlease confirm the current Atlas price (BK-07), provide the Dictionary price (BK-08) and check whether the Notebook (BK-09) should appear twice.');
    finish(hour);
    show(score);
  });
  guide.querySelectorAll('[data-interactive]').forEach(panel=>panel.hidden=false);
})();
