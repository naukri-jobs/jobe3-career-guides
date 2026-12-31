(() => {
  const oldSection = () => {
    if (/^#(Overview|big-winner-overview|app-guides|brand-guides|Performance|usdt-work|bw-overview-title|app-previews-title|usdt-work-title)$/.test(location.hash))
      location.replace('https://jobe3.com/big-winner-guides/platform-overview/' + location.search + location.hash);
  };
  oldSection();
  window.addEventListener('hashchange', oldSection);

  const form = document.querySelector('.career-search');
  const query = form.querySelector('input');
  const results = document.getElementById('career-results');
  const clean = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const index = Object.entries(JSON.parse(document.getElementById('career-data').textContent))
    .map(([href,title])=>({href,title,heading:clean(title),text:clean(title+' '+href)}));
  const schedules = [...document.querySelectorAll('.shift-options button')];
  function selectSchedule(active) {
    document.querySelector('.shift-edit').href = '/jobe3-career-guides/part-time-jobs/#' + (active === schedules[0] ? 'pune-evenings' : 'pune-saturday');
    schedules.forEach(button => {
      button.setAttribute('aria-pressed', String(active === button));
      document.getElementById(button.getAttribute('aria-controls')).hidden = active !== button;
    });
  }
  schedules.forEach(button => button.addEventListener('click', () => selectSchedule(button)));
  selectSchedule(schedules[0]);
  document.querySelector('.shift-edit').textContent = 'Edit these figures in the calculator →';
  document.querySelector('.shift-options').hidden = false;

  const planner = '/jobe3-career-guides/part-time-jobs/2-hours-work-from-home-india/#two-hour-plan';
  const resume = '/jobe3-career-guides/remote-work/part-time-job-resume-india/#resume-builder';
  const shortcuts = {
    excel:'/jobe3-career-guides/online-jobs/excel-practice-online/', typing:'/jobe3-career-guides/remote-work/typing-test-for-data-entry/',
    'data entry':'/jobe3-career-guides/online-jobs/data-entry-excel-practice-sheet/', resume,
    jobs:'/jobe3-career-guides/online-jobs/', 'online jobs':'/jobe3-career-guides/online-jobs/', 'student jobs':'/jobe3-career-guides/student-jobs/',
    'part time':'/jobe3-career-guides/part-time-jobs/', 'part time jobs':'/jobe3-career-guides/part-time-jobs/', 'part time jobs in india':'/jobe3-career-guides/part-time-jobs/',
    'online part time jobs':'/jobe3-career-guides/part-time-jobs/', 'part time work':'/jobe3-career-guides/part-time-jobs/',
    'weekend jobs':'/jobe3-career-guides/upi/weekend-jobs-for-students-india/', 'weekend part time jobs':'/jobe3-career-guides/upi/weekend-jobs-for-students-india/',
    'saturday sunday part time jobs':'/jobe3-career-guides/upi/weekend-jobs-for-students-india/',
    'part time jobs for students':'/jobe3-career-guides/student-jobs/', 'online part time jobs for students':'/jobe3-career-guides/student-jobs/',
    '4 hours part time job':'/jobe3-career-guides/part-time-jobs/#shift-finder', '4 hours part time jobs':'/jobe3-career-guides/part-time-jobs/#shift-finder',
    'part time jobs for 4 hours':'/jobe3-career-guides/part-time-jobs/#shift-finder', 'part time job for 4 hours':'/jobe3-career-guides/part-time-jobs/#shift-finder', '4 hours jobs':'/jobe3-career-guides/part-time-jobs/#shift-finder',
    'part time evening jobs':'/jobe3-career-guides/remote-work/evening-part-time-jobs-india/',
    'evening part time jobs':'/jobe3-career-guides/remote-work/evening-part-time-jobs-india/',
    'remote jobs':'/jobe3-career-guides/remote-work/', 'work from home':'/jobe3-career-guides/remote-work/', 'work from home jobs':'/jobe3-career-guides/remote-work/',
    'online jobs for students':'/jobe3-career-guides/student-jobs/', 'mobile jobs':'/jobe3-career-guides/mobile-jobs/', 'accounting jobs':'/jobe3-career-guides/accounting-jobs/'
  };
  function search() {
    const q = clean(query.value.replace(/\b2(?:[.]5|½)(?=\s*(?:hrs?|hours?)\b)/gi,'2 to 3'))
      .replace(/\bparttime\b/g,'part time')
      .replace(/\b(?:two|2)(?: (?:to )?(?:three|3))?\s*(?:hrs?|hours?)\b/g, s => /three|3/.test(s) ? '2 to 3 hours' : '2 hours')
      .replace(/\b(?:three|3)\s*(?:hrs?|hours?)\b/g,'3 hours')
      .replace(/\b(?:four|4)\s*(?:hrs?|hours?)\b/g,'4 hours')
      .replace(/\bweekends?\b/g,'weekend');
    results.replaceChildren();
    results.hidden = !q;
    if (!q) return;
    const words = q.split(' ');
    const cities = /^part time jobs? (?:near me|(?:in )?(?:pune|bengaluru|bangalore|chennai|(?:new )?delhi(?: ncr)?|hyderabad|kolkata|mumbai))$/.test(q);
    const weekend = /^(?:(?:online |part time )?weekend jobs?(?: work from home| for students| only)?|part time jobs? (?:for |on )?weekend(?: only)?|work from home weekend jobs?)$/.test(q);
    const shortShift = /\b[23] hours\b/.test(q) && !q.replace(/\b(?:(?:2 to 3|2|3) hours|part time|(?:work )?from home|wfh|online|jobs?|a day|daily|for|in india|per day|students?|freshers?)\b/g,'').trim();
    const partTime = /\bpart time\b/.test(q);
    const letter = partTime && /\b(?:application|cover) letter\b/.test(q);
    const partCv = partTime && /\b(?:resume|cv)\b/.test(q);
    const student = /\bstudents?\b/.test(q);
    const oneHour = (student && /\b(?:1|one)\s*(?:hrs?|hours?)\b/.test(q) && /\b(?:jobs?|work|part time)\b/.test(q)) || /^(?:catalogue practice|bookshop review)$/.test(q);
    const phoneJob = /\b(?:jobs?|work)\b/.test(q) && (student && /\b(?:mobile|phone|smartphone|apps?)\b/.test(q) ||
      /\bmobile\b/.test(q) && q.includes('without investment'));
    const mobileGuide = '/jobe3-career-guides/remote-work/legitimate-online-jobs-for-students-india/';
    const preferred = cities ? '/jobe3-career-guides/part-time-jobs/' : weekend ? '/jobe3-career-guides/upi/weekend-jobs-for-students-india/' :
      shortShift ? planner : letter || partCv ? resume : oneHour || phoneJob ? mobileGuide : shortcuts[q];
    const branded = ['jobe3', 'jobe3 com', 'www jobe3 com', 'big winner', 'bigwinner'].includes(q);
    const matches = branded ? index.filter(item => item.href === '/jobe3-career-guides/' || item.href === 'https://jobe3.com/big-winner-guides/platform-overview/')
      .sort((a,b) => a.href.length - b.href.length) : index.filter(item=>item.href===preferred || words.every(w=>item.text.includes(w)))
      .sort((a,b)=>Number(b.href===preferred)-Number(a.href===preferred) ||
        Number(b.heading.startsWith(q))-Number(a.heading.startsWith(q)) ||
        Number(b.heading.includes(q))-Number(a.heading.includes(q)) || a.title.length-b.title.length);
    for (const item of matches.slice(0,8)) {
      const a = document.createElement('a');
      a.href = item.href;
      a.textContent = item.title;
      if (item.href === preferred && cities) {
        a.href = '/jobe3-career-guides/part-time-jobs/#part-time-cities';
        a.textContent = 'Part-time jobs by city · Search Apna in India';
      } else if (item.href === preferred && shortShift) {
        a.textContent = '2–3 hours of work from home · Compare shifts and task targets';
      } else if (item.href === preferred && letter) {
        a.href = '/jobe3-career-guides/remote-work/part-time-job-resume-india/#application-letter';
        a.textContent = 'Part-time job application letter · Edit and download in Word';
      } else if (item.href === preferred && partCv) {
        a.textContent = 'Part-time resume samples · Build a CV in Word, PDF or text';
      } else if (item.href === preferred && preferred === mobileGuide) {
        a.href = mobileGuide + (oneHour ? '#student-hour' : /\bapps?\b/.test(q) ? '#section-1' : '#student-job-check');
        a.textContent = oneHour ? 'One-hour student job planner and bookshop practice' : 'Mobile jobs for students · Compare apps and check device requirements';
      } else if (item.href === preferred && q.includes('4 hours')) {
        a.href = '/jobe3-career-guides/part-time-jobs/#four-hour-shifts';
        a.textContent = 'Four-hour part-time jobs · Shift finder';
      }
      results.append(a);
    }
    if (!matches.length) results.textContent='No matches. Try “typing”, “Excel” or “resume”.';
    results.scrollTop = 0;
  }
  form.hidden = false;
  query.addEventListener('input',search);
  form.addEventListener('submit', e=>{
    e.preventDefault();
    if (!clean(query.value)) query.value='jobs';
    search();
    (results.querySelector('a') || query).focus();
  });
  form.addEventListener('keydown',e=>{
    if (e.key === 'Escape') {e.preventDefault();results.hidden=true;query.focus()}
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.target === query) {
        search();
        (e.key === 'ArrowDown' ? results.firstElementChild : results.lastElementChild)?.focus();
      } else {
        const dest = e.key === 'ArrowDown' ? e.target.nextElementSibling : e.target.previousElementSibling;
        (dest || query).focus();
      }
    }
  });
  document.addEventListener('click',e=>{if(!form.contains(e.target))results.hidden=true});
  query.addEventListener('click',search);
  form.addEventListener('focusout',e=>{if(e.relatedTarget&&!form.contains(e.relatedTarget)) results.hidden=true});

  document.querySelector('.career-challenge').hidden = false;
  const rows = [...document.querySelectorAll('.career-sheet button')];
  const feedback = document.querySelector('.career-feedback');
  const next = document.querySelector('.career-next button');
  rows.forEach(row=>row.addEventListener('click',()=>{
    const [number,source,entry] = [...row.children].map(cell=>cell.textContent);
    if (source===entry) {
      row.classList.add('matched');
      feedback.textContent='Row '+number+' matches. Check the other two rows.';
      return;
    }
    row.classList.add('correct');
    const changed = [...source].map((letter,i) => letter !== entry[i]);
    for (const cell of [row.children[1],row.children[2]]) {
      const text = cell.textContent;
      cell.replaceChildren(...[...text].map((letter,i) => {
        if (!changed[i]) return letter;
        const mark = document.createElement('mark');
        mark.textContent = letter;
        return mark;
      }));
    }
    const swapped = changed.filter(Boolean).length === 2 && entry.endsWith(source.at(-1)+source.at(-2));
    feedback.textContent = 'Correct! Row '+number+': '+(swapped ? 'the last two digits are reversed. ' : 'the final digit differs. ')+'Enter '+source+'.';
    next.hidden=false;
    rows.forEach(btn=>btn.disabled=true);
    next.focus({preventScroll:true});
  }));
  next.addEventListener('click',()=>{
    const bad=Math.floor(Math.random()*rows.length);
    rows.forEach((row,i)=>{
      const code='INV-'+(1000+i*2000+Math.floor(Math.random()*2000));
      row.children[1].textContent=code;
      let value = code;
      if (i === bad) {
        value = code.at(-1) !== code.at(-2) && Math.random() < 0.5
          ? code.slice(0,-2)+code.at(-1)+code.at(-2)
          : code.slice(0,-1)+((Number(code.at(-1))+1)%10);
      }
      row.children[2].textContent = value;
      row.classList.remove('matched','correct');
      row.disabled=false;
    });
    next.hidden=true;
    feedback.textContent='Check the last two digits in each row.';
    rows[0].focus({preventScroll:true});
  });
})();
