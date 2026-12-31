(() => {
  const panel = document.querySelector('#two-hour-plan form');
  if (!panel) return;
  const find = selector => panel.querySelector(selector);
  const presets = [...panel.querySelectorAll('[data-minutes]')];
  const {budget, targetTasks, pace, setup, review, first, divider} = panel.elements;
  const inputs = [budget, targetTasks, pace, first, setup, review];
  const results = find('.ss-output');
  const comparison = find('[data-comparison]');
  const verdict = find('#ss-verdict');
  const advice = find('[data-advice]');
  const message = find('[data-message]');
  const status = find('.ss-message small');
  const error = find('#ss-error');
  const compare = find('[type=submit]');
  const suggestion = find('[data-suggestion]');
  const minute = n => n.toLocaleString('en-IN') + ' min';
  const time = n => {
    const hours = Math.floor(n / 60);
    const rest = n % 60;
    return [hours && hours + (hours === 1 ? ' hour' : ' hours'), rest && rest + (rest === 1 ? ' minute' : ' minutes')].filter(Boolean).join(' ');
  };
  const tasks = n => n.toLocaleString('en-IN') + (n === 1 ? ' task' : ' tasks');
  // The native number step check tolerates tiny fractions. All inputs here count whole units.
  const valid = field => field.validity.valid && Number.isInteger(field.valueAsNumber);
  const completed = () => panel.dispatchEvent(new CustomEvent('practice-finish', {bubbles: true}));
  let revision = 0;

  function equalSplit() {
    if (valid(budget)) first.value = Math.ceil(budget.valueAsNumber / 2);
  }

  function validate() {
    const total = budget.valueAsNumber;
    const split = first.valueAsNumber;
    first.max = divider.max = valid(budget) ? total - 1 : 1439;
    divider.disabled = !valid(budget) || total === 2;
    if (valid(budget) && valid(first)) {
      divider.value = split;
      const division = minute(split) + ' + ' + minute(total - split);
      find('[data-split]').textContent = division;
      divider.setAttribute('aria-valuetext', division);
    } else {
      find('[data-split]').textContent = 'Check the minutes';
      divider.removeAttribute('aria-valuetext');
    }
    find('[data-overhead]').textContent = valid(setup) && valid(review)
      ? minute(setup.valueAsNumber + review.valueAsNumber) + ' per block' : 'Check the times';
    for (const button of presets) {
      button.setAttribute('aria-pressed', String(total === Number(button.dataset.minutes)));
    }
    const invalid = inputs.find(field => !valid(field));
    for (const field of inputs) {
      field.setAttribute('aria-invalid', String(!valid(field)));
      if (field === invalid) field.setAttribute('aria-describedby', error.id);
      else field.removeAttribute('aria-describedby');
    }
    error.hidden = !invalid;
    if (invalid) {
      error.textContent = invalid === first && total === 2
        ? 'Enter 1 minute for each block or increase your total time.'
        : 'For ' + invalid.labels[0].textContent.toLowerCase() + ', enter a whole number from ' +
          invalid.min + ' to ' + invalid.max + '.';
    }
    return invalid;
  }

  function showCapacity(type, blocks, goal, each, reserve) {
    // Partial tasks cannot carry over between sessions.
    const counts = blocks.map(minutes => Math.max(0, Math.floor((minutes - reserve) / each)));
    const total = counts.reduce((sum, count) => sum + count, 0);
    const enough = total >= goal && counts.every(count => count > 0);
    const card = find('[data-plan="' + type + '"]');
    card.dataset.fits = String(enough);
    card.querySelector('b').textContent = tasks(total);
    card.querySelector('.ss-bar span').style.width = Math.min(total / goal, 1) * 100 + '%';
    const detail = blocks.map((minutes, i) => counts[i] + ' in ' + minute(minutes)).join(' + ');
    const difference = total < goal ? (goal - total) + ' short' :
      !enough ? 'One block too short' : total === goal ? 'Target met' : (total - goal) + ' above target';
    card.querySelector('p').textContent = detail + ' · ' + difference;
    return total;
  }

  function refresh() {
    revision++;
    compare.textContent = 'Compare schedules →';
    suggestion.hidden = true;
    status.textContent = '';
    const invalid = validate();
    comparison.hidden = Boolean(invalid);
    if (invalid) {
      verdict.textContent = 'Check your inputs';
      advice.textContent = error.textContent;
      message.textContent = '';
      return invalid;
    }
    const [total, goal, each, split, prep, buffer] = inputs.map(field => field.valueAsNumber);
    const reserve = prep + buffer;
    const minimum = goal * each + reserve;
    const single = showCapacity('single', [total], goal, each, reserve);
    const divided = showCapacity('split', [split, total - split], goal, each, reserve);
    const request = 'Hello, I have ' + time(total) + ' available per day. ';
    let next;
    if (single < goal) {
      verdict.textContent = 'Neither schedule fits';
      next = minimum > Number(budget.max) ? 'That exceeds 24 hours.' : 'You need ' + minute(minimum - total) + ' more.';
      if (single) next += ' Ask for a target of ' + tasks(single) + ' instead.';
      else if (each + reserve > Number(budget.max)) next += ' Even one task exceeds a day. Check the minutes entered.';
      else next += ' Allow at least ' + minute(each + reserve) + ' to finish one task.';
      message.textContent = request + (single ? 'Could we set the daily target at ' + tasks(single) +
        ', including setup and review time?' : 'Could we adjust the shift length or the time allowed for setup and review?');
    } else if (divided < goal || Math.min(split, total - split) < each + reserve) {
      verdict.textContent = 'One block fits your target';
      const splitMinimum = minimum + reserve;
      if (goal === 1) next = 'A single task only needs one block.';
      else if (splitMinimum > Number(budget.max)) next = 'Two blocks would need ' + minute(splitMinimum) + ', more than a full day.';
      else {
        next = total < splitMinimum
          ? 'A split day would need at least ' + minute(splitMinimum) + ' with setup and checks twice.'
          : 'Move the split to finish whole tasks in both blocks.';
        const mins = Math.max(total, splitMinimum);
        // Keep the two blocks as balanced as possible while completing whole tasks.
        const part = Math.min(Math.floor(mins / 2), mins - Math.ceil(goal / 2) * each - reserve);
        suggestion.textContent = 'Try ' + minute(mins) + ' split ' + part + ' + ' + (mins - part) + ' →';
        suggestion.dataset.budget = mins;
        suggestion.dataset.first = part;
        suggestion.hidden = false;
      }
      message.textContent = request + 'Can I complete ' + tasks(goal) + ' in one uninterrupted block, including setup and review?';
    } else {
      verdict.textContent = 'Both schedules fit';
      if (goal === 1) {
        next = 'Either block is long enough. Finish the task in one sitting.';
        message.textContent = request + 'May I set aside ' + time(minimum) + ' in one sitting to finish one task, including setup and review?';
      } else {
        next = 'The split schedule also works if the employer allows a break.';
        message.textContent = request + 'Could I work in blocks of ' + time(split) +
          ' and ' + time(total - split) + ' to finish ' + tasks(goal) + ', including setup and review?';
      }
    }
    advice.textContent = 'Minimum for ' + tasks(goal) + ' in one block: ' + minute(minimum) +
      ' (' + goal + ' × ' + each + ' + ' + reserve + '). ' + next;
  }

  document.querySelector('[data-example-split]')?.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    // Reproduce the 15-record worked example, including its per-session allowances.
    [160, 15, 8, 76, 10, 10].forEach((value, i) => {inputs[i].value = value;});
    refresh();
  });
  suggestion.addEventListener('click', () => {
    budget.value = suggestion.dataset.budget;
    first.value = suggestion.dataset.first;
    refresh();
    results.focus({preventScroll: true});
    results.scrollIntoView({block: 'nearest'});
  });
  for (const button of presets) {
    button.addEventListener('click', () => {
      budget.value = button.dataset.minutes;
      equalSplit();
      refresh();
    });
  }
  panel.addEventListener('input', e => {
    if (e.target === budget) equalSplit();
    if (e.target === divider) first.value = divider.value;
    refresh();
  });
  panel.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = refresh();
    if (invalid) {
      const group = invalid.closest('details');
      if (group) group.open = true;
      invalid.focus();
      return;
    }
    completed();
    compare.textContent = 'Schedules compared ✓';
    results.focus({preventScroll: true});
    results.scrollIntoView({block: 'nearest'});
  });
  panel.addEventListener('reset', () => {
    revision++;
    find('details').open = false;
    // Reset is dispatched before the browser restores default field values.
    setTimeout(refresh, 0);
  });
  find('[data-copy]').addEventListener('click', async () => {
    if (comparison.hidden) return;
    const copy = ++revision;
    status.textContent = '';
    try {
      await navigator.clipboard.writeText(message.textContent);
      if (copy !== revision) return;
      status.textContent = 'Copied. Review the message before sending.';
      completed();
    } catch {
      if (copy !== revision) return;
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(message);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Choose Copy from the text menu or use your keyboard.';
    }
  });
  window.addEventListener('pageshow', refresh);
  refresh();
  panel.hidden = false;
})();
