(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent);
  var FAM = { sh: 'Shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var FAM1 = { sh: 'Shaker', st: 'Magnetic stirrer', us: 'Ultrasonic cleaner' };
  var FN = { heat: 'Heating', temp: 'Temperature control', dig: 'Digital control' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  P.forEach(function(p, i){ p.i = i; p.key = (p.code + ' ' + p.name + ' ' + FAM[p.fam] + ' ' + p.spec.map(function(s){ return s.join(' '); }).join(' ') + ' ' + p.fn.map(function(f){ return FN[f]; }).join(' ')).toLowerCase(); });

  var qs = new URLSearchParams(location.search);
  var st = {
    f: ['sh', 'st', 'us'].indexOf(qs.get('f')) > -1 ? qs.get('f') : 'all',
    fn: (qs.get('fn') || '').split(',').filter(function(x){ return FN[x]; }),
    q: (qs.get('q') || '').slice(0, 60),
    s: ['feat', 'az', 'za', 'code', 'speed', 'vol'].indexOf(qs.get('s')) > -1 ? qs.get('s') : 'feat',
    v: qs.get('v') === 'table' || (!qs.get('v') && (function(){ try { var x = JSON.parse(localStorage.getItem('lz3-prefs')); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } })().table === true) ? 'table' : 'grid',
    tk: null, td: 1
  };

  var range = function(r, u){ return r ? (r[0] === r[1] ? r[0] : r[0] + ' – ' + r[1]) + (u ? ' ' + u : '') : null; };
  var vol = function(p){ return p.vol != null ? p.vol : null; };
  var mx = function(p, k){ return k === 'speed' ? (p.speed ? p.speed[1] : -1) : k === 'vol' ? (p.vol != null ? p.vol : -1) : k === 'temp' ? (p.temp ? p.temp[1] : -1) : k === 'fam' ? FAM[p.fam] : p[k]; };

  (function index(){
    var html = ['sh', 'st', 'us'].map(function(k, n){
      var ps = P.filter(function(p){ return p.fam === k; });
      return '<button type="button" class="ix" data-f="' + k + '" aria-pressed="false"><span class="no mono">0' + (n + 1) + '</span><span class="nm">' + FAM[k] + '</span><span class="ct"><b>' + ps.length + '</b><small>models</small></span><span class="th" aria-hidden="true">' + ps.map(function(p){ return '<img src="' + IMG(p) + '" alt="" loading="lazy">'; }).join('') + '</span></button>';
    }).join('');
    $('apIdx').innerHTML = html + '<p class="ix-sum mono"><span>' + P.length + ' models</span><span>3 families</span><span>Full specifications</span></p>';
    $('apIdx').addEventListener('click', function(e){
      var b = e.target.closest('[data-f]'); if (!b) return;
      st.f = st.f === b.dataset.f ? 'all' : b.dataset.f; apply(true);
      var y = $('apBar').getBoundingClientRect().top + scrollY - 72; if (scrollY < y) scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
  })();

  var grid = $('apGrid'), tb = $('apTB');
  grid.innerHTML = P.map(function(p){
    return '<article class="card" data-code="' + p.code + '" style="view-transition-name:c-' + p.code.toLowerCase() + '"><div class="card-top"><b>' + p.code + '</b><span>' + FAM[p.fam] + '</span></div><div class="card-img"><img src="' + IMG(p) + '" alt="' + esc(p.name) + '" loading="lazy" width="400" height="300"><button type="button" class="qv-b" data-qv="' + p.code + '" aria-label="Quick view of ' + esc(p.name) + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>Quick view</button></div><h3 data-hl>' + esc(p.name) + '</h3>' + (p.fn.length ? '<p class="card-fn">' + p.fn.map(function(f){ return '<span>' + FN[f] + '</span>'; }).join('') + '</p>' : '') + '<dl>' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd data-hs>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + encodeURIComponent(p.code) + '">Details</a><button type="button" data-add="' + p.code + '">+ Enquiry</button></div></article>';
  }).join('');
  tb.innerHTML = P.map(function(p){
    var c = function(v){ return v == null ? '<span class="na">—</span>' : v; };
    return '<tr data-code="' + p.code + '"><th scope="row"><button type="button" class="t-code" data-qv="' + p.code + '">' + p.code + '</button></th><td><span class="t-nm"><img src="' + IMG(p) + '" alt="" loading="lazy"><span data-hl>' + esc(p.name) + '</span></span></td><td>' + FAM1[p.fam] + '</td><td class="n">' + c(range(p.speed)) + '</td><td class="n">' + c(vol(p)) + '</td><td class="n">' + c(range(p.temp)) + '</td><td class="t-a"><button type="button" data-add="' + p.code + '" class="t-add">+ Enquiry</button></td></tr>';
  }).join('');
  var cards = {}, rows = {};
  grid.querySelectorAll('.card').forEach(function(c){ cards[c.dataset.code] = c; });
  tb.querySelectorAll('tr').forEach(function(r){ rows[r.dataset.code] = r; });

  function syncEnq(){
    document.querySelectorAll('[data-add]').forEach(function(b){
      var on = L.has(b.dataset.add); b.classList.toggle('in', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In list ✓' : '+ Enquiry';
    });
    var qa = $('qvAdd'); if (qa && cur) { var on = L.has(cur.code); qa.textContent = on ? 'In enquiry list ✓' : 'Add to enquiry'; qa.classList.toggle('in', on); }
  }
  document.addEventListener('lz3:enq', syncEnq);
  function toggleEnq(code){
    var p = P.find(function(x){ return x.code === code; }); if (!p) return;
    if (L.has(code)) { L.remove(code); L.toast(p.name + ' removed from your list'); } else { L.add(code, 1); L.toast(p.name + ' added to your enquiry list'); }
    syncEnq();
  }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-add]'); if (b) toggleEnq(b.dataset.add); });

  $('apFam').innerHTML = [['all', 'All']].concat(['sh', 'st', 'us'].map(function(k){ return [k, FAM[k]]; })).map(function(c){ return '<button class="chip" type="button" data-c="' + c[0] + '" aria-pressed="false">' + c[1] + ' <small></small></button>'; }).join('');
  $('apFam').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b) return; st.f = b.dataset.c; apply(true); });

  var fnBox = $('apFn');
  fnBox.querySelectorAll('input').forEach(function(i){ i.checked = st.fn.indexOf(i.value) > -1; });
  fnBox.addEventListener('change', function(){ st.fn = [].slice.call(fnBox.querySelectorAll('input:checked')).map(function(i){ return i.value; }); apply(true); });
  $('apFnX').addEventListener('click', function(){ fnBox.querySelectorAll('input').forEach(function(i){ i.checked = false; }); st.fn = []; apply(true); });

  var q = $('apQ'), qt; q.value = st.q;
  q.addEventListener('input', function(){ clearTimeout(qt); qt = setTimeout(function(){ st.q = q.value.trim().slice(0, 60); apply(false); }, 120); });
  addEventListener('keydown', function(e){
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') && !$('qv').open) { e.preventDefault(); q.focus(); q.select(); }
  });

  var sel = $('apS'); sel.value = st.s;
  sel.addEventListener('change', function(){ st.s = sel.value; st.tk = null; apply(true); });

  document.querySelectorAll('.ap-view [data-v]').forEach(function(b){ b.addEventListener('click', function(){ st.v = b.dataset.v; apply(true); }); });
  $('apTab').querySelector('thead').addEventListener('click', function(e){
    var b = e.target.closest('[data-k]'); if (!b) return; var k = b.dataset.k;
    if (st.tk === k) st.td = -st.td; else { st.tk = k; st.td = (k === 'speed' || k === 'vol' || k === 'temp') ? -1 : 1; }
    apply(false);
  });
  $('apEX').addEventListener('click', clearAll);
  function clearAll(){ st.f = 'all'; st.fn = []; st.q = ''; q.value = ''; fnBox.querySelectorAll('input').forEach(function(i){ i.checked = false; }); apply(true); }

  function match(p, ignoreFam){
    if (!ignoreFam && st.f !== 'all' && p.fam !== st.f) return false;
    for (var i = 0; i < st.fn.length; i++) if (p.fn.indexOf(st.fn[i]) < 0) return false;
    if (st.q) { var t = st.q.toLowerCase().split(/\s+/); for (var j = 0; j < t.length; j++) if (p.key.indexOf(t[j]) < 0) return false; }
    return true;
  }
  function sorted(list){
    var a = list.slice();
    if (st.v === 'table' && st.tk) {
      var k = st.tk, d = st.td;
      a.sort(function(x, y){ var u = mx(x, k), v = mx(y, k); return (typeof u === 'number' ? u - v : String(u).localeCompare(String(v))) * d || x.i - y.i; });
      return a;
    }
    var s = st.s;
    if (s === 'az') a.sort(function(x, y){ return x.name.localeCompare(y.name); });
    else if (s === 'za') a.sort(function(x, y){ return y.name.localeCompare(x.name); });
    else if (s === 'code') a.sort(function(x, y){ return x.code.localeCompare(y.code); });
    else if (s === 'speed') a.sort(function(x, y){ return mx(y, 'speed') - mx(x, 'speed') || x.i - y.i; });
    else if (s === 'vol') a.sort(function(x, y){ return mx(y, 'vol') - mx(x, 'vol') || x.i - y.i; });
    return a;
  }
  function hl(el, txt){
    if (!st.q) { el.textContent = txt; return; }
    var t = st.q.toLowerCase().split(/\s+/).filter(Boolean).map(function(w){ return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    var re = new RegExp('(' + t.join('|') + ')', 'gi');
    el.innerHTML = esc(txt).replace(re, '<mark>$1</mark>');
  }

  var first = true;
  function render(){
    var list = sorted(P.filter(function(p){ return match(p); }));
    var codes = list.map(function(p){ return p.code; });
    P.forEach(function(p){ var on = codes.indexOf(p.code) > -1; cards[p.code].hidden = !on; rows[p.code].hidden = !on; });
    list.forEach(function(p){ grid.appendChild(cards[p.code]); tb.appendChild(rows[p.code]); hl(cards[p.code].querySelector('[data-hl]'), p.name); cards[p.code].querySelectorAll('[data-hs]').forEach(function(d, k){ hl(d, p.spec[k][1]); }); hl(rows[p.code].querySelector('[data-hl]'), p.name); });
    var none = !list.length;
    $('apE').hidden = !none;
    grid.hidden = none || st.v !== 'grid';
    $('apTW').hidden = none || st.v !== 'table';
    $('apN').innerHTML = 'Showing <b>' + list.length + '</b> of ' + P.length + ' instruments';
    var counts = { all: P.filter(function(p){ return match(p, true); }).length };
    ['sh', 'st', 'us'].forEach(function(k){ counts[k] = P.filter(function(p){ return p.fam === k && match(p, true); }).length; });
    $('apFam').querySelectorAll('.chip').forEach(function(b){ var k = b.dataset.c; b.setAttribute('aria-pressed', k === st.f); b.querySelector('small').textContent = counts[k]; b.disabled = !counts[k] && k !== st.f; });
    $('apIdx').querySelectorAll('.ix').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.f === st.f); });
    fnBox.querySelectorAll('label').forEach(function(l){ var v = l.querySelector('input').value; l.querySelector('small').textContent = P.filter(function(p){ return p.fn.indexOf(v) > -1 && (st.f === 'all' || p.fam === st.f); }).length; });
    $('apFnN').textContent = st.fn.length || '';
    $('apFnB').classList.toggle('on', !!st.fn.length);
    document.querySelectorAll('.ap-view [data-v]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === st.v); });
    $('apTab').querySelectorAll('th').forEach(function(th){ var b = th.querySelector('[data-k]'); if (!b) return; th.setAttribute('aria-sort', st.tk === b.dataset.k ? (st.td > 0 ? 'ascending' : 'descending') : 'none'); });
    sel.disabled = st.v === 'table' && !!st.tk;
    var act = [];
    if (st.f !== 'all') act.push('<button type="button" data-x="f">' + FAM[st.f] + ' ✕</button>');
    st.fn.forEach(function(f){ act.push('<button type="button" data-x="fn" data-v="' + f + '">' + FN[f] + ' ✕</button>'); });
    if (st.q) act.push('<button type="button" data-x="q">“' + esc(st.q) + '” ✕</button>');
    if (act.length > 1) act.push('<button type="button" data-x="all" class="all">Clear all</button>');
    $('apAct').innerHTML = act.join('');
    var u = new URLSearchParams();
    if (st.f !== 'all') u.set('f', st.f); if (st.fn.length) u.set('fn', st.fn.join(',')); if (st.q) u.set('q', st.q); if (st.s !== 'feat') u.set('s', st.s); if (st.v !== 'grid') u.set('v', st.v);
    var url = location.pathname + (u.toString() ? '?' + u : '');
    try { history.replaceState(null, '', url); } catch (e) {}
    if (!first) syncEnq();
    first = false;
  }
  $('apAct').addEventListener('click', function(e){
    var b = e.target.closest('[data-x]'); if (!b) return; var x = b.dataset.x;
    if (x === 'f') st.f = 'all';
    else if (x === 'fn') { st.fn = st.fn.filter(function(f){ return f !== b.dataset.v; }); fnBox.querySelector('input[value="' + b.dataset.v + '"]').checked = false; }
    else if (x === 'q') { st.q = ''; q.value = ''; }
    else return clearAll();
    apply(true);
  });
  function apply(anim){
    if (anim && document.startViewTransition && !reduce) { var vt = document.startViewTransition(render); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); }
    else render();
  }

  var dlg = $('qv'), cur = null;
  function visible(){ return sorted(P.filter(function(p){ return match(p); })); }
  function openQV(code){
    var list = visible(), p = list.find(function(x){ return x.code === code; }) || P.find(function(x){ return x.code === code; }); cur = p;
    var k = list.indexOf(p);
    $('qvC').textContent = p.code; $('qvF').textContent = FAM[p.fam]; $('qvP').textContent = (k > -1 ? k + 1 : 1) + ' of ' + (list.length || 1);
    $('qvI').src = IMG(p); $('qvI').alt = p.name; $('qvN').textContent = p.name;
    var rowsH = p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; });
    if (p.fn.length) rowsH.push('<div><dt>Function</dt><dd>' + p.fn.map(function(f){ return FN[f]; }).join(', ') + '</dd></div>');
    $('qvS').innerHTML = rowsH.join('');
    $('qvD').href = 'description.html?p=' + encodeURIComponent(p.code);
    syncEnq();
    if (!dlg.open) dlg.showModal();
  }
  function step(d){ var list = visible(); if (!list.length) return; var k = list.indexOf(cur); openQV(list[(k + d + list.length) % list.length].code); }
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-qv]'); if (b) { e.preventDefault(); openQV(b.dataset.qv); } });
  $('qvX').addEventListener('click', function(){ dlg.close(); });
  $('qvPrev').addEventListener('click', function(){ step(-1); });
  $('qvNext').addEventListener('click', function(){ step(1); });
  $('qvAdd').addEventListener('click', function(){ if (cur) toggleEnq(cur.code); });
  dlg.addEventListener('click', function(e){ if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); });

  var bar = $('apBar');
  new IntersectionObserver(function(es){ bar.classList.toggle('stuck', es[0].intersectionRatio < 1); }, { rootMargin: '-73px 0px 0px 0px', threshold: [1] }).observe(bar);

  render(); syncEnq();
})();
