(() => {
  const url = new URL(location.href), keys = ["ap-review", "attendance-sheet", "data-entry", "email-reply", "excel-basics", "excel-sheet", "excel-shortcuts", "indian-english-typing-test", "mis-variance", "operator-desk", "percentage-calculator", "pivot-table", "proofreading", "resume-builder", "sumif-vs-sumifs", "typing-test", "vlookup-practice", "xlookup-vs-vlookup"];
  const file = keys.find(k => url.pathname === '/jobe3-career-guides/settings/'+k+'.html');
  const requested = url.searchParams.getAll('tool').pop();
  const key = keys.includes(requested) ? requested : file;
  if (!key) return;
  url.searchParams.set('tool', key);
  if (file && file === key) {
    url.pathname = '/jobe3-career-guides/embed-tools/';
    history.replaceState(null, '', url);
  } else if (file || document.currentScript.hasAttribute('data-gallery')) {
    url.pathname = '/jobe3-career-guides/settings/'+key+'.html';
    location.replace(url);
  }
})();
