(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent);
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var FAMN = { sh: 'Shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var F = {
    sh: { name: 'Laboratory shakers', t1: 'Laboratory', t2: 'shakers.',
      p: 'Controlled, repeatable motion for culturing, mixing, extraction and staining, from 3D oscillators to temperature-controlled desktop shakers.',
      m: ['speed', 'temp'],
      q: [['What will you shake most often?', [['small', 'Tubes and small flasks'], ['large', 'Large flasks or many samples'], ['gel', 'Gels and membranes']]], ['Do you need temperature control?', [['temp', 'Yes, controlled temperature'], ['notemp', 'No, room temperature is fine']]], ['What matters most?', [['digital', 'Precise digital control'], ['simple', 'Simple everyday use'], ['gentle', 'Gentle 3D motion']]]],
      score: { 'BZDS-502': { gel: 2, gentle: 3, small: 1, notemp: 1 }, 'BZSS-501': { small: 2, simple: 3, notemp: 1 }, 'BZDTS-501': { large: 3, temp: 4, digital: 1 }, 'BZSK-501': { small: 1, large: 1, digital: 3, notemp: 1 } } },
    st: { name: 'Magnetic stirrers', t1: 'Magnetic', t2: 'stirrers.',
      p: 'Clean, steady magnetic stirring for solution preparation, media and titration, with hotplate models for heating and stirring in one step.',
      m: ['speed', 'vol'],
      q: [['How much do you usually stir?', [['small', 'Small volumes'], ['mid', 'Up to 10 L'], ['big', 'Around 20 L']]], ['Do you need heating while stirring?', [['heat', 'Yes, heat and stir'], ['noheat', 'No heating needed']]], ['How do you prefer to control it?', [['digital', 'Digital control panel'], ['simple', 'Simple knob control']]]],
      score: { 'BZHMS-501': { big: 3, heat: 3, mid: 1 }, 'BZLM-501': { mid: 3, noheat: 2, digital: 1 }, 'BZHS-601': { heat: 3, digital: 3, small: 1 }, 'BZMS-501': { small: 2, mid: 1, simple: 3, noheat: 2 } } },
    us: { name: 'Ultrasonic cleaners', t1: 'Ultrasonic', t2: 'cleaners.',
      p: 'Ultrasonic cleaning for glassware, instruments and parts, plus degassing and dissolving samples, from mini units to multi-tank systems.',
      m: ['vol', 'temp'],
      q: [['What will you clean most?', [['small', 'Small items and pipettes'], ['glass', 'Glassware and instruments'], ['large', 'Large parts or batches']]], ['Do you need a heated bath?', [['heat', 'Yes, heated cleaning'], ['noheat', 'No heating needed']]], ['How does your workflow run?', [['single', 'Clean in one tank'], ['multi', 'Clean, rinse and dry in steps']]]],
      score: { 'BZUM-501': { small: 3, noheat: 1, single: 2 }, 'BZMU-501': { glass: 3, heat: 3, single: 1 }, 'BZUC-603': { glass: 2, large: 1, single: 2, noheat: 1 }, 'BZMTU-501': { large: 3, heat: 2, multi: 4 } } }
  };
  var MET = {
    speed: { t: 'Speed', u: 'rpm', get: function(p){ return p.speed ? [p.speed[0], p.speed[1]] : null; } },
    vol: { t: 'Volume', u: 'L', get: function(p){ return p.vol != null ? [0, p.vol] : null; } },
    temp: { t: 'Temperature', u: '°C', get: function(p){ return p.temp ? [p.temp[0], p.temp[1]] : null; } }
  };
  var ALIAS = { shaker: 'sh', shakers: 'sh', stirrer: 'st', stirrers: 'st', ultrasonic: 'us' };
  var qf = (new URLSearchParams(location.search).get('f') || 'sh').toLowerCase();
  var fam = F[qf] ? qf : (ALIAS[qf] || 'sh');
  var ans = [];

  function items(k){ return P.filter(function(p){ return p.fam === (k || fam); }); }
  function nice(v){ var e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
  function fmt(v){ return (Math.round(v * 10) / 10).toLocaleString('en-GB'); }

  $('cgG').innerHTML = P.map(function(x){
    return '<article class="card" data-code="' + x.code + '" data-f="' + x.fam + '"><div class="card-top"><b>' + x.code + '</b><span>' + FAMN[x.fam] + '</span></div><div class="card-img"><img src="' + IMG(x) + '" alt="' + esc(x.name) + '" loading="lazy" width="400" height="300"></div><h3>' + esc(x.name) + '</h3><dl>' + x.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + encodeURIComponent(x.code) + '">Details</a><button type="button" data-add="' + x.code + '">+ Enquiry</button></div></article>';
  }).join('');

  function sync(){
    document.querySelectorAll('[data-add]').forEach(function(b){ var on = L.has(b.dataset.add); b.classList.toggle('in', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In list ✓' : '+ Enquiry'; });
    var ge = $('gdEnq'); if (ge) { var on = L.has(ge.dataset.c); ge.firstChild.textContent = on ? 'In enquiry list ✓ ' : 'Add to enquiry '; ge.classList.toggle('in', on); }
  }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return; var c = b.dataset.add, x = P.find(function(y){ return y.code === c; });
    if (L.has(c)) { L.remove(c); L.toast(x.name + ' removed from your list'); } else { L.add(c, 1); L.toast(x.name + ' added to your enquiry list'); }
    sync();
  });
  document.addEventListener('lz3:enq', sync);

  function hero(){
    var f = F[fam], list = items();
    if ($('cgCr')) { $('cgCr').textContent = f.name; } $('cgTag').textContent = f.name;
    $('cgT1').textContent = f.t1; $('cgT2').textContent = f.t2; $('cgP').textContent = f.p;
    var st = ['<div><b>' + list.length + '</b><span>Models</span></div>'];
    ['speed', 'vol', 'temp'].forEach(function(k){
      var rs = list.map(MET[k].get).filter(Boolean); if (!rs.length) return;
      var lo = Math.min.apply(null, rs.map(function(r){ return r[0]; })), hi = Math.max.apply(null, rs.map(function(r){ return r[1]; }));
      st.push('<div><b>' + (k === 'vol' ? 'Up to ' + fmt(hi) : fmt(lo) + '–' + fmt(hi)) + '<small>' + MET[k].u + '</small></b><span>' + MET[k].t + '</span></div>');
    });
    $('cgSt').innerHTML = st.join('');
    $('cgGal').innerHTML = list.map(function(p, i){
      return '<a class="gl' + (i === 0 ? ' on' : '') + '" href="description.html?p=' + p.code + '" style="--i:' + i + '"><span class="gl-no mono">0' + (i + 1) + '</span><img src="' + IMG(p) + '" alt="" loading="' + (i ? 'lazy' : 'eager') + '"><span class="gl-tx"><span class="mono">' + p.code + '</span><b>' + esc(p.name) + '</b><small>' + esc(p.spec[0][0]) + ' · ' + esc(p.spec[0][1]) + '</small></span><span class="gl-go">' + ARR + '</span></a>';
    }).join('');
    document.title = f.name + ' — Laboze';
    $('cgSw').querySelectorAll('[data-f]').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.f === fam); b.tabIndex = b.dataset.f === fam ? 0 : -1; });
    swBar();
  }
  function swBar(){ var a = $('cgSw').querySelector('[aria-selected=true]'); if (!a) return; $('cgSwB').style.setProperty('--x', a.offsetLeft + 'px'); $('cgSwB').style.setProperty('--w', a.offsetWidth + 'px'); }
  addEventListener('resize', swBar);
  $('cgGal').addEventListener('pointerover', function(e){ var a = e.target.closest('.gl'); if (!a || a.classList.contains('on')) return; $('cgGal').querySelectorAll('.gl').forEach(function(x){ x.classList.toggle('on', x === a); }); });
  $('cgGal').addEventListener('focusin', function(e){ var a = e.target.closest('.gl'); if (!a) return; $('cgGal').querySelectorAll('.gl').forEach(function(x){ x.classList.toggle('on', x === a); }); });

  function range(){
    var f = F[fam], list = items();
    $('rgP').textContent = 'Each bar shows the published range of a model. Where a figure is not listed for a model, the row says so.';
    $('rg').innerHTML = f.m.map(function(k){
      var M = MET[k], rs = list.map(M.get), hi = nice(Math.max.apply(null, rs.filter(Boolean).map(function(r){ return r[1]; })));
      var ticks = [0, .25, .5, .75, 1].map(function(t){ return '<span style="--t:' + t + '">' + fmt(hi * t) + '</span>'; }).join('');
      return '<figure class="rg-c"><figcaption><b>' + M.t + '</b><span class="mono">' + M.u + '</span></figcaption><div class="rg-ax mono" aria-hidden="true">' + ticks + '</div>' + list.map(function(p, i){
        var r = rs[i];
        var txt = r ? (k === 'vol' ? fmt(r[1]) : (r[0] === r[1] ? fmt(r[1]) : fmt(r[0]) + ' – ' + fmt(r[1]))) + ' ' + M.u : 'Not listed';
        return '<a class="rg-r' + (r ? '' : ' na') + '" href="description.html?p=' + p.code + '"><span class="rg-n"><b class="mono">' + p.code + '</b>' + esc(p.name) + '</span><span class="rg-t">' + (r ? '<i style="--a:' + (r[0] / hi * 100).toFixed(2) + '%;--b:' + Math.max(1.2, (r[1] - r[0]) / hi * 100).toFixed(2) + '%"></i>' : '') + '</span><span class="rg-v mono">' + txt + '</span></a>';
      }).join('') + '</figure>';
    }).join('');
  }

  function quiz(){
    var f = F[fam], box = $('gdBox'), step = ans.length, N = f.q.length;
    $('gdProg').style.transform = 'scaleX(' + (step / N) + ')';
    $('gdSteps').querySelectorAll('li').forEach(function(li, i){ li.classList.toggle('on', i === step); li.classList.toggle('done', i < step); });
    if (step < N) {
      var q = f.q[step];
      box.innerHTML = '<div class="gd-card" key="' + step + '"><p class="mono gd-n">Question ' + (step + 1) + ' of ' + N + '</p><h3>' + esc(q[0]) + '</h3><div class="gd-o">' + q[1].map(function(o, i){ return '<button type="button" data-a="' + o[0] + '"><span class="mono">' + String.fromCharCode(65 + i) + '</span>' + esc(o[1]) + ARR + '</button>'; }).join('') + '</div>' + (step ? '<button type="button" class="gd-back" data-x="back">← Back</button>' : '') + '</div>';
      return;
    }
    var list = items().map(function(p){ var s = 0, sc = f.score[p.code] || {}; ans.forEach(function(a){ s += sc[a] || 0; }); return { p: p, s: s }; }).sort(function(a, b){ return b.s - a.s; });
    var top = Math.max(1, list[0].s), best = list[0].p, nxt = list[1] && list[1].s > 0 ? list[1].p : null;
    box.innerHTML = '<div class="gd-card gd-res"><p class="mono gd-n">Your match</p><div class="gd-best"><img src="' + IMG(best) + '" alt=""><div><span class="mono">' + best.code + '</span><h3>' + esc(best.name) + '</h3><p>' + best.spec.map(function(s){ return esc(s[0]) + ' ' + esc(s[1]); }).join(' · ') + '</p></div></div>' +
      '<ul class="gd-rank">' + list.map(function(x, i){ var pc = Math.round(x.s / top * 100); return '<li' + (i === 0 ? ' class="b"' : '') + '><a href="description.html?p=' + x.p.code + '">' + esc(x.p.name) + '</a><span class="gd-m"><i style="--w:' + pc + '%"></i></span><b class="mono">' + pc + '%</b></li>'; }).join('') + '</ul>' +
      '<p class="gd-fine mono">Match is relative to the best fit for your answers</p>' +
      '<div class="gd-a"><button class="btn" type="button" id="gdEnq" data-c="' + best.code + '">Add to enquiry ' + ARR.replace('aria-hidden="true"', 'class="ar" aria-hidden="true"') + '</button><a class="btn ghost" href="description.html?p=' + best.code + '">View details</a></div>' +
      (nxt ? '<p class="gd-alt">Also worth a look: <a href="description.html?p=' + nxt.code + '">' + esc(nxt.name) + '</a> <button type="button" data-x="cmp" data-a1="' + best.code + '" data-a2="' + nxt.code + '">Compare both</button></p>' : '') +
      '<button type="button" class="gd-back" data-x="again">↺ Start again</button></div>';
    sync();
  }
  $('gdBox').addEventListener('click', function(e){
    var a = e.target.closest('[data-a]'); if (a) { ans.push(a.dataset.a); go(quiz); return; }
    var x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'back') { ans.pop(); go(quiz); }
    else if (x.dataset.x === 'again') { ans = []; go(quiz); }
    else if (x.dataset.x === 'cmp' && L.cmp) { [x.dataset.a1, x.dataset.a2].forEach(function(c){ if (!L.cmp.has(c)) L.cmp.toggle(c); }); L.toast('Added to compare'); }
  });
  $('gdBox').addEventListener('click', function(e){
    var b = e.target.closest('#gdEnq'); if (!b) return; var c = b.dataset.c, x = P.find(function(y){ return y.code === c; });
    if (!L.has(c)) { L.add(c, 1); L.toast(x.name + ' added to your enquiry list'); } sync();
  });

  function grid(){
    $('cgG').querySelectorAll('.card').forEach(function(c){ c.hidden = c.dataset.f !== fam; });
    $('mdAll').href = 'allproduct.html?f=' + fam;
  }
  function other(){
    $('ot').innerHTML = ['sh', 'st', 'us'].filter(function(k){ return k !== fam; }).map(function(k){
      var ps = items(k);
      return '<a class="ot-c" href="category.html?f=' + k + '" data-f="' + k + '"><span class="mono">' + ps.length + ' models</span><b>' + F[k].name + '</b><span class="ot-th" aria-hidden="true">' + ps.map(function(p){ return '<img src="' + IMG(p) + '" alt="" loading="lazy">'; }).join('') + '</span><span class="ot-go">' + ARR + '</span></a>';
    }).join('');
  }
  $('ot').addEventListener('click', function(e){ var a = e.target.closest('[data-f]'); if (!a || e.metaKey || e.ctrlKey) return; e.preventDefault(); switchTo(a.dataset.f, true); });

  function go(fn){
    if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
  }
  function all(){ hero(); range(); ans = []; quiz(); grid(); other(); sync(); }
  function switchTo(k, top){
    if (!F[k] || k === fam) return;
    fam = k;
    try { history.replaceState(null, '', location.pathname + '?f=' + k); } catch (e) {}
    if (top) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    go(all);
  }
  var tabs = [].slice.call($('cgSw').querySelectorAll('[data-f]'));
  tabs.forEach(function(b, i){
    b.addEventListener('click', function(){ switchTo(b.dataset.f); });
    b.addEventListener('keydown', function(e){
      var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null; if (n === null) return;
      e.preventDefault(); var t = tabs[(n + tabs.length) % tabs.length]; t.focus(); switchTo(t.dataset.f);
    });
  });
  all();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(swBar);
})();
