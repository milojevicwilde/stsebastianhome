// Clean line breaks, the rules from the Milojević + Wilde site:
// - a paragraph's last line never has fewer than three words (the ending is
//   tied together; hyphenated words count as one);
// - no line ends on a small word like "of", "the", "and";
// Works on each language version of a paragraph separately.
(function () {
  var WORDS = 3, NBSP = ' ', WJ = '⁠';
  var SMALL = /(^|[\s (])(a|an|the|of|in|at|to|and|for|by|on|or|as|и|у|на|за|од|са|до|о|а)[ \t\n\r]+/gi;

  function textNodes (el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, out = [];
    while ((n = w.nextNode())) out.push(n);
    return out;
  }
  function bindSmall (el) {
    textNodes(el).forEach(function (node) {
      var v = node.nodeValue, prev;
      do { prev = v; v = v.replace(SMALL, function (m, pre, w) { return pre + w + NBSP; }); } while (v !== prev);
      node.nodeValue = v;
    });
  }
  function bindTail (el) {
    if (el.textContent.replace(/\s+/g, ' ').trim().split(' ').length <= WORDS) return;
    var nodes = textNodes(el), words = 0, inWord = false, prevSpace = false, done = false;
    for (var i = nodes.length - 1; i >= 0 && !done; i--) {
      var chars = nodes[i].nodeValue.split('');
      for (var j = chars.length - 1; j >= 0; j--) {
        var c = chars[j];
        if (/\s/.test(c)) {
          if (inWord) { words++; inWord = false; }
          if (words === 0) continue;
          if (prevSpace) { if (c !== NBSP) chars[j] = ''; continue; }
          prevSpace = true;
          if (c !== NBSP) {
            if (words >= WORDS) { done = true; break; }
            chars[j] = NBSP;
          }
        } else {
          prevSpace = false; inWord = true;
          if (c === '-' || c === '–' || c === '—') chars[j] = c + WJ;
        }
      }
      nodes[i].nodeValue = chars.join('');
    }
  }
  function apply (p) {
    var parts = p.querySelectorAll('[data-l]');
    var targets = parts.length ? Array.prototype.slice.call(parts) : [p];
    var title = /^H[1-6]$/.test(p.tagName);       // titles break freely: a tied ending could run past a narrow column
    targets.forEach(function (t) { bindSmall(t); if (!title) bindTail(t); });
  }
  window.SSH_TYPESET = apply;      // for text that changes later (slider captions)
  function run () {
    Array.prototype.forEach.call(document.querySelectorAll('main p, main dd, main figcaption, main h1, main h2, main h3'), apply);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
})();
