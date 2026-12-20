(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var reduce = !!(window.LZ3 && window.LZ3.reduce);
  var PREF = (function(){ try { var x = JSON.parse(localStorage.getItem('lz3-prefs')); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } })();
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var P = []; try { P = JSON.parse($('pd').textContent); } catch (e) {}
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  (function intro(){
    var seen = false; try { seen = sessionStorage.getItem('lz3-intro') === '1'; } catch (e) {}
    if (reduce || seen || location.hash || PREF.intro === false) return;
    try { sessionStorage.setItem('lz3-intro', '1'); } catch (e) {}
    var el = document.createElement('div'); el.className = 'intro'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="intro-c"><img src="assets/img/laboze-mark.png" alt=""><div class="intro-w">' + 'LABOZE'.split('').map(function(c, i){ return '<span style="animation-delay:' + (0.15 + i * 0.05).toFixed(2) + 's">' + c + '</span>'; }).join('') + '</div></div><div class="intro-b"><span>Laboratory equipment<br>Calibrating catalogue</span><span class="intro-n" id="inN">000</span></div><div class="intro-bar"><i></i></div>';
    document.body.appendChild(el); document.body.classList.add('is-intro');
    var n = el.querySelector('#inN'), bar = el.querySelector('.intro-bar'), t0 = performance.now(), D = 1400, ready = document.readyState === 'complete';
    if (!ready) addEventListener('load', function(){ ready = true; });
    setTimeout(function(){ ready = true; }, 4000);
    function tick(t){
      var p = Math.min(ready ? 1 : 0.9, (t - t0) / D), e = p >= 1 ? 1 : 1 - Math.pow(1 - p, 3);
      n.textContent = String(Math.round(e * 100)).padStart(3, '0'); bar.style.setProperty('--p', e.toFixed(3));
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(function(){ el.classList.add('go'); document.body.classList.remove('is-intro'); setTimeout(function(){ el.remove(); }, 1100); }, 180);
    }
    requestAnimationFrame(tick);
  })();

  (function progress(){
    var s = document.createElement('div'); s.className = 'sprog'; s.setAttribute('aria-hidden', 'true'); s.innerHTML = '<i></i>'; document.body.appendChild(s);
    if (CSS.supports && CSS.supports('animation-timeline: scroll()')) return;
    var i = s.firstChild;
    function u(){ var h = document.documentElement.scrollHeight - innerHeight; i.style.setProperty('--sp', h > 0 ? (scrollY / h).toFixed(4) : 0); }
    addEventListener('scroll', u, { passive: true }); addEventListener('resize', u); u();
  })();

  (function kinetic(){
    var h = $('hTitle'); if (!h || PREF.kinetic === false) return;
    var chars = [];
    h.querySelectorAll('b').forEach(function(b){
      var t = b.textContent; b.setAttribute('aria-label', t); b.textContent = '';
      t.split('').forEach(function(c){ if (c === ' ') { b.appendChild(document.createTextNode(' ')); return; } var s = document.createElement('span'); s.className = /[,.;:!?]/.test(c) ? 'ch p' : 'ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = c; b.appendChild(s); chars.push(s); });
    });
    h.setAttribute('aria-label', h.textContent);
    var BASE = 64, MAX = 90, R = 200, raf = 0, mx = -9999, my = -9999;
    function paint(){
      raf = 0;
      chars.forEach(function(c){
        var r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, d = Math.hypot(mx - cx, (my - cy) * 1.6);
        var k = Math.max(0, 1 - d / R); k = k * k * (3 - 2 * k);
        c.style.setProperty('--w', (BASE + (MAX - BASE) * k).toFixed(1)); c.style.setProperty('--k', k.toFixed(3));
      });
    }
    if (reduce) return;
    setTimeout(function(){
      chars.forEach(function(c, i){ setTimeout(function(){ c.style.setProperty('--w', MAX); setTimeout(function(){ c.style.setProperty('--w', BASE); }, 260); }, i * 55); });
    }, document.body.classList.contains('is-intro') ? 2300 : 1000);
    if (!fine) return;
    var hero = h.closest('.hero') || h;
    hero.addEventListener('pointermove', function(e){ mx = e.clientX; my = e.clientY; h.classList.add('kin'); if (!raf) raf = requestAnimationFrame(paint); });
    hero.addEventListener('pointerleave', function(){ mx = my = -9999; h.classList.remove('kin'); if (!raf) raf = requestAnimationFrame(paint); });
  })();

  (function loupe(){
    var plate = $('plate'), st = $('plStage'); if (!plate || !st || !fine) return;
    var L = document.createElement('div'); L.className = 'loupe'; L.setAttribute('aria-hidden', 'true'); L.innerHTML = '<b>×2.5 · Detail</b>'; st.appendChild(L);
    var Z = 2.5, on = false;
    function mv(e){
      var img = $('plImg').querySelector('img'); if (!img) return;
      var sr = st.getBoundingClientRect(), ir = img.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      var nw = img.naturalWidth || 600, nh = img.naturalHeight || 600, sc = Math.min(ir.width / nw, ir.height / nh), dw = nw * sc, dh = nh * sc, ox = ir.left + (ir.width - dw) / 2, oy = ir.top + (ir.height - dh) / 2;
      var inside = x > ox && x < ox + dw && y > oy && y < oy + dh;
      if (inside !== on) { on = inside; L.classList.toggle('on', on); plate.classList.toggle('lens', on); }
      if (!on) return;
      L.style.left = (x - sr.left) + 'px'; L.style.top = (y - sr.top) + 'px';
      L.style.backgroundImage = 'url("' + img.currentSrc + '")';
      L.style.backgroundSize = (dw * Z) + 'px ' + (dh * Z) + 'px';
      L.style.backgroundPosition = (90 - (x - ox) * Z) + 'px ' + (90 - (y - oy) * Z) + 'px';
    }
    st.addEventListener('pointermove', mv);
    st.addEventListener('pointerleave', function(){ on = false; L.classList.remove('on'); plate.classList.remove('lens'); });
  })();

  (function spot(){
    if (!fine) return;
    document.addEventListener('pointermove', function(e){
      var c = e.target.closest && e.target.closest('.card'); if (!c) return;
      var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  })();

  (function magnetic(){
    if (!fine || reduce) return;
    document.querySelectorAll('.hero .btn, .qt .btn, .hdr .btn').forEach(function(b){
      b.classList.add('mag');
      b.addEventListener('pointermove', function(e){ var r = b.getBoundingClientRect(); b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px'; });
      b.addEventListener('pointerleave', function(){ b.style.translate = ''; });
    });
  })();

  (function scramble(){
    if (reduce || !('IntersectionObserver' in window)) return;
    var G = '0123456789ABCDEFXYZ#/';
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){
        if (!en.isIntersecting) return; io.unobserve(en.target);
        var el = en.target, txt = el.textContent, t0 = performance.now(), D = 650;
        (function run(){
          var k = (performance.now() - t0) / D;
          if (k >= 1) { el.textContent = txt; return; }
          el.textContent = txt.split('').map(function(c, i){ return c === ' ' || i / txt.length < k ? c : G[(Math.random() * G.length) | 0]; }).join('');
          setTimeout(run, 40);
        })();
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.tag b').forEach(function(b){ b.classList.add('scr'); io.observe(b); });
  })();

  (function compare(){
    var car = document.querySelector('[data-cmp-root]') || $('car'); if (!car || !P.length) return;
    var MAX = 3, sel = [];
    try { sel = JSON.parse(localStorage.getItem('lz3-cmp') || '[]').filter(function(c){ return P.some(function(p){ return p.code === c; }); }).slice(0, MAX); } catch (e) {}
    var by = function(c){ return P.find(function(p){ return p.code === c; }); };
    var M = [
      ['Max. speed', 'rpm', function(p){ return p.speed ? p.speed[1] : null; }, function(p){ return p.speed ? [p.speed[0], p.speed[1]] : null; }],
      ['Volume', 'L', function(p){ return p.vol != null ? p.vol : null; }, function(p){ return p.vol != null ? [0, p.vol] : null; }],
      ['Max. temperature', '°C', function(p){ return p.temp ? p.temp[1] : null; }, function(p){ return p.temp ? [p.temp[0], p.temp[1]] : null; }]
    ];
    var top = M.map(function(m){ return Math.max.apply(null, P.map(m[2]).filter(function(v){ return v != null; })); });
    var FAM = { sh: 'Shaker', st: 'Magnetic stirrer', us: 'Ultrasonic cleaner' };

    car.querySelectorAll('.card').forEach(function(card){
      var code = card.querySelector('.card-top b').textContent, img = card.querySelector('.card-img');
      var b = document.createElement('button'); b.type = 'button'; b.className = 'cmp-t'; b.dataset.cmp = code; b.innerHTML = '<i></i>Compare'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Compare ' + by(code).name);
      img.appendChild(b);
    });

    var d = document.createElement('aside'); d.className = 'cmp'; d.id = 'cmp'; d.setAttribute('aria-label', 'Compare instruments');
    document.body.appendChild(d);
    var minimised = sel.length < 2;

    function save(){ try { localStorage.setItem('lz3-cmp', JSON.stringify(sel)); } catch (e) {} }
    function sync(){ car.querySelectorAll('.cmp-t').forEach(function(b){ b.setAttribute('aria-pressed', sel.indexOf(b.dataset.cmp) > -1); }); }
    function render(){
      sync(); document.dispatchEvent(new Event('lz3:cmp'));
      d.classList.toggle('on', sel.length > 0); d.classList.toggle('min', minimised);
      if (!sel.length) return;
      var ps = sel.map(by), cols = [0, 1, 2];
      var h = '<div class="cmp-h"><span>Compare</span><b>' + sel.length + ' of ' + MAX + '</b><span class="lb">' + (sel.length < 2 ? 'Pick one more instrument to compare' : 'Highest value in each row is marked') + '</span><span class="sp"></span><button type="button" data-x="min">' + (minimised ? 'Show' : 'Hide') + '</button><button type="button" data-x="clr">Clear</button></div>';
      h += '<div class="cmp-b"><div class="k">Instrument</div>' + cols.map(function(i){
        var p = ps[i]; if (!p) return '<div><div class="cmp-e">Add from catalogue</div></div>';
        return '<div><div class="cmp-p"><img src="assets/img/products/' + p.img + '.webp" alt=""><div><b>' + esc(p.code) + '</b><span>' + esc(p.name) + '</span></div><button type="button" data-rm="' + esc(p.code) + '" aria-label="Remove ' + esc(p.name) + '">✕</button></div></div>';
      }).join('');
      h += '<div class="k">Family</div>' + cols.map(function(i){ var p = ps[i]; return '<div><div class="cmp-v' + (p ? '' : ' na') + '">' + (p ? FAM[p.fam] : '') + '</div></div>'; }).join('');
      M.forEach(function(m, mi){
        var vals = ps.map(function(p){ return m[2](p); }), best = Math.max.apply(null, vals.filter(function(v){ return v != null; }).concat([-1]));
        var multi = vals.filter(function(v){ return v != null; }).length > 1;
        h += '<div class="k">' + m[0] + '</div>' + cols.map(function(i){
          var p = ps[i]; if (!p) return '<div></div>';
          var v = vals[i], r = m[3](p);
          if (v == null) return '<div><div class="cmp-v na">Not listed</div></div>';
          var a = r[0] / top[mi] * 100, w = Math.max(2, (r[1] - r[0]) / top[mi] * 100);
          var txt = r[0] && r[0] !== r[1] ? r[0] + ' – ' + r[1] : String(r[1]);
          return '<div><div class="cmp-v' + (multi && v === best ? ' best' : '') + '">' + txt + '<small>' + m[1] + '</small><span class="tr"><i style="--a:' + a.toFixed(1) + '%;--w:' + w.toFixed(1) + '%"></i></span></div></div>';
        }).join('');
      });
      h += '</div><div class="cmp-f"><a class="btn ghost" href="compare.html?p=' + encodeURIComponent(sel.join(',')) + '" style="color:#fff;border-color:rgba(255,255,255,.3)">Full comparison</a><button class="btn" type="button" data-x="enq">Add all to enquiry</button></div>';
      d.innerHTML = h;
    }
    function toggle(c){
      var k = sel.indexOf(c);
      if (k > -1) sel.splice(k, 1);
      else { if (sel.length >= MAX) { window.LZ3 && window.LZ3.toast('You can compare up to 3 instruments'); return; } sel.push(c); minimised = sel.length < 2; }
      save(); render();
    }
    car.addEventListener('click', function(e){
      var b = e.target.closest('[data-cmp]'); if (!b) return; e.preventDefault(); toggle(b.dataset.cmp);
    });
    if (window.LZ3) window.LZ3.cmp = { toggle: toggle, has: function(c){ return sel.indexOf(c) > -1; } };
    d.addEventListener('click', function(e){
      var r = e.target.closest('[data-rm]'); if (r) { sel = sel.filter(function(c){ return c !== r.dataset.rm; }); save(); render(); return; }
      var x = e.target.closest('[data-x]'); if (!x) return;
      if (x.dataset.x === 'clr') { sel = []; save(); render(); }
      else if (x.dataset.x === 'min') { minimised = !minimised; render(); }
      else if (x.dataset.x === 'enq' && window.LZ3) { sel.forEach(function(c){ if (!window.LZ3.has(c)) window.LZ3.add(c, 1); }); window.LZ3.toast(sel.length + ' instruments added to your enquiry list'); document.dispatchEvent(new Event('lz3:enq')); car.querySelectorAll('[data-add]').forEach(function(b){ if (window.LZ3.has(b.dataset.add)) { b.classList.add('in'); b.textContent = 'In list ✓'; b.setAttribute('aria-pressed', 'true'); } }); }
    });
    addEventListener('keydown', function(e){ if (e.key === 'Escape' && sel.length && !minimised) { minimised = true; render(); } });
    render();
  })();
})();
