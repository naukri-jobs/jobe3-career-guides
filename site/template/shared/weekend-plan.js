(() => {
  const form = document.querySelector('#weekend-plan form');
  if (!form) return;
  const result = form.querySelector('.wk-result');
  const heading = result.querySelector('h3');
  const times = result.querySelector('dl');
  const details = result.querySelector('p');
  const draft = result.querySelector('.wk-message');
  const fields = form.elements;
  const days = ['', 'Saturday', 'Sunday', 'Saturday and Sunday'];
  const minutes = field => field.valueAsNumber / 60000;
  const clock = t => {
    const m = ((t % 1440) + 1440) % 1440;
    const pad = n => String(n).padStart(2, '0');
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60) +
      (t < 0 ? ' (previous day)' : t >= 1440 ? ' (next day)' : '');
  };
  function invalid(text) {
    result.dataset.state = 'warning';
    heading.textContent = 'Check the times';
    details.textContent = text;
    times.hidden = draft.hidden = true;
    return false;
  }
  function refresh() {
    draft.querySelector('[data-copy-status]').textContent = '';
    const from = minutes(fields.from);
    const by = minutes(fields.by);
    const start = minutes(fields.start);
    const end = minutes(fields.end);
    if (![from, by, start, end].every(Number.isInteger)) {
      return invalid('Enter hours and minutes in all four time fields.');
    }
    if (by <= from || end <= start) {
      return invalid('Use a same-day shift. Home by must follow Free from, and Shift ends must follow Report at.');
    }
    if (!fields.travel.validity.valid || !fields.closing.validity.valid) {
      return invalid('Enter whole minutes from 0 to 720 for each journey and closing duties. Use 0 for no travel or no closing duties.');
    }
    const travel = fields.travel.valueAsNumber;
    const closing = fields.closing.valueAsNumber;
    const leave = start - travel;
    const back = end + closing + travel;
    const total = back - leave;
    const required = Number(fields.requiredDays.value);
    const unavailable = required & ~Number(fields.available.value);
    const exam = required & Number(fields.exam.value);
    const training = fields.training.value;
    const conflicts = [];
    const questions = [];
    if (unavailable) conflicts.push('Unavailable on ' + days[unavailable] + '.');
    if (exam) conflicts.push('Exams block ' + days[exam] + '.');
    if (exam || unavailable) {
      const remaining = required & ~(unavailable | exam);
      questions.push(remaining ? 'Could I work on ' + days[remaining] + ' only?' :
        'Could we arrange another date for the shift?');
    }
    if (leave < from) {
      conflicts.push('You would need to leave ' + (from - leave) + ' min too early.');
      questions.push('Can I report later?');
    }
    if (back > by) {
      conflicts.push('You would be home ' + (back - by) + ' min late.');
      questions.push('Can someone take over earlier so I can get home by ' + clock(by) + ' IST?');
    }
    if (training === 'clash') {
      conflicts.push('Training clashes with college.');
      questions.push('Is another training session available?');
    }
    const pending = training === 'unknown';
    result.dataset.state = conflicts.length || pending ? 'warning' : 'ready';
    heading.textContent = conflicts.length ? 'The shift needs a change' : pending ?
      'Confirm training first' : 'Fits your timetable';
    times.hidden = draft.hidden = false;
    const [first, last, duration] = times.querySelectorAll('dd');
    first.textContent = clock(leave);
    last.textContent = clock(back);
    duration.textContent = Math.floor(total / 60) + 'h ' + (total % 60) + 'm';
    if (!conflicts.length) conflicts.push('On ' + days[required] + ' you have ' +
      (leave - from) + ' min before leaving and ' + (by - back) + ' min to spare on return.');
    if (pending) {
      conflicts.push('Training dates are still open.');
      questions.push('When is compulsory training?');
    }
    details.textContent = conflicts.join(' ');
    if (!questions.length) questions.push('Does this include all compulsory meetings and handover?');
    draft.querySelector('p').textContent = 'Hello, I’m checking the ' + days[required] +
      ' shift from ' + clock(start) + ' to ' + clock(end) + ' IST. ' + questions.join(' ') +
      ' Could you confirm the guaranteed pay per shift?';
    return true;
  }
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  form.addEventListener('reset', () => setTimeout(refresh, 0));
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (refresh()) form.dispatchEvent(new CustomEvent('practice-finish', {bubbles: true}));
    result.focus({preventScroll: true});
    result.scrollIntoView({block: 'nearest'});
  });
  refresh();
  form.hidden = false;
})();
