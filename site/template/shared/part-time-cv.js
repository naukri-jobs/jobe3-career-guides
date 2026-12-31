(() => {
  'use strict';
  const root = document.querySelector('[data-part-cv]');
  if (!root) return;
  const q = selector => root.querySelector(selector);
  const all = selector => Array.from(root.querySelectorAll(selector));
  const fields = all('[data-field]');
  const samples = all('[data-sample]').map(card => Array.from(card.querySelectorAll('dd'), el => el.textContent));
  const radios = all('[name=cv-theme]');
  const pages = q('.pcv-pages'), dialog = q('dialog'), zoom = q('[data-zoom]');
  const letter = q('#pcv-draft'), employer = q('[data-employer]'), sync = q('[data-sync]');
  const info = q('[data-info]'), feedback = all('.pcv-feedback');
  const values = () => fields.map(e => e.value.trim());
  const design = () => radios.findIndex(e => e.checked);
  // A city, a job title or a working pattern can legitimately match the example.
  const exampleEvidence = samples.flatMap(s => [s[1],s[6],...s[7].split('\n')]);
  const sampleData = () => {
    const data = values();
    return exampleEvidence.some(v => data.includes(v) || data[7].includes(v));
  };
  const sentence = s => s && (/[.!?]$/.test(s) ? s : s + '.');
  const draft = () => {
    const [name,contact,,role,edu,shift,skills,work] = values();
    const job = role || '[job title]', who = name || '[your name]';
    const company = employer.value.trim();
    const proof = work ? work.split(/\n+/).map(sentence).join(' ') :
      [edu && 'Education: ' + sentence(edu), skills && 'Relevant skills: ' + sentence(skills)].filter(Boolean).join('\n');
    return ['Subject: Application for ' + job + ' – ' + who,
      'Dear Hiring Manager,',
      'I am applying for the ' + job + ' position' + (company ? ' at ' + company : '') + '.',
      proof || '[Describe a relevant project or skill.]',
      shift ? 'My availability: ' + sentence(shift) : '',
      'Could you confirm the shift timings and the next step in the selection process? Thank you for considering my application.',
      'Kind regards,\n' + who + '\n' + (contact || '[email or phone]')].filter(Boolean).join('\n\n');
  };
  // Only placeholders emitted by the builder are unfinished fields. Job references
  // such as [REF-524] are part of the employer's requested email subject.
  const prompt = /\[(job title|your name|email or phone|describe a relevant project or skill\.)\]/i;
  let base = '', edited = false, revision = 0, renderId = 0, timer, preview;
  const stale = () => edited && base !== draft();
  const hasExamples = () => sampleData() || exampleEvidence.some(v => letter.value.includes(v));
  function syncLetter(replace = false) {
    const next = draft();
    if (replace || !edited || next === letter.value) {
      base = next;
      letter.value = next;
      edited = false;
    }
    sync.textContent = stale() ? 'CV or employer changed. Your edits are safe. Check the letter or rebuild it from the new details.' :
      edited ? 'Manual draft. Future CV edits will leave this text unchanged.' :
      'Updates with your CV until you edit the letter.';
    if (hasExamples()) sync.textContent += ' Replace the sample details before sending.';
    sync.classList.toggle('is-sample', stale() || hasExamples());
  }
  function refresh() {
    revision++;
    root.querySelectorAll('[aria-invalid=true]').forEach(el => el.removeAttribute('aria-invalid'));
    q('[data-cv-warning]')?.remove();
    feedback.forEach(el => el.textContent = '');
  }
  function textResume(data) {
    const [name,contact,city,role,edu,time,skills,work] = data;
    const section = (key, val) => val && key + '\n' + val;
    return [[name,role,[city,contact].filter(Boolean).join(' | ')].filter(Boolean).join('\n'),
      section('AVAILABILITY',time), section('PROJECTS AND EXPERIENCE',work),
      section('SKILLS',skills), section('EDUCATION',edu)].filter(Boolean).join('\n\n');
  }
  function draw(wait = 0) {
    const id = ++renderId, data = values(), empty = !data.some(Boolean), theme = design();
    const example = empty || sampleData();
    clearTimeout(timer);
    zoom.disabled = true;
    preview = null;
    pages.dataset.loading = '';
    info.classList.toggle('is-sample', example);
    info.textContent = 'Preparing preview…';
    timer = setTimeout(async () => {
      try {
        const result = await root.renderCV(empty ? samples[0] : data, theme);
        if (id !== renderId) return;
        preview = result;
        pages.replaceChildren(...result.sheets);
        pages.scrollTop = 0;
        const count = result.sheets.length;
        info.textContent = count + ' A4 page' + (count === 1 ? '' : 's') + ' · ' +
          (empty ? 'Example only. Use a sample or enter your details.' :
          example ? 'Sample details present. Personalise before applying.' : 'Your CV') +
          (result.unicode ? ' · Check special characters before sending.' : '');
        zoom.disabled = false;
      } catch {
        if (id !== renderId) return;
        pages.replaceChildren();
        const fallback = document.createElement('div');
        fallback.style.whiteSpace = 'pre-line';
        fallback.textContent = empty ? 'Enter your details to see a text preview.' : textResume(data);
        pages.append(fallback);
        info.textContent = 'PDF preview unavailable. Try Word or plain text, or reload after saving.';
      } finally {
        if (id === renderId) delete pages.dataset.loading;
      }
    }, wait);
  }
  function updateCV(wait) {
    refresh();
    syncLetter();
    draw(wait);
    const data = values();
    all('[data-sample]').forEach((el,i) => {
      const match = samples[i].every((v,j) => v === data[j]);
      el.classList.toggle('is-active', match);
      el.querySelector('button').textContent = match ? 'Edit sample' : 'Use sample';
    });
    root.dispatchEvent(new Event('cv-updated'));
  }
  const jump = target => {
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'center'});
  };
  function load(index) {
    const data = values(), blank = index === null;
    const next = blank ? fields.map(() => '') : samples[index];
    if (!blank && next.every((v,i) => data[i] === v)) return jump(fields[0]);
    if ((blank || data.some(Boolean) || edited || employer.value.trim()) &&
        !window.confirm(blank ? 'Clear the CV, application letter and WhatsApp drafts?' :
          'Replace the CV and application letter with a fictional example? Your WhatsApp drafts will stay separate.')) return;
    fields.forEach((el,i) => {el.value = next[i]; el.removeAttribute('aria-invalid');});
    employer.value = '';
    edited = false;
    updateCV(0);
    if (blank) root.dispatchEvent(new Event('cv-cleared'));
    jump(fields[0]);
  }
  all('[data-load]').forEach(btn => btn.addEventListener('click', () => load(Number(btn.dataset.load))));
  q('[data-clear-cv]').addEventListener('click', () => load(null));
  fields.forEach(el => el.addEventListener('input', () => {
    updateCV(180);
  }));
  radios.forEach(el => el.addEventListener('change', () => {refresh(); draw();}));
  employer.addEventListener('input', () => {refresh(); syncLetter();});
  letter.addEventListener('input', () => {
    refresh();
    edited = letter.value !== base;
    syncLetter();
  });
  q('[data-rebuild]').addEventListener('click', () => {
    if (edited && !window.confirm('Replace your edited letter with a fresh draft from your CV?')) return;
    refresh();
    syncLetter(true);
  });
  zoom.addEventListener('click', () => {
    if (!preview) return;
    q('dialog strong').textContent = radios[design()].value + (values().some(Boolean) ? ' · Your preview' : ' · Sample');
    q('[data-large]').replaceChildren(...preview.sheets.map(sheet => {
      const clone = sheet.cloneNode();
      clone.getContext('2d').drawImage(sheet,0,0);
      return clone;
    }));
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  q('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => q('[data-large]').replaceChildren());

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.download = name;
    anchor.href = url;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function copy(text) {
    try {await navigator.clipboard.writeText(text); return true;}
    catch {
      if (letter.value.trim() !== text) return false;
      letter.focus();
      letter.select();
      try {return document.execCommand('copy');} catch {return false;}
    }
  }
  async function exportFile(button) {
    const action = button.dataset.action;
    const isLetter = ['letter','plain','copy'].includes(action);
    const status = feedback[isLetter ? 1 : 0];
    const data = values(), body = isLetter ? letter.value.trim() : textResume(data), seq = revision;
    const example = isLetter ? hasExamples() : sampleData();
    status.classList.remove('is-ok');
    if (!isLetter || !edited) {
      const missing = [0,1,3].find(i => !data[i]) ?? (data[4] || data[6] || data[7] ? -1 : 6);
      if (missing !== -1) {
        const warning = missing === 6 ? 'Add education, a skill or a project to export.' :
          'Complete the starred fields to export. Start with ' + fields[missing].parentElement.firstChild.textContent.trim().replace(' *','').toLowerCase() + '.';
        fields[missing].setAttribute('aria-invalid','true');
        const inline = q('[data-cv-warning]') || document.createElement('small');
        inline.dataset.cvWarning = '';
        inline.textContent = warning;
        fields[missing].after(inline);
        status.textContent = warning;
        jump(fields[missing]);
        return;
      }
    }
    if (isLetter && (!body || prompt.test(body))) {
      status.textContent = 'Finish the letter and replace the sample prompts first.';
      jump(letter);
      return;
    }
    if (isLetter && stale() && !window.confirm('Your details changed. Use the edited letter exactly as shown?')) return;
    const filename = (example ? 'sample-' : '') + (isLetter ? 'application-letter' : 'part-time-resume');
    button.disabled = true;
    try {
      status.textContent = 'Preparing…';
      let file, ext;
      if (action === 'copy') {
        if (!await copy(body)) {
          if (seq === revision) status.textContent = 'Select the letter and use Copy on your device.';
          return;
        }
      } else if (action === 'pdf') {
        const pdf = preview || await root.renderCV(data, design());
        file = new Blob([await pdf.doc.save()],{type:'application/pdf'});
        ext = 'pdf';
      } else if (action === 'text' || action === 'plain') {
        file = new Blob([body], {type:'text/plain;charset=utf-8'});
        ext = 'txt';
      } else {
        file = await window.partTimeWord({fields:data,design:design(),letter:isLetter ? body : ''});
        ext = 'docx';
      }
      if (seq !== revision) return;
      if (file) download(file, filename + '.' + ext);
      root.dispatchEvent(new CustomEvent('practice-finish',{bubbles:true,detail:{format:action}}));
      status.classList.add('is-ok');
      status.textContent = (action === 'copy' ? 'Email copied.' : 'Download started.') +
        (example ? ' Replace the fictional details before applying.' : isLetter ? ' Check the recipient and attach your CV.' : ' Review your details before sharing.');
    } catch {
      if (seq === revision) status.textContent = 'Could not export. Try a text file or copy your work before reloading.';
    } finally {button.disabled = false;}
  }
  all('[data-action]').forEach(button => button.addEventListener('click', () => exportFile(button)));
  root.classList.add('is-ready');
  updateCV(0);
  if (root.renderCV) {
    all('.pcv-mini').forEach(async (node,i) => {
      try {
        const {sheets} = await root.renderCV(samples[0],i);
        node.append(sheets[0]);
      } catch {node.hidden = true;}
    });
  }
})();
