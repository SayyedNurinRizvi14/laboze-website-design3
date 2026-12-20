(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), SUB = JSON.parse($('sbd').textContent);
  var by = {}; P.forEach(function(p){ by[p.code] = p; });
  var FAM = { sh: 'Laboratory shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var U = {
    rpm: { n: 'Speed', u: 'rpm', ex: 'Speed is how fast the platform or stir bar turns, in revolutions per minute.' },
    l: { n: 'Volume', u: 'L', ex: 'Volume is the largest amount of liquid or chamber space listed for the model.' },
    c: { n: 'Temperature', u: '°C', ex: 'Temperature is the range the chamber, plate or bath can hold.' },
    w: { n: 'Power', u: 'W', ex: 'Power is the listed ultrasonic or heating power. Higher power usually means stronger cleaning or faster heating.' },
    khz: { n: 'Frequency', u: 'kHz', ex: 'Frequency is how often the ultrasonic transducers vibrate. 40 kHz is common for general cleaning.' },
    mm: { n: 'Size', u: 'mm', ex: 'Size is the listed amplitude, orbit diameter or stir bar length.' }
  };
  function parse(p){
    var out = {};
    p.spec.forEach(function(s){
      if (/±|accuracy|resolution/i.test(s[0] + s[1])) return;
      var v = s[1].replace(/,/g, ''), m = v.match(/(rpm|kHz|W|L|mm|°C)\s*$/i); if (!m) return;
      var u = m[1].toLowerCase().replace('°c', 'c'), ns = (v.match(/\d+(\.\d+)?/g) || []).map(Number); if (!ns.length) return;
      if (!out[u]) out[u] = { min: Math.min.apply(null, ns), max: Math.max.apply(null, ns), label: s[0], text: s[1], range: ns.length > 1 };
    });
    return out;
  }

  var id = new URLSearchParams(location.search).get('s');
  var sub = SUB.find(function(s){ return s.id === id; }) || SUB[0];
  var models = sub.p.map(function(c){ return { p: by[c], s: parse(by[c]) }; }).filter(function(m){ return m.p; });
  var axes = Object.keys(U).filter(function(u){ return models.some(function(m){ return m.s[u]; }); });
  var axis = axes[0], need = null, view = L.read('lz3-sub-view', 'cards') === 'table' ? 'table' : 'cards';

  document.title = sub.n + ' — Laboze';
  if ($('sbCr')) { $('sbCr').textContent = sub.n; } $('sbTag').textContent = FAM[sub.f];
  if ($('sbFamL')) { $('sbFamL').textContent = FAM[sub.f]; $('sbFamL').href = 'category.html?f=' + sub.f; }
  var w = sub.n.split(' ');
  $('sbT').innerHTML = (w.length > 1 ? '<span>' + esc(w.slice(0, -1).join(' ')) + '</span> ' : '') + '<em>' + esc(w[w.length - 1]) + '.</em>';
  $('sbD').textContent = sub.d;
  $('sbMeta').innerHTML = '<span><b>' + models.length + '</b> model' + (models.length === 1 ? '' : 's') + '</span>' + axes.map(function(u){ return '<span>' + U[u].n + '</span>'; }).join('');
  $('sbLine').innerHTML = models.map(function(m, i){ return '<a href="description.html?p=' + m.p.code + '" tabindex="-1" style="--i:' + i + '"><img src="' + IMG(m.p) + '" alt=""><span class="mono">' + m.p.code + '</span></a>'; }).join('');

  $('sbIx').innerHTML = ['sh', 'st', 'us'].map(function(f){
    return '<div class="ix-g"><p class="mono">' + FAM[f] + '</p>' + SUB.filter(function(s){ return s.f === f; }).map(function(s){ return '<a href="subcategory.html?s=' + s.id + '"' + (s === sub ? ' aria-current="page"' : '') + '><span>' + esc(s.n) + '</span><em class="mono">' + String(s.p.length).padStart(2, '0') + '</em></a>'; }).join('') + '</div>';
  }).join('');

  $('mdN').textContent = models.length === 1 ? 'One' : models.length === 2 ? 'Two' : models.length === 3 ? 'Three' : String(models.length);
  $('sbG').innerHTML = models.map(function(m){
    var x = m.p;
    return '<article class="card" data-code="' + x.code + '"><div class="card-top"><b>' + x.code + '</b><span>' + esc(sub.n) + '</span></div><div class="card-img"><img src="' + IMG(x) + '" alt="' + esc(x.name) + '" loading="lazy" width="400" height="300"></div><h3>' + esc(x.name) + '</h3><dl>' + x.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + encodeURIComponent(x.code) + '">Details</a><button type="button" data-add="' + x.code + '">+ Enquiry</button></div></article>';
  }).join('');
  $('sbTH').innerHTML = '<tr><th scope="col">Model</th><th scope="col">Instrument</th>' + axes.map(function(u){ return '<th scope="col" class="n">' + U[u].n + ' <small>' + U[u].u + '</small></th>'; }).join('') + '<th scope="col"><span class="sr-only">Actions</span></th></tr>';
  $('sbTB').innerHTML = models.map(function(m){
    return '<tr data-code="' + m.p.code + '"><th scope="row"><a class="t-code" href="description.html?p=' + m.p.code + '">' + m.p.code + '</a></th><td><span class="t-nm"><img src="' + IMG(m.p) + '" alt="" loading="lazy">' + esc(m.p.name) + '</span></td>' + axes.map(function(u){ var r = m.s[u]; return '<td class="n">' + (r ? esc(r.text.replace(/\s*(rpm|kHz|W|L|mm|°C)\s*$/i, '')) : '<span class="na">—</span>') + '</td>'; }).join('') + '<td class="t-a"><button type="button" class="t-add" data-add="' + m.p.code + '">+ Enquiry</button></td></tr>';
  }).join('');
  function setView(v){
    view = v; L.write('lz3-sub-view', v);
    $('sbG').hidden = v !== 'cards'; $('sbTW').hidden = v !== 'table';
    document.querySelectorAll('#models [data-v]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.v === v); });
  }
  document.querySelectorAll('#models [data-v]').forEach(function(b){ b.addEventListener('click', function(){ setView(b.dataset.v); }); });
  setView(view);

  function sync(){ document.querySelectorAll('[data-add]').forEach(function(b){ var on = L.has(b.dataset.add); b.classList.toggle('in', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In list ✓' : '+ Enquiry'; }); }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return; var c = b.dataset.add, x = by[c];
    if (L.has(c)) { L.remove(c); L.toast(x.name + ' removed from your list'); } else { L.add(c, 1); L.toast(x.name + ' added to your enquiry list'); }
    sync();
  });
  document.addEventListener('lz3:enq', sync);
  sync();

  var SC;
  function scale(){
    var lo = Infinity, hi = -Infinity;
    models.forEach(function(m){ var r = m.s[axis]; if (r) { lo = Math.min(lo, r.range ? r.min : 0); hi = Math.max(hi, r.max); } });
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    var span = hi - lo || hi || 1; hi = hi + span * 0.1; lo = Math.max(0, lo - span * 0.1);
    var raw = (hi - lo) / 4, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e, step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e;
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    return { lo: lo, hi: hi, step: step };
  }
  var pct = function(v){ return (v - SC.lo) / (SC.hi - SC.lo) * 100; };
  var fmt = function(v){ return (Math.round(v * 10) / 10).toLocaleString('en-GB'); };
  function fits(m){ if (need == null) return null; var r = m.s[axis]; if (!r) return false; return r.range ? need >= r.min && need <= r.max : (axis === 'khz' ? need === r.max : need <= r.max); }

  $('spAx').innerHTML = axes.map(function(u){ return '<button type="button" role="tab" data-u="' + u + '">' + U[u].n + '</button>'; }).join('');
  $('spAx').addEventListener('click', function(e){ var b = e.target.closest('[data-u]'); if (!b || b.dataset.u === axis) return; axis = b.dataset.u; need = null; draw(true); });

  function draw(full){
    var M = U[axis];
    if (full) {
      SC = scale();
      $('spAx').querySelectorAll('[data-u]').forEach(function(b){ var on = b.dataset.u === axis; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      $('spU').textContent = M.u; $('spEx').textContent = M.ex;
      var t = []; for (var v = SC.lo; v <= SC.hi + 1e-9; v += SC.step) t.push('<span style="--p:' + pct(v) + '%">' + fmt(v) + '</span>');
      $('spSc').innerHTML = t.join('');
      $('spRows').innerHTML = models.map(function(m){
        var r = m.s[axis];
        var bar = r ? (r.range ? '<i class="bar" style="--a:' + pct(r.min) + '%;--b:' + (pct(r.max) - pct(r.min)) + '%"></i>' : (axis === 'khz' ? '<i class="dot" style="--a:' + pct(r.max) + '%"></i>' : '<i class="bar up" style="--a:' + pct(SC.lo) + '%;--b:' + pct(r.max) + '%"></i>')) : '';
        return '<a class="spx-r' + (r ? '' : ' na') + '" href="description.html?p=' + m.p.code + '" data-code="' + m.p.code + '"><span class="spx-n"><b class="mono">' + m.p.code + '</b>' + esc(m.p.name) + '</span><span class="spx-t">' + bar + '</span><span class="spx-v mono">' + (r ? esc(r.text) : 'Not listed') + (r ? '<small>' + esc(r.label) + '</small>' : '') + '</span></a>';
      }).join('');
      var rg = $('spR'); rg.min = SC.lo; rg.max = SC.hi; rg.step = SC.step / 20;
    }
    var nd = $('spNd');
    if (need == null) { nd.classList.remove('on'); $('spIn').value = ''; $('spRes').textContent = 'Drag across the chart or type a value'; }
    else {
      nd.classList.add('on'); nd.style.setProperty('--q', (Math.max(0, Math.min(100, pct(need))) / 100).toFixed(4)); $('spNv').textContent = fmt(need) + ' ' + M.u;
      if (document.activeElement !== $('spIn')) $('spIn').value = Math.round(need * 10) / 10;
      $('spR').value = need;
    }
    var hit = 0;
    $('spRows').querySelectorAll('.spx-r').forEach(function(row){ var m = models.find(function(x){ return x.p.code === row.dataset.code; }), f = fits(m); row.classList.toggle('hit', f === true); row.classList.toggle('miss', f === false); if (f) hit++; });
    $('sbG').querySelectorAll('.card').forEach(function(c){ var m = models.find(function(x){ return x.p.code === c.dataset.code; }), f = fits(m); c.classList.toggle('hit', f === true); c.classList.toggle('miss', f === false); });
    if (need != null) $('spRes').innerHTML = '<b>' + hit + '</b> of ' + models.length + ' model' + (models.length === 1 ? '' : 's') + ' cover ' + fmt(need) + ' ' + M.u;
  }
  $('spR').addEventListener('input', function(){ need = +this.value; var s = SC.step / 10; need = Math.round(need / s) * s; draw(false); });
  $('spIn').addEventListener('input', function(){ var v = parseFloat(this.value); need = isFinite(v) ? Math.max(0, v) : null; draw(false); });
  $('spX').addEventListener('click', function(){ need = null; draw(false); });
  draw(true);

  $('sbMore').innerHTML = SUB.filter(function(s){ return s !== sub; }).sort(function(a, b){ return (b.f === sub.f) - (a.f === sub.f); }).map(function(s){
    return '<a class="mo" href="subcategory.html?s=' + s.id + '"><span class="mono">' + (s.f === sub.f ? 'Same family' : FAM[s.f]) + '</span><b>' + esc(s.n) + '</b><span class="mo-th" aria-hidden="true">' + s.p.map(function(c){ return '<img src="' + IMG(by[c]) + '" alt="" loading="lazy">'; }).join('') + '</span><span class="mo-f mono">' + s.p.length + ' model' + (s.p.length === 1 ? '' : 's') + ' ' + ARR + '</span></a>';
  }).join('');
})();
