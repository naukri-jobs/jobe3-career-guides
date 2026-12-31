// English word scoring is separate from the character-level feedback in the passage.
(function () {
  'use strict';
  const tokens = s => s.match(/\S+/g) || [];
  function matcher(source, passageLength = 0) {
    const words = tokens(source);
    // One edit outweighs all match bonuses. Among equal edit distances, keep
    // the most correct words (e.g. "one three" after skipping "two").
    const step=words.length+1;
    const rows = [Int32Array.from({length: step}, (_,i)=>i*step)];
    let previous = [];
    return (answer, live = false) => {
      const typed = tokens(answer);
      // Leave a word in progress out of the live accuracy until a space or submission.
      if (live && /\S$/.test(answer) && source !== answer) typed.pop();
      let common = 0;
      while (common < typed.length && typed[common] === previous[common]) common++;
      rows.length = common + 1;
      for (let i = common + 1; i <= typed.length; i++) {
        const row = new Int32Array(step), prev = rows[i-1];
        row[0] = i*step;
        for (let j = 1; j <= words.length; j++) {
          row[j] = Math.min(prev[j]+step, row[j-1]+step, prev[j-1]+(typed[i-1] === words[j-1] ? -1 : step));
        }
        rows.push(row);
      }
      previous = typed;
      // Align to the best prefix, so one skipped word need not spoil a whole answer.
      let i = typed.length, j = Math.min(i, words.length);
      const last = rows[i];
      for (let k=0; k<=words.length; k++) {
        if (last[k]<last[j] || (last[k]===last[j] && Math.abs(k-i)<Math.abs(j-i))) j=k;
      }
      let correct = 0;
      const review = [];
      // Track coverage separately from gross speed. Typing more on a later
      // copy never fills a skipped position in an earlier one.
      const passes = passageLength ? Array.from({length: Math.floor(j / passageLength)},
        () => ({matches:0, skipped:0, changes:0})) : [];
      while (i || j) {
        const pass = passageLength ? passes[Math.floor((j-1)/passageLength)] : null;
        if (i && j && typed[i-1] === words[j-1]) {
          if (pass) pass.matches++;
          correct++; i--; j--;
        } else if (i && j && rows[i][j] === rows[i-1][j-1]+step) {
          if (pass) pass.changes++;
          review.push(words[--j]); i--;
        } else if (j && rows[i][j] === rows[i][j-1]+step) {
          if (pass) pass.skipped++;
          review.push(words[--j]);
        } else {
          // An extra token has no corresponding missed word to practise.
          i--;
        }
      }
      const result = {total:typed.length, correct, accuracy:typed.length ? 100*correct/typed.length : 0,
        review:[...new Set(review.reverse())]};
      if (passageLength) result.passes = passes;
      return result;
    };
  }
  function penalty(n, full, half) {
    const allowance = n*0.05;
    const errors = Math.max(0, full+half/2-allowance);
    return {allowance, errors, speed:Math.max(0,(n-10*errors)/10)};
  }
  const api = {matcher, penalty, tokens};
  if (typeof module !== 'undefined') module.exports = api;
  if (typeof window !== 'undefined') window.TypingWords = api;
})();
