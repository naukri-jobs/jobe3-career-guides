(() => {
  const outline = document.querySelector('.jobe-outline');
  if (outline) {
    const list = outline.querySelector('ul');
    const title = outline.querySelector('strong');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'guide-toggle';
    list.id = 'guide-section-list';
    toggle.setAttribute('aria-controls', list.id);
    title.after(toggle);
    const small = matchMedia('(max-width: 700px)');
    function expand(open) {
      list.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.textContent = open ? 'Hide sections' : 'Show sections (' + list.children.length + ')';
    }
    function layout() {
      toggle.hidden = !small.matches;
      title.hidden = small.matches;
      expand(!small.matches);
    }
    layout();
    small.addEventListener('change', layout);
    toggle.addEventListener('click', () => expand(list.hidden));
  }
  const box = document.querySelector('[data-account-practice]');
  if (!box) return;
  const jump = document.querySelector('.practice-jump');
  if (jump) jump.hidden = false;
  const save = box.querySelector('[data-save]');
  const difference = box.querySelector('[data-difference]');
  let saved = null;
  const inputs = [...box.querySelectorAll('input')];
  const result = box.querySelector('output');
  const money = new Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'});
  function update() {
    if (save) {
      save.disabled = true;
      difference.textContent = saved ? saved.description : '';
    }
    if (inputs.some(el => !el.validity.valid)) {
      result.textContent = 'Enter a non-negative fee and extra hours, and at least 0.01 regular hours per week.';
      return;
    }
    const [a,b,c] = inputs.map(el => el.valueAsNumber);
    if (box.dataset.accountPractice === 'pay') {
      const hours = Math.round((b * 4 + c) * 100) / 100;
      if (hours > 4 * 7 * 24) {
        result.textContent = 'Four weeks contain only 672 hours. Check your weekly and extra hours.';
        return;
      }
      result.textContent = money.format(a / hours) + ' per hour for ' + Number(hours.toFixed(2)) + ' hours over four weeks.';
      save.disabled = false;
      if (saved) {
        const delta = Math.round(a / hours * 100) - Math.round(saved.rate * 100);
        difference.textContent = saved.description + (delta === 0 ? ' Same hourly rate.' :
          ' Current offer pays ' + money.format(Math.abs(delta) / 100) + (delta > 0 ? ' more' : ' less') + ' per hour.');
      }
      return {rate: a / hours, description: 'Saved offer: ' + money.format(a) + ' for ' + hours + ' hours (' + money.format(a / hours) + '/hour).'};
    } else {
      const hints = [];
      if (a !== 13300) hints.push('Ledger: include the issued cheque, but leave the missing fee out for now.');
      if (b !== 14050) hints.push('Bank: deduct the service fee. The cheque has not cleared.');
      if (c !== 13150) hints.push('Adjusted balance: subtract the fee from the ledger or the cheque from the bank.');
      result.textContent = hints.join(' ') || 'Correct. Both sides reconcile to ' + money.format(c) + '. Keep P22 on the outstanding list.';
    }
  }
  const pay = box.dataset.accountPractice === 'pay';
  if (pay) {
    save.addEventListener('click', () => {
      const current = update();
      if (!current) return;
      saved = current;
      difference.textContent = current.description + ' Enter the second offer above.';
      inputs[0].focus();
    });
    box.addEventListener('input', update);
    update();
  } else {
    box.addEventListener('input', () => {result.textContent = '';});
    box.querySelector('[data-check]').addEventListener('click', () => {
      const invalid = inputs.find(el => !el.reportValidity());
      if (!invalid) update();
    });
  }
  box.querySelector('[data-reset]').addEventListener('click', () => {
    saved = null;
    inputs.forEach(el => {el.value = el.defaultValue;});
    result.textContent = '';
    if (pay) update();
  });
  box.hidden = false;
})();
