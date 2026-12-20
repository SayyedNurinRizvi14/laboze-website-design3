(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce), A = window.LZA || [];
  var P = JSON.parse($('pd').textContent);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function(n){ return String(n).padStart(2, '0'); };
  var AR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var slug = new URLSearchParams(location.search).get('a');
  var i = Math.max(0, A.map(function(x){ return x.s; }).indexOf(slug)), a = A[i];
  var FAMK = { shaker: 'sh', stirrer: 'st', ultrasonic: 'us' }, FAMN = { sh: 'Shakers', st: 'Stirrers', us: 'Ultrasonic cleaners' };

  document.title = a.t + ' — Laboze lab notes';
  if ($('bdCr')) { $('bdCr').textContent = a.c; }
  $('bdK').innerHTML = '<a href="blog.html?t=' + encodeURIComponent(a.c) + '">' + a.c + '</a><span>' + a.min + ' min read</span><span>' + a.w + ' words</span><span>Note ' + pad(i + 1) + ' of ' + pad(A.length) + '</span>';
  $('bdT').textContent = a.t;
  $('bdX').textContent = a.x;
  $('bdImg').src = a.fig;
  $('bdTake').innerHTML = a.take.map(function(t){ return '<li>' + esc(t) + '</li>'; }).join('');
  var ids = a.body.map(function(b, k){ return 's' + (k + 1); });
  $('bdSecs').innerHTML = a.body.map(function(b, k){ return '<section class="bd-sec" id="' + ids[k] + '" aria-labelledby="' + ids[k] + 'h"><h2 id="' + ids[k] + 'h"><span class="mono">' + pad(k + 1) + '</span>' + esc(b[0]) + '</h2><div class="bd-tx">' + b[1] + '</div></section>'; }).join('');
  $('bdToc').innerHTML = a.body.map(function(b, k){ return '<li><a href="#' + ids[k] + '"><span class="mono">' + pad(k + 1) + '</span>' + esc(b[0]) + '</a></li>'; }).join('') + '<li><a href="#bdChk"><span class="mono">✓</span>Your checklist</a></li>';

  var CK = 'lz3-check-' + a.s, done = L.read(CK, []) || [];
  function paintChk(){
    $('bdChkL').innerHTML = a.check.map(function(c, k){ var on = done.indexOf(k) > -1; return '<li><label class="bd-ci"><input type="checkbox" data-k="' + k + '"' + (on ? ' checked' : '') + '><i aria-hidden="true"></i><span>' + esc(c) + '</span></label></li>'; }).join('');
    var f = done.length / a.check.length;
    $('bdRingC').style.strokeDashoffset = (119.4 * (1 - f)).toFixed(1);
    $('bdRingN').textContent = done.length + ' of ' + a.check.length;
    $('bdRing').setAttribute('aria-label', done.length + ' of ' + a.check.length + ' checked');
    $('bdRing').classList.toggle('full', done.length === a.check.length);
    $('bdChkR').hidden = !done.length;
  }
  $('bdChkL').addEventListener('change', function(e){
    var k = +e.target.dataset.k, p = done.indexOf(k);
    if (e.target.checked && p < 0) done.push(k); else if (!e.target.checked && p > -1) done.splice(p, 1);
    L.write(CK, done); paintChk();
    if (done.length === a.check.length) L.toast('Checklist complete');
    var el = $('bdChkL').querySelector('[data-k="' + k + '"]'); if (el) el.focus();
  });
  $('bdChkR').addEventListener('click', function(){ done = []; L.write(CK, done); paintChk(); });

  var saved = L.read('lz3-saved', []) || [];
  function paintSave(){ var on = saved.indexOf(a.s) > -1; $('bdSave').setAttribute('aria-pressed', on); $('bdSave').querySelector('span').textContent = on ? 'Saved' : 'Save'; }
  $('bdSave').addEventListener('click', function(){
    saved = L.read('lz3-saved', []) || [];
    var p = saved.indexOf(a.s); if (p > -1) saved.splice(p, 1); else saved.push(a.s);
    L.write('lz3-saved', saved); paintSave(); L.toast(p > -1 ? 'Removed from saved notes' : 'Saved for later');
  });
  function copy(t, msg){
    var ok = function(){ L.toast(msg); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, function(){ fb(t); ok(); });
    else { fb(t); ok(); }
  }
  function fb(t){ var x = document.createElement('textarea'); x.value = t; x.style.position = 'fixed'; x.style.opacity = '0'; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); } catch (e) {} x.remove(); }
  $('bdCopy').addEventListener('click', function(){ copy(location.href, 'Link copied'); });

  var SZ = [15, 16.5, 18, 19.5, 21], z = L.read('lz3-read-size', 2); if (!(z >= 0 && z < SZ.length)) z = 2;
  function paintSz(){ $('bdBody').style.setProperty('--fs', SZ[z] + 'px'); document.querySelectorAll('.bd-sz [data-z]').forEach(function(b){ b.disabled = (+b.dataset.z < 0 && z === 0) || (+b.dataset.z > 0 && z === SZ.length - 1); }); }
  document.querySelector('.bd-sz').addEventListener('click', function(e){ var b = e.target.closest('[data-z]'); if (!b) return; z = Math.max(0, Math.min(SZ.length - 1, z + +b.dataset.z)); L.write('lz3-read-size', z); paintSz(); });

  var syn = window.speechSynthesis, talking = false;
  if (!syn || !window.SpeechSynthesisUtterance) $('bdListen').hidden = true;
  function stopTalk(){ talking = false; if (syn) syn.cancel(); $('bdListen').setAttribute('aria-pressed', 'false'); $('bdListen').querySelector('span').textContent = 'Listen'; document.querySelectorAll('.bd-sec.say').forEach(function(s){ s.classList.remove('say'); }); }
  $('bdListen').addEventListener('click', function(){
    if (talking) { stopTalk(); return; }
    talking = true; syn.cancel();
    $('bdListen').setAttribute('aria-pressed', 'true'); $('bdListen').querySelector('span').textContent = 'Stop';
    var parts = [[null, a.t + '. ' + a.x]].concat(a.body.map(function(b, k){ var d = document.createElement('div'); d.innerHTML = b[1]; return [ids[k], b[0] + '. ' + d.textContent]; }));
    parts.forEach(function(p, k){
      var u = new SpeechSynthesisUtterance(p[1]); u.lang = 'en-GB'; u.rate = 1;
      u.onstart = function(){ document.querySelectorAll('.bd-sec.say').forEach(function(s){ s.classList.remove('say'); }); if (p[0]) { var s = $(p[0]); s.classList.add('say'); s.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); } };
      if (k === parts.length - 1) u.onend = stopTalk;
      syn.speak(u);
    });
  });
  addEventListener('pagehide', function(){ if (syn) syn.cancel(); });

  var qt = $('bdQt'), qtext = '';
  function hideQt(){ qt.hidden = true; }
  document.addEventListener('selectionchange', function(){
    var s = getSelection(); if (!s || s.isCollapsed || !s.rangeCount) { hideQt(); return; }
    var r = s.getRangeAt(0), box = $('bdSecs');
    if (!box.contains(r.commonAncestorContainer)) { hideQt(); return; }
    qtext = s.toString().trim().replace(/\s+/g, ' ');
    if (qtext.length < 12) { hideQt(); return; }
    var b = r.getBoundingClientRect();
    qt.hidden = false;
    qt.style.left = Math.max(8, Math.min(innerWidth - qt.offsetWidth - 8, b.left + b.width / 2 - qt.offsetWidth / 2)) + 'px';
    qt.style.top = Math.max(80, b.top - qt.offsetHeight - 10) + 'px';
  });
  addEventListener('scroll', hideQt, { passive: true });
  $('bdQtB').addEventListener('mousedown', function(e){ e.preventDefault(); });
  $('bdQtB').addEventListener('click', function(){ copy('“' + qtext + '” — ' + a.t + ', Laboze lab notes ' + location.href, 'Quote copied'); hideQt(); });

  var fk = FAMK[a.fam], rel = fk ? P.filter(function(p){ return p.fam === fk; }) : ['sh', 'st', 'us'].map(function(f){ return P.filter(function(p){ return p.fam === f; })[0]; });
  if (!fk) { $('rlT').innerHTML = 'Explore <em>the range.</em>'; }
  $('bdRel').innerHTML = rel.map(function(p){
    return '<article class="bd-pc"><a class="bd-pc-im" href="description.html?p=' + p.code + '" tabindex="-1" aria-hidden="true"><img src="assets/img/products/' + p.img + '.webp" alt="" loading="lazy"></a><p class="mono">' + p.code + ' · ' + FAMN[p.fam] + '</p><h3><a href="description.html?p=' + p.code + '">' + esc(p.name) + '</a></h3><dl>' + p.spec.slice(0, 2).map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><button type="button" class="bd-add" data-c="' + p.code + '"></button></article>';
  }).join('');
  function paintAdd(){ $('bdRel').querySelectorAll('.bd-add').forEach(function(b){ var on = L.has(b.dataset.c); b.classList.toggle('on', on); b.textContent = on ? 'In enquiry list ✓' : 'Add to enquiry list'; }); }
  $('bdRel').addEventListener('click', function(e){
    var b = e.target.closest('.bd-add'); if (!b) return;
    var p = P.filter(function(x){ return x.code === b.dataset.c; })[0];
    if (L.has(p.code)) { L.remove(p.code); L.toast(p.name + ' removed from your enquiry list'); } else { L.add(p.code, 1); L.toast(p.name + ' added to your enquiry list'); }
    paintAdd();
  });

  var pv = A[(i - 1 + A.length) % A.length], nx = A[(i + 1) % A.length];
  $('bdPn').innerHTML = [[pv, 'Previous note', 'p'], [nx, 'Next note', 'n']].map(function(x){
    return '<a class="bd-pa ' + x[2] + '" href="blogdetails.html?a=' + x[0].s + '"><span class="bd-pa-im"><img src="' + x[0].fig + '" alt="" loading="lazy"></span><span class="bd-pa-tx"><small class="mono">' + x[1] + ' · ' + x[0].c + '</small><b>' + esc(x[0].t) + '</b></span>' + AR + '</a>';
  }).join('');

  var secs = Array.prototype.slice.call(document.querySelectorAll('.bd-sec')).concat([$('bdChk')]), links = $('bdToc').querySelectorAll('a'), marked = false;
  var read = L.read('lz3-read', []) || [];
  $('bdEnd').textContent = read.indexOf(a.s) > -1 ? 'You have read this note before' : 'End of note';
  function onScroll(){
    var mid = innerHeight * .35, k = -1;
    secs.forEach(function(s, j){ if (s.getBoundingClientRect().top < mid) k = j; });
    links.forEach(function(l, j){ if (j === k) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current'); l.parentNode.classList.toggle('past', j < k); });
    var r = $('bdBody').getBoundingClientRect(), f = Math.min(1, Math.max(0, (innerHeight * .6 - r.top) / r.height));
    var left = Math.ceil((1 - f) * a.w / 200);
    $('bdLeft').textContent = f >= .98 ? 'Finished' : f <= 0 ? a.min + ' min read' : 'About ' + left + ' min left';
    $('bdLeft').style.setProperty('--p', (f * 100).toFixed(1) + '%');
    if (!marked && $('bdEnd').getBoundingClientRect().top < innerHeight) {
      marked = true; read = L.read('lz3-read', []) || [];
      if (read.indexOf(a.s) < 0) { read.push(a.s); L.write('lz3-read', read); }
    }
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll);
  addEventListener('lz3:enq', paintAdd);
  addEventListener('storage', function(e){ if (e.key === 'lz3-enq') paintAdd(); if (e.key === 'lz3-saved') { saved = L.read('lz3-saved', []) || []; paintSave(); } });

  paintChk(); paintSave(); paintSz(); paintAdd(); onScroll();
})();
