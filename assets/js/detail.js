(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var P = JSON.parse($('pd').textContent);
  var FAM = { sh: 'Shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var FAM1 = { sh: 'Laboratory shaker', st: 'Magnetic stirrer', us: 'Ultrasonic cleaner' };
  var FN = { heat: 'Heating', temp: 'Temperature control', dig: 'Digital control' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var INFO = {
    sh: {
      sub: 'Consistent, controllable motion for mixing, culturing and extraction.',
      ov: 'Steady motion, <em>every run.</em>',
      ovp: 'Laboratory shakers keep samples moving at a controlled speed so that mixing, aeration and extraction stay consistent from one run to the next. The specifications show the motion, range and controls of this model.',
      apps: [['Cell and microbial culture', 'Gentle, continuous agitation for flasks and tubes during incubation.'], ['Sample mixing', 'Even mixing of solutions, reagents and suspensions.'], ['Extraction and dissolution', 'Repeatable shaking for extraction and dissolving solids.'], ['Staining and washing', 'Uniform motion for gels, membranes and washing steps.']]
    },
    st: {
      sub: 'Reliable magnetic stirring for solution preparation and everyday bench work.',
      ov: 'Smooth stirring, <em>no splashing.</em>',
      ovp: 'Magnetic stirrers mix liquids with a stir bar driven from below, keeping the vessel sealed from moving parts and the bench clean. The specifications show the capacity, speed and plate details of this model.',
      apps: [['Solution preparation', 'Dissolving and mixing reagents, buffers and standards.'], ['Media preparation', 'Preparing culture media and stock solutions in larger volumes.'], ['Heating and dissolving', 'Combined heating and stirring on hotplate models.'], ['Titration support', 'Steady stirring while adding reagents during titration.']]
    },
    us: {
      sub: 'Ultrasonic cleaning for glassware, instruments, parts and sample preparation.',
      ov: 'Deep clean, <em>without scrubbing.</em>',
      ovp: 'Ultrasonic cleaners use high-frequency sound waves in liquid to remove contamination from surfaces that brushes cannot reach. The specifications show the tank, power and controls of this model.',
      apps: [['Glassware and instruments', 'Cleaning pipettes, glassware and small instruments.'], ['Degassing liquids', 'Removing dissolved gases from solvents and mobile phases.'], ['Sample dissolution', 'Speeding up dissolving and dispersing samples.'], ['Parts cleaning', 'Removing residue from components and tools.']]
    }
  };
  var FAQ = [
    ['How do I get a price for this model?', 'Add it to your enquiry list with the quantity you need and send the list from the enquiry page. The team replies with a clear, itemised quotation.'],
    ['Can I request several products in one quotation?', 'Yes. Add every instrument you need to the enquiry list and send them together as one request.'],
    ['Which accessories or vessels are compatible?', 'Compatibility depends on the model and your application. Ask a specialist and the team will confirm the right accessories before you order.'],
    ['Is documentation available?', 'Specifications are listed on this page and you can print a spec sheet. For model-specific documentation, request it together with your quotation.']
  ];
  var ICON = [
    '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 14h9"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    '<path d="M4 20h16M6 20V10l6-6 6 6v10"/><path d="M10 20v-5h4v5"/>',
    '<path d="M4 7h16M4 12h10M4 17h6"/><circle cx="18" cy="16" r="3"/>'
  ];

  var code = (new URLSearchParams(location.search).get('p') || '').toUpperCase();
  var p = P.find(function(x){ return x.code === code; }) || P.find(function(x){ return x.code === 'BZHS-601'; }) || P[0];
  var idx = P.indexOf(p), fam = P.filter(function(x){ return x.fam === p.fam; });
  var info = INFO[p.fam];

  document.title = p.name + ' ' + p.code + ' — Laboze';
  if ($('dpCF')) { $('dpCF').textContent = FAM[p.fam]; $('dpCF').href = 'allproduct.html?f=' + p.fam; }
  if ($('dpCN')) { $('dpCN').textContent = p.name; }
  var k = fam.indexOf(p), pv = fam[(k - 1 + fam.length) % fam.length], nx = fam[(k + 1) % fam.length];
  $('dpPrev').href = 'description.html?p=' + pv.code; $('dpPrev').querySelector('span').textContent = pv.code;
  $('dpNext').href = 'description.html?p=' + nx.code; $('dpNext').querySelector('span').textContent = nx.code;
  $('dpNo').textContent = String(idx + 1).padStart(2, '0');
  $('dpFam2').textContent = FAM[p.fam]; $('dpCode2').textContent = p.code;
  $('dpImg').src = IMG(p); $('dpImg').alt = p.name;
  $('dpCode').textContent = p.code; $('dpFamT').textContent = FAM1[p.fam];
  $('dpN').textContent = p.name;
  $('dpSub').textContent = info.sub;
  $('dpFn').innerHTML = p.fn.map(function(f){ return '<span>' + FN[f] + '</span>'; }).join('');
  $('dpK').innerHTML = p.spec.map(function(s, i){ return '<div style="--i:' + i + '"><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('');
  var pos = [['8%', '16%', 'r'], ['70%', '40%', 'l'], ['8%', '72%', 'r']];
  $('dpCo').innerHTML = p.spec.map(function(s, i){ return '<div class="co co' + (i + 1) + '" style="--x:' + pos[i][0] + ';--y:' + pos[i][1] + '"><span class="mono">' + esc(s[0]) + '</span><b>' + esc(s[1]) + '</b></div>'; }).join('');
  $('dpMiniI').src = IMG(p); $('dpMiniN').textContent = p.name;

  $('ovT').innerHTML = info.ov;
  $('ovP').textContent = info.ovp;
  $('shC').textContent = p.code;
  var rows = [['Model', p.code], ['Instrument', p.name], ['Family', FAM1[p.fam]]].concat(p.spec);
  if (p.fn.length) rows.push(['Function', p.fn.map(function(f){ return FN[f]; }).join(', ')]);
  $('shB').innerHTML = rows.map(function(r, i){ return '<tr><th scope="row"><span class="mono">' + String(i + 1).padStart(2, '0') + '</span>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('');
  $('shD').textContent = 'Printed ' + new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  $('dpApps').innerHTML = info.apps.map(function(a, i){ return '<article class="app"><span class="mono">0' + (i + 1) + '</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">' + ICON[i] + '</svg><h3>' + esc(a[0]) + '</h3><p>' + esc(a[1]) + '</p></article>'; }).join('');
  $('faq').innerHTML = FAQ.map(function(q, i){ return '<details name="faq"' + (i === 0 ? ' open' : '') + '><summary><span class="mono">Q' + (i + 1) + '</span>' + esc(q[0]) + '<i aria-hidden="true"></i></summary><div class="faq-a"><p>' + esc(q[1]) + '</p></div></details>'; }).join('');

  function card(x){
    return '<article class="card" data-code="' + x.code + '"><div class="card-top"><b>' + x.code + '</b><span>' + FAM[x.fam] + '</span></div><div class="card-img"><img src="' + IMG(x) + '" alt="' + esc(x.name) + '" loading="lazy" width="400" height="300"></div><h3>' + esc(x.name) + '</h3><dl>' + x.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + encodeURIComponent(x.code) + '">Details</a><button type="button" data-add="' + x.code + '">+ Enquiry</button></div></article>';
  }
  $('relG').innerHTML = fam.filter(function(x){ return x !== p; }).map(card).join('');
  $('relAll').href = 'allproduct.html?f=' + p.fam;

  var RK = 'lz3-recent', rec = L.read(RK, []);
  if (!Array.isArray(rec)) rec = [];
  rec = rec.filter(function(c){ return c !== p.code && P.some(function(x){ return x.code === c; }); });
  if (rec.length) {
    $('recent').hidden = false;
    $('rcL').innerHTML = rec.slice(0, 6).map(function(c){ var x = P.find(function(y){ return y.code === c; }); return '<a class="rc" href="description.html?p=' + x.code + '"><img src="' + IMG(x) + '" alt="" loading="lazy"><span><b class="mono">' + x.code + '</b>' + esc(x.name) + '</span></a>'; }).join('');
  }
  L.write(RK, [p.code].concat(rec).slice(0, 8));
  $('rcX').addEventListener('click', function(){ L.write(RK, [p.code]); $('recent').hidden = true; });

  var q = $('dpQ');
  function qv(){ var v = Math.max(1, Math.min(99, parseInt(q.value, 10) || 1)); q.value = v; return v; }
  $('dpBuy').addEventListener('click', function(e){ var b = e.target.closest('[data-q]'); if (b) { q.value = qv() + (+b.dataset.q); qv(); } });
  q.addEventListener('change', qv);
  function sync(){
    var e = L.enq(), n = +e[p.code] || 0;
    var lbl = n ? 'In list · ' + n + ' — add more' : 'Add to enquiry';
    $('dpAdd').firstChild.textContent = lbl + ' ';
    $('dpAdd').classList.toggle('in', !!n);
    $('dpMiniA').textContent = n ? 'In list · ' + n : 'Add to enquiry';
    document.querySelectorAll('[data-add]').forEach(function(b){ var on = L.has(b.dataset.add); b.classList.toggle('in', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In list ✓' : '+ Enquiry'; });
  }
  function addMain(){ var n = qv(); L.add(p.code, n); L.toast(n + ' × ' + p.name + ' added to your enquiry list'); sync(); }
  $('dpAdd').addEventListener('click', addMain);
  $('dpMiniA').addEventListener('click', addMain);
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return; var c = b.dataset.add, x = P.find(function(y){ return y.code === c; });
    if (L.has(c)) { L.remove(c); L.toast(x.name + ' removed from your list'); } else { L.add(c, 1); L.toast(x.name + ' added to your enquiry list'); }
    sync();
  });
  document.addEventListener('lz3:enq', sync);
  sync();

  var cb = $('dpCmp');
  function cs(){ var on = !!(L.cmp && L.cmp.has(p.code)); cb.setAttribute('aria-pressed', on); cb.querySelector('span').textContent = on ? 'In compare' : 'Add to compare'; }
  cb.addEventListener('click', function(){ if (L.cmp) L.cmp.toggle(p.code); cs(); });
  document.addEventListener('lz3:cmp', cs);
  $('dpPrint').addEventListener('click', function(){ window.print(); });
  $('dpCopy').addEventListener('click', function(){
    var u = location.href.split('#')[0];
    var done = function(){ L.toast('Link copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(done, function(){ L.toast(u); });
    else L.toast(u);
  });

  (function zoom(){
    var st = $('dpStage'), lens = $('dpL'), img = $('dpImg'), fig = $('dpFig'); if (!fine) return;
    var Z = 2.5, on = false;
    st.addEventListener('pointermove', function(e){
      var sr = st.getBoundingClientRect(), ir = img.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      var nw = img.naturalWidth || 600, nh = img.naturalHeight || 600, sc = Math.min(ir.width / nw, ir.height / nh), dw = nw * sc, dh = nh * sc, ox = ir.left + (ir.width - dw) / 2, oy = ir.top + (ir.height - dh) / 2;
      var inside = x > ox && x < ox + dw && y > oy && y < oy + dh;
      if (inside !== on) { on = inside; lens.classList.toggle('on', on); fig.classList.toggle('lens', on); }
      if (!reduce) { var rx = (x - sr.left) / sr.width - 0.5, ry = (y - sr.top) / sr.height - 0.5; $('dpImgW').style.transform = 'perspective(900px) rotateY(' + (rx * 6).toFixed(2) + 'deg) rotateX(' + (-ry * 6).toFixed(2) + 'deg)'; }
      if (!on) return;
      lens.style.left = (x - sr.left) + 'px'; lens.style.top = (y - sr.top) + 'px';
      lens.style.backgroundImage = 'url("' + img.currentSrc + '")';
      lens.style.backgroundSize = (dw * Z) + 'px ' + (dh * Z) + 'px';
      lens.style.backgroundPosition = (90 - (x - ox) * Z) + 'px ' + (90 - (y - oy) * Z) + 'px';
    });
    st.addEventListener('pointerleave', function(){ on = false; lens.classList.remove('on'); fig.classList.remove('lens'); $('dpImgW').style.transform = ''; });
  })();

  (function tabs(){
    var nav = $('dpTabs'), links = [].slice.call(nav.querySelectorAll('.dp-tabs-in > a')), bar = $('dpTB');
    var secs = links.map(function(a){ return document.querySelector(a.getAttribute('href')); });
    function mark(a){ links.forEach(function(x){ x.classList.toggle('on', x === a); if (x === a) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }); bar.style.setProperty('--x', a.offsetLeft + 'px'); bar.style.setProperty('--w', a.offsetWidth + 'px'); }
    function spy(){ var y = innerHeight * 0.35, cur = links[0]; secs.forEach(function(s, i){ if (s.getBoundingClientRect().top < y) cur = links[i]; }); mark(cur); }
    addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy); spy();
    var buy = $('dpBuy');
    new IntersectionObserver(function(es){ nav.classList.toggle('mini', !es[0].isIntersecting && es[0].boundingClientRect.top < 0); }, { threshold: 0 }).observe(buy);
  })();
})();
