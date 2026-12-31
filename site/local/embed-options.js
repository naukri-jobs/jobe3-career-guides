(() => {
    const q = new URLSearchParams(location.search);
    const data = document.documentElement.dataset;
    data.theme = q.get('theme') === 'dark' ? 'dark' : 'light';
    data.layout = q.get('layout') === 'compact' ? 'compact' : 'full';
    const color = q.get('color');
    data.tone = ['teal', 'rust', 'blue', 'plum'].includes(color) ? color : 'rust';
})();
