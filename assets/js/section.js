(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), Z = JSON.parse($('scd').textContent);
  var by = {}; P.forEach(function(p){ by[p.code] = p; });
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var GEO = {
    culture: { r: [60, 60, 280, 190], room: 'Incubation room', eq: [[90, 110, 70, 60], [180, 110, 60, 50], [255, 110, 60, 50]], lab: [76, 232] },
    gentle: { r: [380, 60, 240, 120], room: 'Bench A', eq: [[460, 92, 70, 44]], lab: [396, 164] },
    heat: { r: [660, 60, 280, 170], room: 'Fume hood', eq: [[700, 110, 80, 60], [810, 110, 80, 60]], lab: [676, 212], hood: true },
    prep: { r: [400, 270, 300, 130], room: 'Central island', eq: [[440, 300, 90, 60], [570, 300, 90, 60]], lab: [416, 384] },
    clean: { r: [60, 410, 300, 170], room: 'Sink bench', eq: [[90, 470, 60, 44], [170, 470, 70, 50], [260, 470, 70, 50]], lab: [76, 562], sink: true },
    wash: { r: [640, 410, 300, 170], room: 'Wash room', eq: [[680, 460, 220, 70]], lab: [656, 562], tanks: true }
  };
  var cur = null, plan = L.read('lz3-plan', []);
  if (!Array.isArray(plan)) plan = [];
  plan = plan.filter(function(id){ return Z.some(function(z){ return z.id === id; }); });

  function svg(){
    var g = '';
    g += '<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="currentColor" stroke-width="1.2"/></pattern><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="rgba(15,15,13,.07)" stroke-width="1"/></pattern></defs>';
    g += '<rect x="0" y="0" width="1000" height="660" fill="url(#grid)"/>';
    g += '<g class="dim"><line x1="40" y1="22" x2="960" y2="22"/><line x1="40" y1="14" x2="40" y2="30"/><line x1="960" y1="14" x2="960" y2="30"/><text x="500" y="16" text-anchor="middle">12 000</text>';
    g += '<line x1="978" y1="40" x2="978" y2="600"/><line x1="970" y1="40" x2="986" y2="40"/><line x1="970" y1="600" x2="986" y2="600"/><text x="992" y="320" transform="rotate(90 992 320)" text-anchor="middle">7 500</text></g>';
    g += '<path class="wall draw" d="M40 40H960V600H560M470 600H40V40"/>';
    g += '<path class="wall thin draw" d="M360 40V250M40 250H160M240 250H360M620 410V600M620 410H960M40 400H200M280 400H380V600"/>';
    g += '<path class="door" d="M470 600A90 90 0 0 1 560 510"/><line class="door" x1="470" y1="600" x2="470" y2="510"/>';
    g += '<path class="door" d="M160 250A80 80 0 0 0 240 250"/>';
    g += '<g class="win"><line x1="36" y1="300" x2="36" y2="370"/><line x1="44" y1="300" x2="44" y2="370"/><line x1="964" y1="260" x2="964" y2="360"/><line x1="956" y1="260" x2="956" y2="360"/></g>';
    Z.forEach(function(z, i){
      var G = GEO[z.id], r = G.r, x = r[0], y = r[1], w = r[2], h = r[3];
      var s = '<g class="z" data-z="' + z.id + '" tabindex="0" role="button" aria-label="' + esc(z.n) + ', ' + z.p.length + ' instrument' + (z.p.length > 1 ? 's' : '') + '" style="--i:' + i + '">';
      s += '<rect class="zr" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"/><rect class="zh" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="url(#hatch)"/>';
      s += '<rect class="bench" x="' + (x + 10) + '" y="' + (y + 10) + '" width="' + (w - 20) + '" height="' + (h - 60) + '"/>';
      if (G.hood) s += '<path class="det" d="M' + (x + 10) + ' ' + (y + 30) + 'H' + (x + w - 10) + 'M' + (x + 10) + ' ' + (y + 40) + 'H' + (x + w - 10) + '"/>';
      if (G.sink) s += '<rect class="det" x="' + (x + 90) + '" y="' + (y + 18) + '" width="70" height="34" rx="8"/><rect class="det" x="' + (x + 180) + '" y="' + (y + 18) + '" width="70" height="34" rx="8"/>';
      if (G.tanks) s += '<path class="det" d="M' + (x + 113) + ' ' + (y + 50) + 'V' + (y + 120) + 'M' + (x + 187) + ' ' + (y + 50) + 'V' + (y + 120) + '"/>';
      G.eq.forEach(function(e, k){ var c = z.p[k] || z.p[0]; s += '<rect class="eq" x="' + e[0] + '" y="' + e[1] + '" width="' + e[2] + '" height="' + e[3] + '"/>' + (z.p[k] ? '<text class="eqt" x="' + (e[0] + e[2] / 2) + '" y="' + (e[1] + e[3] / 2 + 3) + '" text-anchor="middle">' + c + '</text>' : ''); });
      s += '<g class="tagz" transform="translate(' + (x + w - 26) + ' ' + (y + 26) + ')"><circle r="15"/><text y="4" text-anchor="middle">0' + (i + 1) + '</text></g>';
      s += '<text class="zl1" x="' + G.lab[0] + '" y="' + (G.lab[1] - 16) + '">' + esc(G.room.toUpperCase()) + '</text><text class="zl2" x="' + G.lab[0] + '" y="' + G.lab[1] + '">' + esc(z.n) + '</text>';
      s += '<rect class="zp-o" x="' + (x - 5) + '" y="' + (y - 5) + '" width="' + (w + 10) + '" height="' + (h + 10) + '"/>';
      s += '</g>';
      g += s;
    });
    g += '<g class="north" transform="translate(500 470)"><circle r="18"/><path d="M0 -14L6 6L0 2L-6 6Z"/><text y="-24" text-anchor="middle">N</text></g>';
    g += '<g class="scale" transform="translate(400 628)"><rect width="40" height="6"/><rect x="40" width="40" height="6" class="w"/><rect x="80" width="40" height="6"/><text x="0" y="-4">0</text><text x="120" y="-4" text-anchor="end">3 m</text></g>';
    g += '<text class="entry" x="515" y="636" text-anchor="middle">ENTRY</text>';
    $('planSvg').innerHTML = '<svg viewBox="0 0 1000 660" role="group" aria-label="Laboratory floor plan with six selectable zones">' + g + '</svg>';
  }

  function panel(){
    var z = cur, k = Z.indexOf(z), inPlan = plan.indexOf(z.id) > -1;
    var allIn = z.p.every(function(c){ return L.has(c); });
    $('zp').innerHTML = '<div class="zp-in" key="' + z.id + '"><div class="zp-h"><span class="zp-no mono">0' + (k + 1) + '</span><span class="mono">' + esc(GEO[z.id].room) + '</span></div>' +
      '<h2>' + esc(z.n) + '</h2><p>' + esc(z.d) + '</p>' +
      '<ul class="zp-l">' + z.p.map(function(c){ var p = by[c], on = L.has(c); return '<li><a href="description.html?p=' + c + '"><img src="' + IMG(p) + '" alt=""><span><b class="mono">' + c + '</b>' + esc(p.name) + '<small>' + esc(p.spec[0][0]) + ' · ' + esc(p.spec[0][1]) + '</small></span></a><button type="button" class="zp-add' + (on ? ' in' : '') + '" data-add="' + c + '" aria-pressed="' + on + '">' + (on ? '✓' : '+') + '<span class="sr-only"> ' + (on ? 'Remove ' : 'Add ') + esc(p.name) + '</span></button></li>'; }).join('') + '</ul>' +
      '<div class="zp-a"><button class="btn" type="button" id="zpAll">' + (allIn ? 'All in enquiry ✓ ' : 'Add all to enquiry ') + ARR + '</button><button type="button" class="zp-plan' + (inPlan ? ' on' : '') + '" id="zpPlan" aria-pressed="' + inPlan + '"><i></i>' + (inPlan ? 'In lab plan' : 'Add section to lab plan') + '</button></div>' +
      '<a class="zp-g" href="blogdetails.html?a=' + encodeURIComponent(z.g) + '">Read the guide for this area ' + ARR + '</a>' +
      '<div class="zp-nav"><button type="button" data-step="-1" aria-label="Previous section"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button><span class="mono">' + (k + 1) + ' of ' + Z.length + '</span><button type="button" data-step="1" aria-label="Next section"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>';
  }
  function marks(){
    document.querySelectorAll('.z').forEach(function(g){ var id = g.dataset.z; g.classList.toggle('on', cur && cur.id === id); g.classList.toggle('pl', plan.indexOf(id) > -1); g.setAttribute('aria-pressed', !!(cur && cur.id === id)); });
    document.querySelectorAll('.zc').forEach(function(c){ var id = c.dataset.z; c.classList.toggle('on', cur && cur.id === id); c.classList.toggle('pl', plan.indexOf(id) > -1); });
  }
  function select(id, scroll){
    var z = Z.find(function(x){ return x.id === id; }); if (!z) return;
    var fn = function(){ cur = z; panel(); marks(); };
    if (document.startViewTransition && !reduce && cur) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
    try { history.replaceState(null, '', location.pathname + '?z=' + id); } catch (e) {}
    if (scroll) { var t = $('plan').getBoundingClientRect().top + scrollY - 96; scrollTo({ top: t, behavior: reduce ? 'auto' : 'smooth' }); }
  }

  function list(){
    $('zl').innerHTML = Z.map(function(z, i){
      return '<button type="button" class="zc" data-z="' + z.id + '"><span class="zc-h"><span class="mono">0' + (i + 1) + '</span><span class="mono">' + z.p.length + ' instrument' + (z.p.length > 1 ? 's' : '') + '</span></span><b>' + esc(z.n) + '</b><span class="zc-d">' + esc(z.d) + '</span><span class="zc-th" aria-hidden="true">' + z.p.map(function(c){ return '<img src="' + IMG(by[c]) + '" alt="" loading="lazy">'; }).join('') + '</span><span class="zc-pl mono">In plan</span></button>';
    }).join('');
  }

  function kit(){
    L.write('lz3-plan', plan);
    var codes = []; plan.forEach(function(id){ Z.find(function(z){ return z.id === id; }).p.forEach(function(c){ if (codes.indexOf(c) < 0) codes.push(c); }); });
    $('kit').hidden = !plan.length;
    document.body.classList.toggle('has-kit', !!plan.length);
    $('kitZ').innerHTML = plan.map(function(id){ var z = Z.find(function(x){ return x.id === id; }); return '<button type="button" data-rm="' + id + '">' + esc(z.n) + ' ✕</button>'; }).join('');
    $('kitN').textContent = codes.length + ' instrument' + (codes.length === 1 ? '' : 's');
    $('kitA').dataset.codes = codes.join(',');
    marks();
  }
  $('kit').addEventListener('click', function(e){
    var r = e.target.closest('[data-rm]'); if (r) { plan = plan.filter(function(x){ return x !== r.dataset.rm; }); kit(); if (cur) panel(); return; }
    if (e.target.closest('#kitX')) { plan = []; kit(); if (cur) panel(); return; }
    if (e.target.closest('#kitA')) {
      var cs = $('kitA').dataset.codes.split(',').filter(Boolean), n = 0;
      cs.forEach(function(c){ if (!L.has(c)) { L.add(c, 1); n++; } });
      L.toast(n ? n + ' instrument' + (n === 1 ? '' : 's') + ' added from your lab plan' : 'Your lab plan is already in the enquiry list');
      if (cur) panel();
    }
  });

  $('planSvg').addEventListener('click', function(e){ var g = e.target.closest('.z'); if (g) select(g.dataset.z); });
  $('planSvg').addEventListener('keydown', function(e){
    var g = e.target.closest('.z'); if (!g) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(g.dataset.z); }
  });
  $('zl').addEventListener('click', function(e){ var c = e.target.closest('.zc'); if (c) select(c.dataset.z, true); });
  $('zp').addEventListener('click', function(e){
    var a = e.target.closest('[data-add]');
    if (a) { var c = a.dataset.add, p = by[c]; if (L.has(c)) { L.remove(c); L.toast(p.name + ' removed from your list'); } else { L.add(c, 1); L.toast(p.name + ' added to your enquiry list'); } panel(); return; }
    if (e.target.closest('#zpAll')) { var n = 0; cur.p.forEach(function(c){ if (!L.has(c)) { L.add(c, 1); n++; } }); L.toast(n ? n + ' instrument' + (n === 1 ? '' : 's') + ' added to your enquiry list' : 'Already in your enquiry list'); panel(); return; }
    if (e.target.closest('#zpPlan')) { var k = plan.indexOf(cur.id); if (k > -1) plan.splice(k, 1); else plan.push(cur.id); kit(); panel(); return; }
    var s = e.target.closest('[data-step]'); if (s) { var i = Z.indexOf(cur); select(Z[(i + (+s.dataset.step) + Z.length) % Z.length].id); }
  });

  svg(); list();
  var q = new URLSearchParams(location.search).get('z');
  cur = Z.find(function(z){ return z.id === q; }) || Z[0];
  panel(); kit();
})();
