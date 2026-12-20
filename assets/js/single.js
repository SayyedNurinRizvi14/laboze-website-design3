(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce), B = window.LZB;
  var FAM = B.FAM, CATS = B.CATS, esc = B.esc, pad = B.pad, src = B.src, AR = B.AR;
  var id = new URLSearchParams(location.search).get('c');
  var c = CATS.filter(function(x){ return x.id === id; })[0] || CATS[3];
  var n = c.ps.length + 3;

  document.title = c.name + ' — Laboze catalog';
  if ($('scCr')) { $('scCr').textContent = c.name; }
  $('scNo').textContent = 'Catalog No. ' + c.no;
  $('hTitle').innerHTML = '<span><b>' + esc(c.t[0]) + '</b></span><span><b>' + esc(c.t[1]) + '.</b></span>';
  $('scD').textContent = c.desc;
  $('scSt').innerHTML = [['Models', pad(c.ps.length)], ['Pages', pad(n)], ['Edition', '2026'], ['Families', pad(Object.keys(FAM).filter(function(f){ return c.ps.some(function(p){ return p.fam === f; }); }).length)]].map(function(s){ return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('');
  $('scCvIn').innerHTML = B.page(c, { t: 'cover' }, 0, n);
  $('scTabs').innerHTML = CATS.map(function(x){
    return '<a href="singlecatalog.html?c=' + x.id + '" class="sc1-tab tone-' + x.tone + '"' + (x === c ? ' aria-current="page"' : '') + '><i>' + x.no + '</i><b>' + esc(x.name) + '</b><small class="mono">' + pad(x.ps.length) + ' models</small></a>';
  }).join('');

  function inAll(){ var cur = L.enq(); return c.ps.every(function(p){ return cur[p.code]; }); }
  function paintAll(){
    $('scAll').textContent = inAll() ? 'All ' + c.ps.length + ' models are in your enquiry list' : 'Add all ' + c.ps.length + ' models to enquiry list';
    $('scChs').querySelectorAll('[data-add]').forEach(function(b){ var on = L.has(b.dataset.add); b.classList.toggle('on', on); b.firstChild.textContent = on ? 'In enquiry list ' : 'Add to enquiry list '; });
  }
  $('scAll').addEventListener('click', function(){
    var k = 0; c.ps.forEach(function(p){ if (!L.has(p.code)) { L.add(p.code, 1); k++; } });
    L.toast(k ? k + ' model' + (k === 1 ? '' : 's') + ' added to your enquiry list' : 'All of these are already in your enquiry list');
    paintAll();
  });
  $('scOpen').addEventListener('click', function(){ B.openBook(c); });
  $('scPrint').addEventListener('click', function(){ B.printCat(c); });

  var cv = $('scCv');
  if (!reduce) {
    cv.addEventListener('pointermove', function(e){
      var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      cv.style.setProperty('--ry', ((x - .5) * 18).toFixed(2) + 'deg');
      cv.style.setProperty('--rx', ((.5 - y) * 14).toFixed(2) + 'deg');
      cv.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      cv.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      cv.classList.add('on');
    });
    cv.addEventListener('pointerleave', function(){ ['--ry', '--rx', '--gx', '--gy'].forEach(function(k){ cv.style.removeProperty(k); }); cv.classList.remove('on'); });
  }
  cv.addEventListener('click', function(){ B.openBook(c); });

  var M = [
    { k: 'speed', t: 'Speed range', u: 'rpm', g: function(p){ return p.speed; } },
    { k: 'vol', t: 'Capacity', u: 'L', g: function(p){ return p.vol != null ? [0, p.vol] : null; } },
    { k: 'temp', t: 'Temperature range', u: '°C', g: function(p){ return p.temp; } }
  ];
  var fmt = function(v){ return String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var charts = M.map(function(m){
    var rows = c.ps.filter(function(p){ return m.g(p); });
    if (!rows.length) return '';
    var max = Math.max.apply(null, rows.map(function(p){ return m.g(p)[1]; }));
    var step = Math.pow(10, Math.floor(Math.log10(max))), top = Math.ceil(max / step) * step;
    m.top = top;
    var ticks = [0, .25, .5, .75, 1].map(function(f){ return '<span style="--x:' + f * 100 + '%">' + fmt(+(top * f).toFixed(2)) + '</span>'; }).join('');
    rows.sort(function(a, b){ return m.g(b)[1] - m.g(a)[1]; });
    return '<figure class="cht"><figcaption><b>' + m.t + '</b><span class="mono">' + m.u + ' · ' + rows.length + ' of ' + c.ps.length + ' models</span></figcaption><div class="cht-ax mono" aria-hidden="true">' + ticks + '</div><ul>' +
      rows.map(function(p){
        var r = m.g(p), a = r[0] / top * 100, w = Math.max((r[1] - r[0]) / top * 100, .8);
        var lab = m.k === 'vol' ? fmt(r[1]) + ' ' + m.u : fmt(r[0]) + '–' + fmt(r[1]) + ' ' + m.u;
        return '<li><a href="#m-' + p.code + '" class="cht-r"><span class="cht-n"><b>' + esc(p.name) + '</b><small class="mono">' + p.code + '</small></span><span class="cht-t"><i style="--a:' + a.toFixed(2) + '%;--w:' + w.toFixed(2) + '%"></i><em' + (a + w > 68 ? ' class="in"' : '') + ' style="--e:' + (a + w).toFixed(2) + '%">' + lab + '</em></span></a></li>';
      }).join('') + '</ul></figure>';
  }).join('');
  $('scCh').innerHTML = charts || '<p class="sc1-none">No comparable figures are listed for this catalog.</p>';

  $('scToc').innerHTML = c.ps.map(function(p, k){ return '<li><a href="#m-' + p.code + '"><span class="mono">' + pad(k + 3) + '</span><b>' + esc(p.name) + '</b></a></li>'; }).join('');
  $('scChs').innerHTML = c.ps.map(function(p, k){
    var rg = M.map(function(m){
      var r = m.g(p); if (!r || !m.top) return '';
      var a = r[0] / m.top * 100, w = Math.max((r[1] - r[0]) / m.top * 100, .8);
      return '<div class="scm-rg"><span>' + m.t + '</span><span class="scm-tr"><i style="--a:' + a.toFixed(2) + '%;--w:' + w.toFixed(2) + '%"></i></span><b>' + (m.k === 'vol' ? fmt(r[1]) : fmt(r[0]) + '–' + fmt(r[1])) + ' ' + m.u + '</b></div>';
    }).join('');
    return '<article class="scm" id="m-' + p.code + '" data-i="' + k + '">' +
      '<div class="scm-pl"><span class="scm-no" aria-hidden="true">' + pad(k + 3) + '</span><img src="' + src(p) + '" alt="' + esc(p.name) + '" loading="lazy"><button type="button" class="cmp-t" data-cmp="' + p.code + '" aria-pressed="false" aria-label="Compare ' + esc(p.name) + '"><i></i>Compare</button></div>' +
      '<div class="scm-tx"><p class="mono scm-k"><span>p.' + pad(k + 3) + '</span><span>' + p.code + '</span><span>' + FAM[p.fam] + '</span></p><h3>' + esc(p.name) + '</h3>' +
      '<dl class="scm-sp">' + p.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (rg ? '<div class="scm-rgs"><p class="mono">Where it sits in this catalog</p>' + rg + '</div>' : '') +
      '<div class="scm-a"><button type="button" class="btn sm" data-add="' + p.code + '">Add to enquiry list ' + AR + '</button><a class="sc1-lk" href="description.html?p=' + p.code + '">Full details</a></div></div></article>';
  }).join('');
  $('scChs').addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return;
    var p = B.by(b.dataset.add);
    if (L.has(p.code)) { L.remove(p.code); L.toast(p.name + ' removed from your enquiry list'); } else { L.add(p.code, 1); L.toast(p.name + ' added to your enquiry list'); }
    paintAll();
  });

  var links = $('scToc').querySelectorAll('a'), chs = $('scChs').querySelectorAll('.scm'), act = -1;
  function setAct(i){
    if (i === act) return; act = i;
    links.forEach(function(a, k){ if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    $('scPn').textContent = 'Page ' + pad(i + 3) + ' of ' + pad(n);
  }
  function onScroll(){
    var mid = innerHeight * .4, i = 0;
    chs.forEach(function(ch, k){ if (ch.getBoundingClientRect().top < mid) i = k; });
    setAct(i);
    var r = $('scChs').getBoundingClientRect(), f = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    $('scProg').style.transform = 'scaleY(' + f.toFixed(3) + ')';
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  $('scMore').innerHTML = CATS.filter(function(x){ return x !== c; }).map(function(x){
    return '<a class="sc1-mc" href="singlecatalog.html?c=' + x.id + '"><span class="sc1-mcv">' + B.page(x, { t: 'cover' }, 0, x.ps.length + 3) + '</span><span class="sc1-mt"><small class="mono">Catalog No. ' + x.no + ' · ' + pad(x.ps.length) + ' models</small><b>' + esc(x.name) + '</b></span><span class="sc1-ma">' + AR + '</span></a>';
  }).join('');

  addEventListener('lz3:enq', paintAll);
  addEventListener('storage', function(e){ if (e.key === 'lz3-enq') paintAll(); });
  paintAll(); onScroll();
})();
