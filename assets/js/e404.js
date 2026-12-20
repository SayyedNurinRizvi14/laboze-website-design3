(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var D = JSON.parse($('e4D').textContent).filter(function(d){ return d[0] !== '404.html'; });
  var P = JSON.parse($('pd').textContent);
  P.forEach(function(p){ D.push(['description.html?p=' + p.code, p.name, p.code]); });

  var path = location.pathname.split('/').pop() || '';
  var shown = decodeURIComponent(location.pathname + location.search).replace(/^\/+/, '');
  $('e4U').textContent = shown;
  $('e4Mail').href = 'mailto:sayyednurinr@gmail.com?subject=' + encodeURIComponent('Broken link on the Laboze website') + '&body=' + encodeURIComponent('This address did not open: ' + location.href + (document.referrer ? '\nI came from: ' + document.referrer : ''));

  function lev(a, b){
    var m = a.length, n = b.length, d = []; if (!m) return n; if (!n) return m;
    for (var i = 0; i <= m; i++) d[i] = [i];
    for (var j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) for (j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  var clean = function(s){ return s.toLowerCase().replace(/\.html?$/, '').replace(/[^a-z0-9]/g, ''); };
  var guess = clean(path);
  if (guess && guess !== '404') {
    var best = null, bs = 1e9;
    D.forEach(function(d){ if (d[0].indexOf('?') > -1) return; var s = Math.min(lev(guess, clean(d[0])), lev(guess, clean(d[1]))); if (s < bs) { bs = s; best = d; } });
    if (best && bs <= Math.max(2, Math.floor(guess.length * .4))) {
      $('e4B').hidden = false;
      $('e4B').innerHTML = '<p class="mono">Did you mean</p><a href="' + best[0] + '"><b>' + esc(best[1]) + '</b><small>' + esc(best[2]) + '</small><code class="mono">' + best[0] + '</code></a>';
    }
  }

  var START = ['allproduct.html', 'allcatalog.html', 'checkout.html', 'contactus.html', 'faq.html'];
  function list(){
    var q = $('e4Q').value.trim().toLowerCase(), r;
    if (!q) r = START.map(function(h){ return D.filter(function(d){ return d[0] === h; })[0]; });
    else {
      var w = q.split(/\s+/);
      r = D.map(function(d){ var t = (d[1] + ' ' + d[2] + ' ' + d[0]).toLowerCase(), s = 0; w.forEach(function(x){ var tl = d[1].toLowerCase(); if (tl.indexOf(x) === 0) s += 4; else if (tl.indexOf(x) > -1) s += 3; else if (t.indexOf(x) > -1) s += 1; else s -= 5; }); return [s, d]; })
        .filter(function(x){ return x[0] > 0; }).sort(function(a, b){ return b[0] - a[0]; }).slice(0, 6).map(function(x){ return x[1]; });
    }
    $('e4L').innerHTML = r.length ? r.map(function(d, i){ return '<li><a href="' + d[0] + '"><span class="mono">' + String(i + 1).padStart(2, '0') + '</span><b>' + esc(d[1]) + '</b><small>' + esc(d[2]) + '</small></a></li>'; }).join('') : '<li class="e4-no">Nothing found. Try the <a href="sitemap.html">sitemap</a>.</li>';
  }
  $('e4Q').addEventListener('input', list);
  $('e4Q').addEventListener('keydown', function(e){ if (e.key === 'Enter') { var a = $('e4L').querySelector('a'); if (a) location.href = a.getAttribute('href'); } });
  list();

  var rec = (L.read('lz3-recent', []) || []).map(function(c){ return typeof c === 'string' ? c : c && c.code; }).filter(function(c){ return P.some(function(p){ return p.code === c; }); }).slice(0, 4);
  if (rec.length) {
    $('e4Rc').hidden = false;
    $('e4RcL').innerHTML = rec.map(function(c){ var p = P.filter(function(x){ return x.code === c; })[0]; return '<a href="description.html?p=' + p.code + '"><img src="assets/img/products/' + p.img + '.webp" alt="" loading="lazy"><span>' + esc(p.name) + '</span></a>'; }).join('');
  }

  var cv = $('e4C'), ctx = cv.getContext('2d'), R = $('e4R');
  var dpr = Math.min(2, devicePixelRatio || 1), S = 0, N = 160, parts = [], rpm = 0, target = 240, ang = 0, last = performance.now(), boost = 0;
  function size(){ var w = cv.getBoundingClientRect().width || 200; S = w; cv.width = w * dpr; cv.height = w * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  for (var i = 0; i < N; i++) parts.push({ r: Math.sqrt(Math.random()) * .44 + .02, a: Math.random() * Math.PI * 2, s: .6 + Math.random() * .8, z: Math.random() });
  function frame(t){
    var dt = Math.min(.05, (t - last) / 1000); last = t;
    target = 240 + boost; boost = Math.max(0, boost - dt * 260);
    rpm += (target - rpm) * Math.min(1, dt * 2.2);
    var w = rpm / 60 * Math.PI * 2;
    ang += w * dt;
    var c = S / 2;
    ctx.clearRect(0, 0, S, S);
    var g = ctx.createRadialGradient(c, c * .9, S * .05, c, c, S * .5);
    g.addColorStop(0, 'rgba(242,88,26,.10)'); g.addColorStop(1, 'rgba(242,88,26,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c, c, S * .49, 0, Math.PI * 2); ctx.fill();
    for (var k = 0; k < 3; k++) { ctx.strokeStyle = 'rgba(15,15,13,' + (.06 + k * .03) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(c, c, S * (.18 + k * .1), ang * (.6 - k * .15), ang * (.6 - k * .15) + Math.PI * 1.3); ctx.stroke(); }
    parts.forEach(function(p){
      p.a += w * dt * (0.25 + (0.5 - p.r) * 1.6) * p.s;
      var rr = p.r * S, x = c + Math.cos(p.a) * rr, y = c + Math.sin(p.a) * rr * .96;
      var tail = Math.min(.9, w * .012 * (0.6 - p.r));
      ctx.strokeStyle = p.z > .82 ? 'rgba(242,88,26,.85)' : 'rgba(15,15,13,' + (.25 + p.z * .45).toFixed(2) + ')';
      ctx.lineWidth = p.z > .82 ? 2.2 : 1.4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(c + Math.cos(p.a - tail) * rr, c + Math.sin(p.a - tail) * rr * .96); ctx.stroke();
    });
    ctx.save(); ctx.translate(c, c); ctx.rotate(ang);
    ctx.fillStyle = '#0f0f0d'; var bw = S * .22, bh = S * .055;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2) : ctx.rect(-bw / 2, -bh / 2, bw, bh); ctx.fill();
    ctx.fillStyle = '#f2581a'; ctx.fillRect(-bw * .06, -bh / 2, bw * .12, bh);
    ctx.restore();
    R.textContent = Math.round(rpm) + ' rpm';
    if (!reduce || boost > 0) requestAnimationFrame(frame);
  }
  var dish = cv.parentNode;
  dish.addEventListener('pointermove', function(e){ if (e.pointerType === 'mouse') boost = Math.min(1260, boost + Math.abs(e.movementX || 0) * 4 + Math.abs(e.movementY || 0) * 4); });
  dish.addEventListener('pointerdown', function(){ boost = Math.min(1260, boost + 500); if (reduce) requestAnimationFrame(frame); });
  addEventListener('resize', size);
  size();
  if (reduce) { rpm = 0; frame(performance.now()); } else requestAnimationFrame(frame);
})();
