(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce), A = window.LZA || [];
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function(n){ return String(n).padStart(2, '0'); };
  var AR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var BM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3.5h12v17l-6-4.2-6 4.2z"/></svg>';
  var FAMN = { shaker: 'Shakers', stirrer: 'Stirrers', ultrasonic: 'Ultrasonic cleaners' };
  var TOP = []; A.forEach(function(a){ if (TOP.indexOf(a.c) < 0) TOP.push(a.c); });
  var url = function(a){ return 'blogdetails.html?a=' + a.s; };
  var plain = function(a){ return (a.t + ' ' + a.x + ' ' + a.c + ' ' + (a.fam || '') + ' ' + a.take.join(' ') + ' ' + a.body.map(function(b){ return b[0] + ' ' + b[1].replace(/<[^>]+>/g, ' '); }).join(' ')).toLowerCase(); };
  A.forEach(function(a, i){ a.i = i; a.txt = plain(a); });

  var saved = (L.read('lz3-saved', []) || []).filter(function(s){ return A.some(function(a){ return a.s === s; }); });
  var read = L.read('lz3-read', []) || [];
  var qs = new URLSearchParams(location.search), topic = TOP.indexOf(qs.get('t')) > -1 ? qs.get('t') : 'all', q = '', sort = 'topic';

  $('blSt').innerHTML = [['Notes', pad(A.length)], ['Topics', pad(TOP.length)], ['Minutes to read all', pad(A.reduce(function(s, a){ return s + a.min; }, 0))]].map(function(s){ return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('');

  var F = A[0];
  $('blFt').href = url(F);
  $('blFt').innerHTML = '<span class="bl-ft-im"><img src="' + F.fig + '" alt="" fetchpriority="high"></span><span class="bl-ft-tx"><span class="mono bl-k"><b>Featured</b><span>' + F.c + '</span><span>' + F.min + ' min read</span>' + (read.indexOf(F.s) > -1 ? '<span class="bc-rd">Read</span>' : '') + '</span><span class="bl-ft-t">' + esc(F.t) + '</span><span class="bl-ft-x">' + esc(F.x) + '</span><span class="bl-ft-l">Read the note ' + AR + '</span></span>';

  $('blF').innerHTML = [['all', 'All', A.length]].concat(TOP.map(function(t){ return [t, t, A.filter(function(a){ return a.c === t; }).length]; })).map(function(x){ return '<button type="button" class="chip" data-t="' + esc(x[0]) + '" aria-pressed="false">' + esc(x[1]) + ' <small>' + x[2] + '</small></button>'; }).join('');

  function card(a, k){
    var on = saved.indexOf(a.s) > -1, rd = read.indexOf(a.s) > -1;
    return '<article class="bc' + (k % 5 === 0 ? ' w' : '') + '" style="view-transition-name:a-' + a.s + '">' +
      '<a class="bc-im" href="' + url(a) + '" tabindex="-1" aria-hidden="true"><img src="' + a.fig + '" alt="" loading="lazy"><span class="bc-tk"><small class="mono">Key takeaway</small>' + esc(a.take[0]) + '</span></a>' +
      '<div class="bc-tx"><p class="mono bl-k"><span>' + a.c + '</span><span>' + a.min + ' min read</span>' + (rd ? '<span class="bc-rd">Read</span>' : '') + '</p>' +
      '<h3><a href="' + url(a) + '">' + esc(a.t) + '</a></h3><p class="bc-x">' + esc(a.x) + '</p>' +
      '<div class="bc-f">' + (a.fam ? '<a class="bc-rel" href="singlecatalog.html?c=' + a.fam + '">' + FAMN[a.fam] + ' catalog</a>' : '<span class="bc-rel na">For every lab</span>') +
      '<button type="button" class="bc-bm" data-s="' + a.s + '" aria-pressed="' + on + '" aria-label="' + (on ? 'Remove from' : 'Save to') + ' saved notes: ' + esc(a.t) + '">' + BM + '</button></div></div></article>';
  }
  function list(){
    var r = A.filter(function(a){ return (topic === 'all' || a.c === topic) && (!q || a.txt.indexOf(q) > -1); });
    if (topic === 'all' && !q) r = r.filter(function(a){ return a !== F; });
    if (sort === 'short') r.sort(function(a, b){ return a.w - b.w; });
    else if (sort === 'az') r.sort(function(a, b){ return a.t.localeCompare(b.t); });
    else r.sort(function(a, b){ return TOP.indexOf(a.c) - TOP.indexOf(b.c) || a.i - b.i; });
    return r;
  }
  function render(){
    var r = list();
    $('blG').innerHTML = r.map(card).join('');
    $('blNone').hidden = r.length > 0;
    var nn = r.length + (topic === 'all' && !q ? 1 : 0); $('blCnt').textContent = nn + (nn === 1 ? ' note' : ' notes') + (topic === 'all' ? '' : ' · ' + topic) + (q ? ' · matching “' + q + '”' : '');
    $('blF').querySelectorAll('[data-t]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.t === topic); });
    try { history.replaceState(null, '', location.pathname + (topic === 'all' ? '' : '?t=' + encodeURIComponent(topic))); } catch (e) {}
  }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }
  $('blF').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if (!b || b.dataset.t === topic) return; topic = b.dataset.t; go(render); });
  var tq;
  $('blQ').addEventListener('input', function(){ clearTimeout(tq); var v = this.value.trim().toLowerCase(); tq = setTimeout(function(){ q = v; go(render); }, 140); });
  $('blS').addEventListener('change', function(){ sort = this.value; go(render); });

  function paintSaved(){
    $('blSvN').textContent = saved.length;
    $('blSv').classList.toggle('on', saved.length > 0);
    $('blSvL').innerHTML = saved.map(function(s){ var a = A.filter(function(x){ return x.s === s; })[0]; return '<li><a href="' + url(a) + '"><img src="' + a.fig + '" alt=""><span><small class="mono">' + a.c + ' · ' + a.min + ' min</small>' + esc(a.t) + '</span></a><button type="button" data-rm="' + s + '" aria-label="Remove ' + esc(a.t) + '">×</button></li>'; }).join('');
    $('blSvE').hidden = saved.length > 0;
  }
  function toggle(s){
    var i = saved.indexOf(s); if (i > -1) saved.splice(i, 1); else saved.push(s);
    L.write('lz3-saved', saved); paintSaved();
    document.querySelectorAll('.bc-bm[data-s="' + s + '"]').forEach(function(b){ var on = saved.indexOf(s) > -1; b.setAttribute('aria-pressed', on); b.classList.remove('pop'); void b.offsetWidth; if (on) b.classList.add('pop'); });
    L.toast(i > -1 ? 'Removed from saved notes' : 'Saved for later');
  }
  $('blG').addEventListener('click', function(e){ var b = e.target.closest('.bc-bm'); if (b) toggle(b.dataset.s); });
  $('blSvL').addEventListener('click', function(e){ var b = e.target.closest('[data-rm]'); if (b) toggle(b.dataset.rm); });
  addEventListener('storage', function(e){ if (e.key === 'lz3-saved') { saved = L.read('lz3-saved', []) || []; paintSaved(); render(); } });

  var tk = [];
  A.forEach(function(a){ a.take.forEach(function(t){ tk.push([t, a]); }); });
  $('tkL').innerHTML = tk.map(function(x, i){ return '<li class="tk"><span class="mono tk-n">' + pad(i + 1) + ' of ' + pad(tk.length) + '</span><p>' + esc(x[0]) + '</p><a href="' + url(x[1]) + '" class="tk-a"><small class="mono">' + x[1].c + '</small>' + esc(x[1].t) + '</a></li>'; }).join('');
  var tl = $('tkL');
  function step(d){ var c = tl.querySelector('.tk'); var w = c ? c.getBoundingClientRect().width + 12 : 320; tl.scrollBy({ left: d * w, behavior: reduce ? 'auto' : 'smooth' }); }
  $('tkP').addEventListener('click', function(){ step(-1); });
  $('tkN').addEventListener('click', function(){ step(1); });
  function edge(){ $('tkP').disabled = tl.scrollLeft < 4; $('tkN').disabled = tl.scrollLeft + tl.clientWidth >= tl.scrollWidth - 4; }
  tl.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge);

  addEventListener('keydown', function(e){
    if (e.key !== '/' ) return;
    var t = e.target; if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    e.preventDefault(); $('blQ').focus();
  });

  render(); paintSaved(); edge();
})();
