(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var P = JSON.parse($('pd').textContent);
  var FAM = { sh: 'Shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  (function viewer(){
    var order = [4, 0, 8, 7, 1, 11, 6, 3, 9, 5, 2, 10].map(function(i){ return P[i]; });
    var i = 0, timer, DUR = 5200, plate = $('plate'), prog = $('plProg'), stage = $('plStage');
    prog.innerHTML = order.map(function(p, k){ return '<button role="tab" aria-label="' + esc(p.name) + '" aria-selected="false" data-k="' + k + '"></button>'; }).join('');
    var bars = prog.querySelectorAll('button');
    plate.style.setProperty('--dur', DUR + 'ms');
    function show(k, quiet){
      i = (k + order.length) % order.length; var p = order[i];
      bars.forEach(function(b, n){ b.classList.toggle('done', n < i); b.classList.remove('on'); b.setAttribute('aria-selected', n === i); });
      void bars[i].offsetWidth; bars[i].classList.add('on');
      var wrap = $('plImg'), cos = [$('co1'), $('co2'), $('co3')];
      var apply = function(){
        var im = wrap.querySelector('img'); im.src = IMG(p); im.alt = p.name;
        $('plN').textContent = String(i + 1).padStart(2, '0'); $('plCode').textContent = p.code; $('plFam').textContent = FAM[p.fam];
        $('plName').textContent = p.name; $('plLink').href = 'description.html?p=' + encodeURIComponent(p.code);
        cos.forEach(function(c, n){ var s = p.spec[n] || ['', '']; c.querySelector('.mono').textContent = s[0]; c.querySelector('b').textContent = s[1]; c.classList.remove('out'); });
        wrap.classList.remove('out');
      };
      if (quiet || window.LZ3.reduce) { apply(); return; }
      wrap.classList.add('out'); cos.forEach(function(c){ c.classList.add('out'); });
      setTimeout(apply, 320);
    }
    function loop(){ clearTimeout(timer); if (plate.classList.contains('paused')) return; timer = setTimeout(function(){ show(i + 1); loop(); }, DUR); }
    $('plPrev').addEventListener('click', function(){ show(i - 1); loop(); });
    $('plNext').addEventListener('click', function(){ show(i + 1); loop(); });
    prog.addEventListener('click', function(e){ var b = e.target.closest('button'); if (b) { show(+b.dataset.k); loop(); } });
    plate.addEventListener('pointerenter', function(){ plate.classList.add('paused'); clearTimeout(timer); });
    plate.addEventListener('pointerleave', function(){ plate.classList.remove('paused'); show(i, true); loop(); });
    plate.addEventListener('focusin', function(){ plate.classList.add('paused'); clearTimeout(timer); });
    plate.addEventListener('focusout', function(e){ if (!plate.contains(e.relatedTarget)) { plate.classList.remove('paused'); loop(); } });
    plate.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') { show(i + 1); } else if (e.key === 'ArrowLeft') { show(i - 1); } });
    stage.addEventListener('pointermove', function(e){
      var r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      stage.style.setProperty('--x', x + 'px'); stage.style.setProperty('--y', y + 'px');
      $('plXY').textContent = 'X ' + (x / r.width * 300).toFixed(1).padStart(5, '0') + ' · Y ' + (y / r.height * 300).toFixed(1).padStart(5, '0') + ' mm';
    });
    document.addEventListener('visibilitychange', function(){ if (document.hidden) clearTimeout(timer); else loop(); });
    show(0, true); if (!window.LZ3.reduce) loop(); else bars[0].classList.add('done');
  })();

  (function ticker(){
    var items = P.map(function(p){ return '<span><i></i>' + esc(p.code) + ' · ' + esc(p.name) + '</span>'; }).join('');
    $('tick').innerHTML = items + items;
  })();

  (function stats(){
    if (window.LZ3.reduce || !('IntersectionObserver' in window)) return;
    var els = document.querySelectorAll('[data-count]');
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, sm = el.querySelector('small'), smH = sm ? sm.outerHTML : '', t0 = performance.now();
        (function f(t){ var k = Math.min(1, (t - t0) / 1300), v = Math.round(to * (1 - Math.pow(1 - k, 4))); el.innerHTML = v + smH; if (k < 1) requestAnimationFrame(f); })(t0);
      });
    }, { threshold: .6 });
    els.forEach(function(el){ io.observe(el); });
  })();

  (function families(){
    var D = [
      { k: 'sh', d: 'Orbital, linear and 3D motion for culture flasks, extraction and mixing.', r: ['Speed', '10 – 500 rpm'] },
      { k: 'st', d: 'Stirring with and without heating, from small beakers to large volumes.', r: ['Speed', '50 – 1600 rpm'] },
      { k: 'us', d: 'Cavitation cleaning for glassware, parts and instruments, bench to multi-tank.', r: ['Capacity', '0.8 – 45 L'] }
    ];
    $('fams').innerHTML = D.map(function(f, n){
      var ps = P.filter(function(p){ return p.fam === f.k; });
      return '<a class="fam rv" href="category.html?f=' + f.k + '"><span class="no">0' + (n + 1) + '</span><h3>' + FAM[f.k] + '</h3><p>' + f.d + '</p><span class="rg"><small>' + f.r[0] + '</small>' + f.r[1] + '</span><span class="ct">' + ps.length + '<small>Models</small></span><span class="go">' + ARR + '</span><span class="thumbs" aria-hidden="true">' + ps.slice(0, 4).map(function(p){ return '<img src="' + IMG(p) + '" alt="" loading="lazy">'; }).join('') + '</span></a>';
    }).join('');
  })();

  (function finder(){
    var CFG = {
      speed: { lbl: 'Required speed', u: 'rpm', min: 0, max: 1700, step: 10, val: 300, ticks: [0, 400, 800, 1200, 1700] },
      vol: { lbl: 'Required volume', u: 'L', min: 0, max: 70, step: .5, val: 8, ticks: [0, 20, 40, 70] },
      temp: { lbl: 'Required temperature', u: '°C', min: 0, max: 100, step: 1, val: 40, ticks: [0, 25, 50, 75, 100] }
    };
    var mode = 'speed', R = $('fdR');
    function rangeOf(p){ var v = p[mode]; if (v == null) return null; return Array.isArray(v) ? v : [0, v]; }
    function fmt(v){ return (Math.round(v * 10) / 10).toLocaleString('en-IN'); }
    function build(){
      var c = CFG[mode];
      R.min = c.min; R.max = c.max; R.step = c.step; R.value = c.val;
      $('fdLbl').textContent = c.lbl; $('fdU').textContent = c.u;
      $('fdScale').innerHTML = '<span>' + c.min + '</span><span>' + c.max + ' ' + c.u + '</span>';
      $('fdAxis').innerHTML = c.ticks.map(function(t){ return '<span>' + t + '</span>'; }).join('');
      var list = P.filter(function(p){ return rangeOf(p); });
      $('fdRows').innerHTML = list.map(function(p){
        var r = rangeOf(p), a = r[0] / c.max * 100, b = Math.min(100, r[1] / c.max * 100);
        var lab = Array.isArray(p[mode]) ? r[0] + ' – ' + r[1] + ' ' + c.u : 'up to ' + r[1] + ' ' + c.u;
        return '<div class="fd-row" data-a="' + r[0] + '" data-b="' + r[1] + '"><span class="nm">' + esc(p.name) + '<small>' + p.code + '</small></span><span class="tr"><span class="bar' + (b - a > 34 ? ' in' : '') + '" style="--a:' + a + '%;--b:' + b + '%"><em>' + lab + '</em></span></span></div>';
      }).join('') + '<i class="fd-line" id="fdLine" aria-hidden="true"></i>';
      upd();
    }
    function upd(){
      var c = CFG[mode], v = +R.value, hits = [];
      $('fdOut').textContent = fmt(v);
      var line = $('fdLine'); if (line) line.style.setProperty('--p', (v - c.min) / (c.max - c.min));
      document.querySelectorAll('.fd-row').forEach(function(row){
        var ok = v >= +row.dataset.a && v <= +row.dataset.b && v > 0;
        row.classList.toggle('hit', ok); row.classList.toggle('miss', !ok);
        if (ok) hits.push(row.querySelector('.nm').firstChild.textContent);
      });
      $('fdRes').innerHTML = hits.length ? '<b>' + hits.length + ' model' + (hits.length > 1 ? 's' : '') + '</b> cover ' + fmt(v) + ' ' + c.u + ': ' + hits.map(esc).join(', ') + '.<br><a href="compare.html">Compare them →</a>' : 'No listed model covers <b>' + fmt(v) + ' ' + c.u + '</b>. <a href="contactus.html">Ask the team →</a>';
    }
    document.querySelectorAll('input[name=fdp]').forEach(function(r){ r.addEventListener('change', function(){ mode = r.value; build(); }); });
    R.addEventListener('input', upd);
    build();
  })();

  (function catalogue(){
    var car = $('car'), cur = 'all';
    car.innerHTML = P.map(function(p){
      var on = window.LZ3.has(p.code);
      return '<article class="card" data-f="' + p.fam + '"><div class="card-top"><b>' + p.code + '</b><span>' + FAM[p.fam] + '</span></div><div class="card-img"><img src="' + IMG(p) + '" alt="' + esc(p.name) + '" loading="lazy" width="400" height="300"></div><h3>' + esc(p.name) + '</h3><dl>' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + encodeURIComponent(p.code) + '">Details</a><button type="button" data-add="' + p.code + '" class="' + (on ? 'in' : '') + '" aria-pressed="' + on + '">' + (on ? 'In list ✓' : '+ Enquiry') + '</button></div></article>';
    }).join('');
    var counts = { all: P.length }; P.forEach(function(p){ counts[p.fam] = (counts[p.fam] || 0) + 1; });
    $('chips').innerHTML = [['all', 'All'], ['sh', 'Shakers'], ['st', 'Stirrers'], ['us', 'Ultrasonic']].map(function(c){ return '<button class="chip" type="button" data-c="' + c[0] + '" aria-pressed="' + (c[0] === cur) + '">' + c[1] + ' <small>' + counts[c[0]] + '</small></button>'; }).join('');
    $('chips').addEventListener('click', function(e){
      var b = e.target.closest('[data-c]'); if (!b) return; cur = b.dataset.c;
      $('chips').querySelectorAll('.chip').forEach(function(x){ x.setAttribute('aria-pressed', x === b); });
      var go = function(){ car.querySelectorAll('.card').forEach(function(c){ c.hidden = cur !== 'all' && c.dataset.f !== cur; }); car.scrollTo({ left: 0 }); };
      if (document.startViewTransition && !window.LZ3.reduce) { var vt = document.startViewTransition(go); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(pr){ pr && pr.catch(function(){}); }); } else go();
    });
    car.addEventListener('click', function(e){
      var b = e.target.closest('[data-add]'); if (!b) return; var c = b.dataset.add, p = P.find(function(x){ return x.code === c; });
      if (window.LZ3.has(c)) { window.LZ3.remove(c); b.classList.remove('in'); b.textContent = '+ Enquiry'; b.setAttribute('aria-pressed', 'false'); window.LZ3.toast(p.name + ' removed from your list'); }
      else { window.LZ3.add(c, 1); b.classList.add('in'); b.textContent = 'In list ✓'; b.setAttribute('aria-pressed', 'true'); window.LZ3.toast(p.name + ' added to your enquiry list'); }
    });
    var step = function(d){ var c = car.querySelector('.card:not([hidden])'); var w = c ? c.getBoundingClientRect().width + 16 : 300; car.scrollBy({ left: d * w, behavior: 'smooth' }); };
    $('carP').addEventListener('click', function(){ step(-1); });
    $('carN').addEventListener('click', function(){ step(1); });
  })();

  (function fields(){
    var F = [
      ['Research', 'research', 'Universities and institutes running long, repeatable protocols.'],
      ['Pharma', 'pharma', 'Formulation, dissolution and QC benches that need consistent results.'],
      ['Diagnostics', 'diagnostics', 'Hospital and clinical labs preparing samples every day.'],
      ['Food testing', 'food', 'Extraction and sample preparation for quality and safety checks.'],
      ['Education', 'education', 'Teaching labs where instruments must be simple and robust.'],
      ['Industrial QC', 'industrial', 'Production quality control and cleaning of parts and tools.']
    ];
    var ph = $('fldPh');
    ph.insertAdjacentHTML('afterbegin', F.map(function(f, n){ return '<img src="assets/img/photo/' + f[1] + '.webp" alt="" loading="lazy"' + (n === 0 ? ' class="on"' : '') + '>'; }).join(''));
    $('fldList').innerHTML = F.map(function(f, n){ return '<div class="fld' + (n === 0 ? ' on' : '') + '" tabindex="0" data-n="' + n + '"><span class="no">0' + (n + 1) + '</span><h3>' + f[0] + '</h3><svg class="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg><p>' + f[2] + '</p></div>'; }).join('');
    var imgs = ph.querySelectorAll('img'), rows = $('fldList').querySelectorAll('.fld');
    function set(n){ rows.forEach(function(r, k){ r.classList.toggle('on', k === n); }); imgs.forEach(function(im, k){ im.classList.toggle('on', k === n); }); $('fldCap').textContent = F[n][0]; $('fldNo').textContent = '0' + (n + 1) + ' of 06'; }
    rows.forEach(function(r){ var n = +r.dataset.n; r.addEventListener('pointerenter', function(){ set(n); }); r.addEventListener('focus', function(){ set(n); }); r.addEventListener('click', function(){ set(n); }); });
  })();

  (function quote(){
    var sel = $('qI'), f = $('qForm');
    sel.insertAdjacentHTML('beforeend', P.map(function(p){ return '<option value="' + p.code + '"><img src="' + IMG(p) + '" alt="">' + esc(p.name) + '<small>' + p.code + '</small></option>'; }).join(''));
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var bad = Array.prototype.find.call(f.querySelectorAll('[required]'), function(x){ return !x.checkValidity(); });
      if (bad) { bad.focus(); bad.reportValidity(); return; }
      var d = new FormData(f), r = { ref: 'LZ3-' + Date.now().toString(36).toUpperCase().slice(-6), date: new Date().toISOString() };
      d.forEach(function(v, k){ r[k] = String(v).slice(0, 2000); });
      var list = window.LZ3.read('lz3-requests', []); if (!Array.isArray(list)) list = []; list.unshift(r); window.LZ3.write('lz3-requests', list.slice(0, 30));
      location.href = 'thankyou.html?ref=' + encodeURIComponent(r.ref);
    });
  })();
})();
