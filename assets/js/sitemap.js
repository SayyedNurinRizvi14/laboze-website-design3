(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var tree = $('smTree'), svg = $('smWires'), NS = 'http://www.w3.org/2000/svg';

  function c(el, side){ var r = el.getBoundingClientRect(), t = tree.getBoundingClientRect(); return { x: (side === 'r' ? r.right : r.left) - t.left, y: r.top + r.height / 2 - t.top }; }
  function wire(a, b, key){
    var p = document.createElementNS(NS, 'path'), s = c(a, 'r'), e = c(b, 'l'), mx = (s.x + e.x) / 2;
    p.setAttribute('d', 'M' + s.x + ' ' + s.y + ' C' + mx + ' ' + s.y + ' ' + mx + ' ' + e.y + ' ' + e.x + ' ' + e.y);
    p.dataset.k = key; svg.appendChild(p);
    var len = p.getTotalLength(); p.style.setProperty('--len', len.toFixed(0));
    return p;
  }
  function draw(){
    svg.innerHTML = '';
    if (getComputedStyle(svg).display === 'none') return;
    var t = tree.getBoundingClientRect(); svg.setAttribute('viewBox', '0 0 ' + t.width + ' ' + t.height); svg.setAttribute('width', t.width); svg.setAttribute('height', t.height);
    var root = tree.querySelector('.sm-root');
    tree.querySelectorAll('.sm-gp').forEach(function(g){
      wire(root, g, g.dataset.n);
      var box = tree.querySelector('.sm-pg[data-g="' + g.dataset.n + '"]');
      box.querySelectorAll('a').forEach(function(p){ wire(g, p, g.dataset.n); });
    });
  }
  function hl(k){
    tree.classList.toggle('hl', !!k);
    svg.querySelectorAll('path').forEach(function(p){ p.classList.toggle('on', p.dataset.k === k); });
    tree.querySelectorAll('.sm-gp').forEach(function(g){ g.classList.toggle('on', g.dataset.n === k); });
    tree.querySelectorAll('.sm-pg').forEach(function(g){ g.classList.toggle('on', g.dataset.g === k); });
  }
  tree.addEventListener('pointerover', function(e){ var a = e.target.closest('[data-n],[data-p]'); if (!a) return; var k = a.classList.contains('sm-gp') ? a.dataset.n : a.dataset.p; hl(k === 'home' ? null : k); });
  tree.addEventListener('pointerleave', function(){ hl(null); });
  tree.addEventListener('focusin', function(e){ var a = e.target.closest('[data-n],[data-p]'); if (a) hl(a.classList.contains('sm-gp') ? a.dataset.n : (a.dataset.p === 'home' ? null : a.dataset.p)); });
  tree.addEventListener('focusout', function(){ hl(null); });
  var rt; addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(draw, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  draw();
  if (!reduce) tree.classList.add('anim');

  var links = Array.prototype.slice.call(document.querySelectorAll('#smIx li, #smDp li'));
  var data = links.map(function(li){ return { li: li, t: li.textContent.toLowerCase() + ' ' + li.querySelector('a').getAttribute('href').toLowerCase() }; });
  var total = data.length;
  var HL = window.CSS && CSS.highlights && window.Highlight;
  function filter(){
    var q = $('smQ').value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean), shown = 0, rs = [];
    data.forEach(function(d){ var ok = words.every(function(w){ return d.t.indexOf(w) > -1; }); d.li.hidden = !ok; if (ok) shown++; });
    document.querySelectorAll('.sm-g, .sm-d').forEach(function(s){ var k = s.querySelectorAll('li:not([hidden])').length; s.hidden = !k; s.querySelector('h3 .mono').textContent = String(k).padStart(2, '0'); });
    $('smNone').hidden = shown > 0;
    $('smCnt').textContent = q ? shown + ' of ' + total + ' links' : total + ' links';
    if (HL) {
      if (words.length) document.querySelectorAll('#smIx li:not([hidden]) b, #smDp li:not([hidden]) b, #smIx li:not([hidden]) small, #smDp li:not([hidden]) small').forEach(function(el){
        var n = el.firstChild; if (!n || n.nodeType !== 3) return; var t = n.data.toLowerCase();
        words.forEach(function(w){ var i = t.indexOf(w); while (i > -1) { var r = new Range(); r.setStart(n, i); r.setEnd(n, i + w.length); rs.push(r); i = t.indexOf(w, i + w.length); } });
      });
      if (rs.length) { var h = new Highlight(); rs.forEach(function(r){ h.add(r); }); CSS.highlights.set('sm-hl', h); } else CSS.highlights.delete('sm-hl');
    }
  }
  var tq; $('smQ').addEventListener('input', function(){ clearTimeout(tq); tq = setTimeout(filter, 80); });
  addEventListener('keydown', function(e){
    if (e.key !== '/') return;
    var t = e.target; if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    e.preventDefault(); $('smQ').focus();
  });
  filter();
})();
