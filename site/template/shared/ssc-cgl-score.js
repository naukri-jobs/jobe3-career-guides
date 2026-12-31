// Character feedback for this practice paper only. It is not SSC's marking scheme.
(function () {
  'use strict';

  // Row i compares the first i typed characters with every prefix of the paper.
  // Reuse the unchanged prefix even when correcting a word in the middle. The
  // 2,000-character papers need about 8 MB for a complete attempt at 16 bits.
  let paper, previous = '', rows = [];
  function distances(ref, value) {
    if (paper !== ref) {
      paper = ref;
      previous = '';
      const Row = ref.length > 65535 ? Uint32Array : Uint16Array;
      const first = new Row(ref.length + 1);
      for (let j = 1; j <= ref.length; j++) first[j] = j;
      rows = [first];
    }
    let same = 0;
    while (same < value.length && value[same] === previous[same]) same++;
    rows.length = same + 1;
    for (let i = same + 1; i <= value.length; i++) {
      const last = rows[i - 1];
      const Row = i > 65535 || ref.length > 65535 ? Uint32Array : Uint16Array;
      const next = new Row(ref.length + 1);
      next[0] = i;
      const key = value[i - 1];
      for (let j = 1; j <= ref.length; j++) {
        next[j] = Math.min(last[j] + 1, next[j - 1] + 1,
          last[j - 1] + (ref[j - 1] === key ? 0 : 1));
      }
      rows.push(next);
    }
    previous = value;
  }

  function endpoint(ref, value) {
    const n = value.length;
    if (!n || !ref.length) return 0;
    const costs = rows[n];
    let best = ref.length;
    // The untouched suffix is not a mistake. For equally good prefixes, do
    // not call the last keystroke an insertion if it could be a substitution.
    // Prefer the prefix closest to the number of characters actually typed.
    for (let j = 1; j < ref.length; j++) {
      if (costs[j] > costs[best]) continue;
      if (costs[j] !== rows[n - 1][j - 1] + (value[n - 1] === ref[j - 1] ? 0 : 1)) continue;
      if (costs[j] < costs[best] || Math.abs(j - n) < Math.abs(best - n)) best = j;
    }
    return best;
  }

  function classify(expected, actual) {
    const both = expected + actual;
    if (/^\s+$/.test(both)) return 'spacing';
    if (/^[\x21-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]+$/.test(both)) return 'punctuation';
    if (!actual) return 'missing';
    if (!expected) return 'extra';
    if (expected.toLowerCase() === actual.toLowerCase()) return 'case';
    return 'changed';
  }

  function score(ref, value, live, selection) {
    distances(ref, value);
    const caret = endpoint(ref, value);
    let focus = caret;
    const states = live ? new Array(caret) : null;
    const errors = [], extraAt = [];
    let correct = 0, missed = 0, changed = 0, extra = 0;
    let i = value.length, j = caret, to = j, typedTo = i;
    function collect() {
      if (live || (j === to && i === typedTo)) return;
      const expected = ref.slice(j, to), actual = value.slice(i, typedTo);
      errors.push({start: j, end: to, expected, actual, type: classify(expected, actual)});
    }
    while (i || j) {
      const cost = rows[i][j];
      const equal = i && j && value[i - 1] === ref[j - 1];
      const canInsert = i && cost === rows[i - 1][j] + 1;
      const canSkip = j && cost === rows[i][j - 1] + 1;
      // Mark the second of two repeated letters or spaces, preserving the
      // already matched first character when the alignment is ambiguous.
      const repeat = equal && canInsert && i > 1 && value[i - 2] === value[i - 1];
      const dropped = equal && canSkip && j > 1 && ref[j - 2] === ref[j - 1];
      if (equal && !repeat && !dropped) {
        collect();
        correct++;
        to = --j;
        typedTo = --i;
        if (live) states[j] = 'ok';
      } else if (!equal && i && j && cost === rows[i - 1][j - 1] + 1) {
        changed++;
        j--;
        i--;
        if (live) states[j] = 'bad';
      } else if (canInsert && !dropped) {
        extra++;
        if (live) extraAt.push(j);
        i--;
      } else {
        missed++;
        j--;
        if (live) states[j] = 'missing';
      }
      // Use the alignment of the entire answer, including the text to the
      // right of the caret. A prefix alone can align to a different word.
      if (i === selection) focus = j;
    }
    collect();
    const count = correct + missed + extra + changed;
    const result = {correct, missed, extra, changed, accuracy: count ? 100 * correct / count : 0};
    if (live) {
      const feedback = {...result, states, caret, extraAt: extraAt.reverse()};
      if (Number.isInteger(selection)) feedback.focus = focus;
      return feedback;
    }
    return {...result, errors: errors.reverse(), remaining: ref.length - caret};
  }

  const api = {
    compare: (reference, typed) => score(reference, typed, false),
    live: (reference, typed, selection) => score(reference, typed, true, selection)
  };
  if (typeof window !== 'undefined') window.SscScore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
