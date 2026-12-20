(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var KE = 'lz3-enq', KD = 'lz3-draft', KN = 'lz3-notes';
  var f = $('ck'), step = 0, maxStep = 0, saveT;
  var notes = L.read(KN, {}); if (!notes || typeof notes !== 'object' || Array.isArray(notes)) notes = {};

  function items(){ var e = L.enq(); return Object.keys(e).filter(function(c){ return by[c] && +e[c] > 0; }).map(function(c){ return { p: by[c], q: Math.min(99, Math.max(1, +e[c])) }; }); }
  function ref(){ var r = L.read('lz3-ref', ''); if (!r) { r = 'LZ-' + Date.now().toString(36).toUpperCase().slice(-6); L.write('lz3-ref', r); } return r; }

  $('ckPick').insertAdjacentHTML('beforeend', P.map(function(p){ return '<option value="' + p.code + '"><img src="' + IMG(p) + '" alt="">' + esc(p.name) + ' <small>' + p.code + '</small></option>'; }).join(''));
  $('ckPick').addEventListener('change', function(){ var c = this.value; if (!c) return; L.add(c, 1); L.toast(by[c].name + ' added'); this.value = ''; renderItems(); preview(); });

  function renderItems(){
    var it = items();
    $('ckItems').innerHTML = it.length ? it.map(function(x, i){
      var n = notes[x.p.code];
      return '<li data-c="' + x.p.code + '"><span class="mono">' + String(i + 1).padStart(2, '0') + '</span><img src="' + IMG(x.p) + '" alt=""><span class="ci-t"><b class="mono">' + x.p.code + '</b>' + esc(x.p.name) + (n ? '<small>Note: ' + esc(n) + '</small>' : '') + '</span><div class="qty"><button type="button" data-q="-1" aria-label="Decrease">−</button><input type="number" min="1" max="99" value="' + x.q + '" aria-label="Quantity of ' + esc(x.p.name) + '"><button type="button" data-q="1" aria-label="Increase">+</button></div><button type="button" class="ci-x" data-rm aria-label="Remove ' + esc(x.p.name) + '">✕</button></li>';
    }).join('') : '<li class="ci-e">Your list is empty. Add an instrument below or from <a href="allproduct.html">all products</a>.</li>';
  }
  $('ckItems').addEventListener('click', function(e){
    var li = e.target.closest('li[data-c]'); if (!li) return; var c = li.dataset.c, en = L.enq();
    var b = e.target.closest('[data-q]');
    if (b) { en[c] = Math.min(99, Math.max(1, (+en[c] || 1) + (+b.dataset.q))); L.write(KE, en); L.paint(); renderItems(); preview(); return; }
    if (e.target.closest('[data-rm]')) { L.remove(c); renderItems(); preview(); L.toast(by[c].name + ' removed'); }
  });
  $('ckItems').addEventListener('change', function(e){ var i = e.target.closest('input'); if (!i) return; var c = i.closest('li').dataset.c, en = L.enq(); en[c] = Math.min(99, Math.max(1, parseInt(i.value, 10) || 1)); L.write(KE, en); L.paint(); renderItems(); preview(); });

  function data(){
    var d = {}; ['name', 'org', 'email', 'phone', 'city', 'notes', 'cc'].forEach(function(k){ d[k] = (f.elements[k].value || '').trim(); });
    var lab = f.querySelector('input[name=lab]:checked'), when = f.querySelector('input[name=when]:checked');
    d.lab = lab ? lab.value : ''; d.when = when ? when.value : '';
    d.extra = [].slice.call(f.querySelectorAll('input[name=extra]:checked')).map(function(x){ return x.value; });
    return d;
  }
  function restore(){
    var d = L.read(KD, null); if (!d || typeof d !== 'object') return false;
    ['name', 'org', 'email', 'phone', 'city', 'notes', 'cc'].forEach(function(k){ if (typeof d[k] === 'string') f.elements[k].value = d[k].slice(0, 1500); });
    if (d.lab) { var r = f.querySelector('input[name=lab][value="' + CSS.escape(d.lab) + '"]'); if (r) r.checked = true; }
    if (d.when) { var w = f.querySelector('input[name=when][value="' + CSS.escape(d.when) + '"]'); if (w) w.checked = true; }
    (d.extra || []).forEach(function(x){ var c = f.querySelector('input[name=extra][value="' + CSS.escape(x) + '"]'); if (c) c.checked = true; });
    return true;
  }
  function save(){
    clearTimeout(saveT);
    saveT = setTimeout(function(){
      L.write(KD, data());
      var t = new Date(); $('ckSave').innerHTML = '<i></i>Draft saved on this device · ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
    }, 350);
  }
  function preview(){
    var d = data(), it = items();
    $('qdRef').textContent = 'Ref ' + ref();
    $('qdDate').textContent = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    $('qdN').textContent = d.name || 'Your name'; $('qdN').classList.toggle('is-ph', !d.name);
    $('qdO').textContent = d.org || 'Organisation'; $('qdO').classList.toggle('is-ph', !d.org);
    $('qdE').textContent = [d.email, d.phone, d.city].filter(Boolean).join(' · ');
    $('qdI').innerHTML = it.length ? it.map(function(x, i){ return '<tr><td>' + (i + 1) + '</td><td><b>' + esc(x.p.name) + '</b><span class="mono">' + x.p.code + '</span></td><td class="n">' + x.q + '</td></tr>'; }).join('') : '<tr><td></td><td class="is-ph">No instruments yet</td><td></td></tr>';
    $('qdU').textContent = it.reduce(function(a, x){ return a + x.q; }, 0);
    $('qdL').textContent = d.lab || '—'; $('qdW').textContent = d.when || '—'; $('qdX').textContent = d.extra.length ? d.extra.join(', ') : '—';
    $('ckCnt').textContent = d.notes.length + ' of 1500';
  }
  function ccOk(){ var v = f.elements.cc.value.trim(); if (!v) return true; return v.split(',').every(function(x){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x.trim()); }); }

  function quiet(s){
    if (s === 0) return items().length > 0;
    if (s === 1) return ['name', 'org', 'email', 'phone'].every(function(k){ return f.elements[k].checkValidity(); });
    if (s === 2) return !!f.querySelector('input[name=when]:checked') && ccOk();
    return true;
  }
  function check(s){
    var ok = true, first = null;
    if (s === 0) { ok = items().length > 0; $('e0').hidden = ok; }
    if (s === 1) {
      ['name', 'org', 'email', 'phone'].forEach(function(k){ var el = f.elements[k]; if (!el.checkValidity()) { ok = false; el.classList.add('bad'); first = first || el; } else el.classList.remove('bad'); });
    }
    if (s === 2) {
      var w = !!f.querySelector('input[name=when]:checked'); $('e2').hidden = w; if (!w) { ok = false; first = f.querySelector('input[name=when]'); }
      var cc = f.elements.cc; if (!ccOk()) { ok = false; cc.classList.add('bad'); first = first || cc; } else cc.classList.remove('bad');
    }
    if (s === 3) { var a = f.elements.agree.checked; $('e3').hidden = a; if (!a) { ok = false; first = f.elements.agree; } }
    if (first) first.focus();
    return ok;
  }
  function review(){
    var d = data(), it = items();
    var blk = function(t, s, body){ return '<section><div class="rv-h"><b class="mono">' + t + '</b><button type="button" data-edit="' + s + '">Edit</button></div>' + body + '</section>'; };
    $('rvB').innerHTML =
      blk('01 Instruments', 0, '<ul>' + it.map(function(x){ return '<li><span>' + esc(x.p.name) + ' <small class="mono">' + x.p.code + '</small></span><b>× ' + x.q + '</b></li>'; }).join('') + '</ul>') +
      blk('02 Your lab', 1, '<p>' + esc(d.name) + '<br>' + esc(d.org) + '<br>' + esc(d.email) + (d.phone ? '<br>' + esc(d.phone) : '') + (d.city ? '<br>' + esc(d.city) : '') + (d.lab ? '<br><span class="mono">' + esc(d.lab) + ' lab</span>' : '') + '</p>') +
      blk('03 Requirements', 2, '<p><b>' + esc(d.when) + '</b>' + (d.extra.length ? '<br>' + esc(d.extra.join(', ')) : '') + (d.notes ? '<br><span class="rv-n">' + esc(d.notes) + '</span>' : '') + (d.cc ? '<br><span class="mono">Copy: ' + esc(d.cc) + '</span>' : '') + '</p>');
  }
  function show(s, focus){
    var fn = function(){
      step = s; maxStep = Math.max(maxStep, s);
      f.querySelectorAll('.st').forEach(function(x){ x.hidden = +x.dataset.st !== s; });
      $('stp').querySelectorAll('li').forEach(function(li, i){ li.classList.toggle('on', i === s); li.classList.toggle('done', i < s); var b = li.querySelector('button'); b.disabled = i > maxStep; if (i === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (s === 3) review();
    };
    if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
    if (focus) { var top = $('stp').getBoundingClientRect().top + scrollY - 96; if (scrollY > top) scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function(){ var lg = f.querySelector('.st:not([hidden]) legend'); if (lg) { lg.tabIndex = -1; lg.focus({ preventScroll: true }); } }, 60); }
  }
  f.addEventListener('click', function(e){
    var g = e.target.closest('[data-go]');
    if (g) { var d = +g.dataset.go; if (d > 0 && !check(step)) return; show(Math.max(0, Math.min(3, step + d)), true); return; }
    var ed = e.target.closest('[data-edit]'); if (ed) show(+ed.dataset.edit, true);
  });
  $('stp').addEventListener('click', function(e){
    var b = e.target.closest('[data-s]'); if (!b || b.disabled) return; var s = +b.dataset.s;
    if (s > step) { for (var i = step; i < s; i++) if (!check(i)) { show(i, true); return; } }
    show(s, true);
  });
  f.addEventListener('input', function(e){ if (e.target.classList.contains('bad') && e.target.checkValidity() && (e.target.name !== 'cc' || ccOk())) e.target.classList.remove('bad'); save(); preview(); });
  f.addEventListener('change', function(){ save(); preview(); if (f.querySelector('input[name=when]:checked')) $('e2').hidden = true; if (f.elements.agree.checked) $('e3').hidden = true; });
  f.addEventListener('submit', function(e){
    e.preventDefault();
    for (var i = 0; i < 4; i++) if (!check(i)) { show(i, true); setTimeout(function(){ check(i); }, 80); return; }
    var d = data(), r = { ref: ref(), date: new Date().toISOString(), src: 'quote' };
    Object.keys(d).forEach(function(k){ r[k] = Array.isArray(d[k]) ? d[k].join(', ') : d[k]; });
    r.items = items().map(function(x){ return { code: x.p.code, name: x.p.name, q: x.q, note: notes[x.p.code] || '' }; });
    var list = L.read('lz3-requests', []); if (!Array.isArray(list)) list = []; list.unshift(r); L.write('lz3-requests', list.slice(0, 30));
    L.write(KE, {}); L.write(KN, {}); L.write(KD, null); try { localStorage.removeItem('lz3-ref'); localStorage.removeItem(KD); } catch (x) {}
    L.paint();
    $('ckSend').disabled = true; $('ckSend').firstChild.textContent = 'Sending… ';
    setTimeout(function(){ location.href = 'thankyou.html?ref=' + encodeURIComponent(r.ref); }, 450);
  });

  var had = restore();
  if (!had) { var u = L.read('lz3-user', null); if (u && typeof u === 'object') { ['name', 'org', 'email', 'phone', 'city'].forEach(function(k){ if (typeof u[k] === 'string' && !f.elements[k].value) f.elements[k].value = u[k].slice(0, 120); }); if (u.lab) { var lr = f.querySelector('input[name=lab][value="' + CSS.escape(u.lab) + '"]'); if (lr) lr.checked = true; } if (u.name) $('ckSave').innerHTML = '<i></i>Filled in from your profile'; } }
  renderItems(); preview();
  if (had) $('ckSave').innerHTML = '<i></i>Draft restored from this device';
  var reach = 0; while (reach < 3 && quiet(reach)) reach++;
  maxStep = reach;
  show(had ? reach : 0, false);
})();
