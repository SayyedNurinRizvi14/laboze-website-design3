(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function(n){ return String(n).padStart(2, '0'); };
  var src = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var by = function(code){ return P.filter(function(p){ return p.code === code; })[0]; };
  var FAM = { sh: 'Shakers', st: 'Stirrers', us: 'Ultrasonic cleaners' };
  var CATS = [
    { id: 'shaker', fam: 'sh', no: '01', name: 'Laboratory Shakers', t: ['Laboratory', 'Shakers'], tone: 'ink', hero: ['BZSK-501'], desc: 'Orbital, circular, 3D and temperature-controlled shakers, from a compact digital model to a 70 L desktop unit.' },
    { id: 'stirrer', fam: 'st', no: '02', name: 'Magnetic Stirrers', t: ['Magnetic', 'Stirrers'], tone: 'paper', hero: ['BZHS-601'], desc: 'Magnetic, hotplate and large-capacity stirrers for everyday mixing and heating up to 20 L.' },
    { id: 'ultrasonic', fam: 'us', no: '03', name: 'Ultrasonic Cleaners', t: ['Ultrasonic', 'Cleaners'], tone: 'steel', hero: ['BZMU-501'], desc: 'Mini, multi-function, industrial and multi-tank ultrasonic cleaning, from 0.8 L to 45 L.' },
    { id: 'all', no: '04', name: 'Complete Catalog', t: ['Complete', 'Catalog'], tone: 'acc', hero: ['BZDS-502', 'BZHS-601', 'BZMU-501'], desc: 'Every Laboze model in one book, for procurement teams and lab managers.' }
  ];
  CATS.forEach(function(c){ c.ps = c.fam ? P.filter(function(p){ return p.fam === c.fam; }) : P.slice(); });
  var AR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var today = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());

  function pagesOf(c){
    var a = [{ t: 'cover' }, { t: 'toc' }];
    c.ps.forEach(function(p){ a.push({ t: 'prod', p: p }); });
    a.push({ t: 'back' });
    return a.map(function(x, i){ return page(c, x, i, a.length); });
  }
  function foot(c, n){ return '<div class="pg-ft"><span>Laboze · ' + esc(c.name) + '</span><span>' + pad(n) + '</span></div>'; }
  function page(c, x, i, n){
    var tone = c.tone || 'paper';
    if (x.t === 'cover') {
      var hero = c.custom ? c.ps.slice(0, 3) : c.hero.map(by);
      return '<div class="pg pg-cover tone-' + tone + (hero.length > 1 ? ' multi' : '') + '"><div class="pc-top"><img src="assets/img/laboze-logo.png" alt="Laboze" class="pc-logo"><span>' + (c.custom ? 'Custom catalog' : 'Catalog No. ' + c.no) + '</span></div>' +
        '<p class="pc-k">' + (c.custom ? 'Prepared ' + today : '2026 edition') + '</p><h3 class="pc-t"><span>' + esc(c.t[0]) + '</span><span>' + esc(c.t[1]) + '</span></h3>' +
        (c.custom && c.org ? '<p class="pc-for">Prepared for <b>' + esc(c.org) + '</b></p>' : '') + (c.custom && c.note ? '<p class="pc-note">' + esc(c.note) + '</p>' : '') +
        '<div class="pc-im">' + (hero.length ? hero.map(function(p){ return '<img src="' + src(p) + '" alt="">'; }).join('') : '<span class="pc-empty">Pick models to fill your catalog</span>') + '</div>' +
        '<div class="pc-bot"><span>' + pad(c.ps.length) + ' model' + (c.ps.length === 1 ? '' : 's') + '</span><span>' + n + ' pages</span><span>laboze</span></div>' + (tone === 'acc' ? '<i class="pc-rib"></i>' : '') + '</div>';
    }
    if (x.t === 'toc') {
      return '<div class="pg pg-toc"><p class="pg-k">Contents</p><h4 class="pg-h">In this catalog</h4><ol class="toc">' +
        c.ps.map(function(p, k){ return '<li><span class="toc-c">' + p.code + '</span><span class="toc-n">' + esc(p.name) + '</span><i></i><span class="toc-p">' + pad(k + 3) + '</span></li>'; }).join('') +
        '</ol><div class="toc-f">' + Object.keys(FAM).filter(function(f){ return c.ps.some(function(p){ return p.fam === f; }); }).map(function(f){ return '<span>' + FAM[f] + ' · ' + c.ps.filter(function(p){ return p.fam === f; }).length + '</span>'; }).join('') + '</div>' + foot(c, 2) + '</div>';
    }
    if (x.t === 'prod') {
      var p = x.p;
      return '<div class="pg pg-prod"><div class="pp-hd"><span>' + FAM[p.fam] + '</span><span>' + p.code + '</span></div><div class="pp-im"><img src="' + src(p) + '" alt="' + esc(p.name) + '"></div>' +
        '<p class="pg-k">' + p.code + '</p><h4 class="pp-t">' + esc(p.name) + '</h4><dl class="pp-sp">' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="pp-q">Ask for the full specification sheet and a quotation: sayyednurinr@gmail.com</p>' + foot(c, i + 1) + '</div>';
    }
    return '<div class="pg pg-back tone-ink"><img src="assets/img/laboze-mark.png" alt="" class="pb-m"><p class="pg-k">Laboze</p><h4 class="pb-t">Precision, delivered.</h4><dl class="pb-c"><div><dt>Phone</dt><dd>+91 83568 99033</dd></div><div><dt>Email</dt><dd>sayyednurinr@gmail.com</dd></div><div><dt>Office</dt><dd>Quatro House, Lyon Way, Camberley, Surrey GU16 7ER, United Kingdom</dd></div></dl><p class="pb-f">' + esc(c.name) + ' · ' + n + ' pages</p></div>';
  }

  var fb = $('fb'), book = $('fbB'), html = [], cur = null, s = 0, busy = false, single = matchMedia('(max-width:760px)');
  function setSlot(el, i){ el.innerHTML = html[i] || ''; el.classList.toggle('empty', !html[i]); }
  function maxS(){ return single.matches ? html.length - 1 : Math.floor(html.length / 2); }
  function paint(){
    book.classList.toggle('one', single.matches);
    if (single.matches) { setSlot($('fbL'), -1); setSlot($('fbR'), s); $('fbN').textContent = 'Page ' + pad(s + 1) + ' of ' + pad(html.length); }
    else { setSlot($('fbL'), 2 * s - 1); setSlot($('fbR'), 2 * s); var a = Math.max(1, 2 * s), b = Math.min(html.length, 2 * s + 1); $('fbN').textContent = (a === b ? 'Page ' + pad(a) : 'Pages ' + pad(a) + '–' + pad(b)) + ' of ' + pad(html.length); }
    book.classList.toggle('closed', !single.matches && s === 0);
    book.classList.toggle('end', !single.matches && 2 * s >= html.length);
    $('fbS').max = maxS(); $('fbS').value = s;
    $('fbP').disabled = s <= 0; $('fbNx').disabled = s >= maxS();
  }
  function leaf(front, back, side){
    var l = document.createElement('div');
    l.className = 'leaf ' + side;
    l.innerHTML = '<div class="lf f">' + (front || '') + '</div><div class="lf b">' + (back || '') + '</div><i class="lf-sh"></i>';
    book.appendChild(l); return l;
  }
  function anim(el, kf, done){
    if (reduce || !el.animate) { done(); el.remove(); busy = false; return; }
    var a = el.animate(kf, { duration: single.matches ? 520 : 820, easing: 'cubic-bezier(.45,.05,.2,1)' });
    el.querySelector('.lf-sh').animate([{ opacity: 0 }, { opacity: .55 }, { opacity: 0 }], { duration: single.matches ? 520 : 820 });
    a.finished.then(function(){ done(); el.remove(); busy = false; }, function(){ busy = false; });
  }
  function flip(d){
    if (busy || !cur) return;
    var t = s + d; if (t < 0 || t > maxS()) return;
    busy = true;
    if (single.matches) {
      if (d > 0) { var lf = leaf(html[s], '', 'one-r'); setSlot($('fbR'), t); s = t; paint(); anim(lf, [{ transform: 'rotateY(0)', opacity: 1 }, { transform: 'rotateY(-110deg)', opacity: 0 }], function(){}); }
      else { var lb = leaf(html[t], '', 'one-r'); s = t; anim(lb, [{ transform: 'rotateY(-110deg)', opacity: 0 }, { transform: 'rotateY(0)', opacity: 1 }], function(){ paint(); }); }
      return;
    }
    if (d > 0) {
      var f = leaf(html[2 * s], html[2 * s + 1], 'r');
      setSlot($('fbR'), 2 * t); book.classList.remove('closed');
      anim(f, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-180deg)' }], function(){ s = t; paint(); });
    } else {
      var g = leaf(html[2 * s - 1], html[2 * s - 2], 'l');
      setSlot($('fbL'), 2 * t - 1); book.classList.remove('end');
      anim(g, [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(180deg)' }], function(){ s = t; paint(); });
    }
  }
  function openBook(c){
    cur = c; html = pagesOf(c); s = 0;
    $('fbT').textContent = c.name;
    var o = $('fbO'); o.hidden = !!c.custom; if (!c.custom) o.href = 'singlecatalog.html?c=' + c.id;
    paint(); fb.showModal();
  }
  single.addEventListener('change', function(){ if (!fb.open) return; s = single.matches ? Math.max(0, 2 * s - 1) : Math.ceil(s / 2); paint(); });
  $('fbP').addEventListener('click', function(){ flip(-1); });
  $('fbNx').addEventListener('click', function(){ flip(1); });
  $('fbX').addEventListener('click', function(){ fb.close(); });
  $('fbPr').addEventListener('click', function(){ if (cur) printCat(cur); });
  $('fbS').addEventListener('input', function(){ if (busy) return; s = +this.value; paint(); });
  $('fbL').addEventListener('click', function(){ flip(-1); });
  $('fbR').addEventListener('click', function(){ flip(single.matches || s < maxS() ? 1 : -1); });
  fb.addEventListener('keydown', function(e){ if (e.target.type === 'range') return; if (e.key === 'ArrowRight') { e.preventDefault(); flip(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1); } });
  fb.addEventListener('click', function(e){ if (e.target === fb) fb.close(); });
  var sx = null;
  $('fbSt').addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, { passive: true });
  $('fbSt').addEventListener('touchend', function(e){ if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 45) flip(dx < 0 ? 1 : -1); }, { passive: true });

  function printCat(c){
    var pr = $('pr'), t = document.title;
    pr.innerHTML = pagesOf(c).join('');
    document.title = 'Laboze ' + c.name + (c.custom && c.org ? ' for ' + c.org : '');
    var imgs = Array.prototype.slice.call(pr.querySelectorAll('img'));
    Promise.all(imgs.map(function(im){ return im.complete ? 0 : new Promise(function(r){ im.onload = im.onerror = r; }); })).then(function(){
      window.print();
      setTimeout(function(){ document.title = t; }, 500);
    });
  }
  addEventListener('afterprint', function(){ $('pr').innerHTML = ''; });
  window.LZB = { P: P, FAM: FAM, CATS: CATS, esc: esc, pad: pad, src: src, by: by, AR: AR, page: page, pagesOf: pagesOf, openBook: openBook, printCat: printCat };
})();
