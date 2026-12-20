(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce), B = window.LZB;
  var P = B.P, FAM = B.FAM, CATS = B.CATS, esc = B.esc, pad = B.pad, src = B.src, by = B.by, AR = B.AR, page = B.page, openBook = B.openBook, printCat = B.printCat;
  var total = P.length;
  $('csSt').innerHTML = [[CATS.length, 'Catalogs'], [total, 'Models'], [Object.keys(FAM).length, 'Families'], [CATS.reduce(function(s, c){ return s + c.ps.length + 3; }, 0), 'Pages to turn']].map(function(s){ return '<div><dt>' + s[1] + '</dt><dd>' + pad(s[0]) + '</dd></div>'; }).join('');

  var qs = new URLSearchParams(location.search), sel = Math.max(0, CATS.map(function(c){ return c.id; }).indexOf(qs.get('c')));
  $('csShelf').innerHTML = CATS.map(function(c, i){
    var n = c.ps.length + 3;
    return '<button type="button" class="bk tone-' + c.tone + '" data-i="' + i + '" aria-pressed="false" aria-label="' + esc(c.name) + ', ' + c.ps.length + ' models" style="--th:' + (12 + n * 2.2).toFixed(0) + 'px;--d:' + i + '"><span class="bk-3d"><span class="bk-f">' + page(c, { t: 'cover' }, 0, n) + '</span><span class="bk-s"><b>' + esc(c.name) + '</b><i>' + c.no + '</i></span><span class="bk-e"></span><span class="bk-bk"></span></span></button>';
  }).join('');
  function info(){
    var c = CATS[sel];
    $('csShelf').querySelectorAll('.bk').forEach(function(b){ b.setAttribute('aria-pressed', +b.dataset.i === sel); });
    $('csInfo').innerHTML = '<p class="mono cs-no">Catalog No. ' + c.no + ' · ' + (c.ps.length + 3) + ' pages</p><h3>' + esc(c.name) + '</h3><p class="cs-d">' + esc(c.desc) + '</p>' +
      '<ul class="cs-in">' + c.ps.map(function(p, k){ return '<li><img src="' + src(p) + '" alt="" loading="lazy"><span><b>' + esc(p.name) + '</b><small class="mono">' + p.code + ' · p.' + pad(k + 3) + '</small></span></li>'; }).join('') + '</ul>' +
      '<div class="cs-ia"><button class="btn" type="button" data-open="' + sel + '">Turn the pages ' + AR + '</button><a class="btn ghost" href="singlecatalog.html?c=' + c.id + '">Open full page</a><button class="cs-lk" type="button" data-print="' + sel + '">Print this catalog</button></div>';
  }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }
  $('csShelf').addEventListener('click', function(e){
    var b = e.target.closest('.bk'); if (!b) return;
    var i = +b.dataset.i;
    if (i === sel) { openBook(CATS[i]); return; }
    sel = i; go(info);
    try { history.replaceState(null, '', location.pathname + '?c=' + CATS[i].id); } catch (er) {}
  });
  $('csShelf').addEventListener('pointermove', function(e){
    if (e.pointerType !== 'mouse' || reduce) return;
    var b = e.target.closest('.bk'); if (!b) return;
    var r = b.getBoundingClientRect();
    b.style.setProperty('--tx', (((e.clientX - r.left) / r.width - .5) * 16).toFixed(1) + 'deg');
    b.style.setProperty('--ty', (((e.clientY - r.top) / r.height - .5) * -10).toFixed(1) + 'deg');
  });
  $('csShelf').addEventListener('pointerout', function(e){ var b = e.target.closest('.bk'); if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty('--tx'); b.style.removeProperty('--ty'); } });
  $('csInfo').addEventListener('click', function(e){
    var o = e.target.closest('[data-open]'); if (o) openBook(CATS[+o.dataset.open]);
    var pr = e.target.closest('[data-print]'); if (pr) printCat(CATS[+pr.dataset.print]);
  });


  var PK = 'lz3-catpick', st = L.read(PK, null) || { codes: [], org: '', note: '' };
  st.codes = (st.codes || []).filter(by);
  $('csPick').innerHTML = P.map(function(p){
    return '<label class="pk"><input type="checkbox" value="' + p.code + '"><span class="pk-im"><img src="' + src(p) + '" alt="" loading="lazy"></span><span class="pk-tx"><small class="mono">' + p.code + ' · ' + FAM[p.fam] + '</small><b>' + esc(p.name) + '</b></span><i class="pk-ck" aria-hidden="true"></i></label>';
  }).join('');
  $('csPre').innerHTML = [['all', 'Every model'], ['sh', 'Shakers'], ['st', 'Stirrers'], ['us', 'Ultrasonic'], ['none', 'Clear']].map(function(x){ return '<button type="button" class="chip" data-p="' + x[0] + '">' + x[1] + '</button>'; }).join('');
  $('csOrg').value = st.org || ''; $('csNote').value = st.note || '';
  if (!st.org) { var u = L.read('lz3-user', null); if (u && u.org) $('csOrg').value = u.org; }
  function custom(){ return { custom: true, id: 'custom', no: '', name: 'Custom catalog', t: ['Your', 'Catalog'], tone: 'paper', org: $('csOrg').value.trim(), note: $('csNote').value.trim(), ps: P.filter(function(p){ return st.codes.indexOf(p.code) > -1; }) }; }
  function build(){
    $('csPick').querySelectorAll('input').forEach(function(i){ i.checked = st.codes.indexOf(i.value) > -1; });
    var c = custom(), n = c.ps.length;
    $('csCov').innerHTML = page(c, { t: 'cover' }, 0, n ? n + 3 : 0);
    $('csSum').textContent = n ? pad(n) + ' model' + (n === 1 ? '' : 's') + ' · ' + (n + 3) + ' pages' : 'No models picked yet';
    ['csPrint', 'csPrev', 'csEnq'].forEach(function(id){ $(id).disabled = !n; });
    st.org = c.org; st.note = c.note; L.write(PK, st);
  }
  $('csPick').addEventListener('change', function(e){
    var v = e.target.value, i = st.codes.indexOf(v);
    if (e.target.checked && i < 0) st.codes.push(v); else if (!e.target.checked && i > -1) st.codes.splice(i, 1);
    st.codes.sort(function(a, b){ return P.indexOf(by(a)) - P.indexOf(by(b)); });
    build();
  });
  $('csPre').addEventListener('click', function(e){
    var b = e.target.closest('[data-p]'); if (!b) return;
    var k = b.dataset.p;
    st.codes = k === 'none' ? [] : P.filter(function(p){ return k === 'all' || p.fam === k; }).map(function(p){ return p.code; });
    build();
  });
  ['csOrg', 'csNote'].forEach(function(id){ $(id).addEventListener('input', build); });
  $('csPrint').addEventListener('click', function(){ printCat(custom()); });
  $('csPrev').addEventListener('click', function(){ openBook(custom()); });
  $('csEnq').addEventListener('click', function(){
    var c = custom(), added = 0;
    c.ps.forEach(function(p){ if (!L.has(p.code)) { L.add(p.code, 1); added++; } });
    L.toast(added ? added + ' model' + (added === 1 ? '' : 's') + ' added to your enquiry list' : 'All of these are already in your enquiry list');
  });

  var fam = 'all';
  var rows = P.map(function(p){
    var c = CATS.filter(function(x){ return x.fam === p.fam; })[0], k = c.ps.indexOf(p), ka = P.indexOf(p);
    return { p: p, h: '<tr data-f="' + p.fam + '"><th scope="row"><img src="' + src(p) + '" alt="" loading="lazy"><span><b class="q">' + esc(p.name) + '</b><small class="mono q">' + p.code + '</small></span></th>' +
      '<td><a href="singlecatalog.html?c=' + c.id + '" class="cs-ref">' + esc(c.name) + ' <span class="mono">p.' + pad(k + 3) + '</span></a><small class="mono">Complete p.' + pad(ka + 3) + '</small></td>' +
      '<td><ul class="cs-sp">' + p.spec.map(function(s){ return '<li><span>' + esc(s[0]) + '</span><b class="q">' + esc(s[1]) + '</b></li>'; }).join('') + '</ul></td>' +
      '<td><button type="button" class="cs-add" data-c="' + p.code + '" aria-label="Add ' + esc(p.name) + ' to enquiry list"><span>Add</span></button></td></tr>' };
  });
  $('csT').innerHTML = rows.map(function(r){ return r.h; }).join('');
  $('csF').innerHTML = [['all', 'All', P.length]].concat(Object.keys(FAM).map(function(f){ return [f, FAM[f], P.filter(function(p){ return p.fam === f; }).length]; })).map(function(x){ return '<button type="button" class="chip" data-f="' + x[0] + '" aria-pressed="' + (x[0] === fam) + '">' + x[1] + ' <small>' + x[2] + '</small></button>'; }).join('');
  var HL = window.CSS && CSS.highlights && window.Highlight;
  function search(){
    var q = $('csQ').value.trim().toLowerCase(), shown = 0, ranges = [];
    $('csT').querySelectorAll('tr').forEach(function(tr){
      var ok = (fam === 'all' || tr.dataset.f === fam) && (!q || tr.textContent.toLowerCase().indexOf(q) > -1);
      tr.hidden = !ok; if (ok) shown++;
      if (ok && q && HL) tr.querySelectorAll('.q').forEach(function(el){
        var tn = el.firstChild; if (!tn || tn.nodeType !== 3) return;
        var t = tn.data.toLowerCase(), i = t.indexOf(q);
        while (i > -1) { var r = new Range(); r.setStart(tn, i); r.setEnd(tn, i + q.length); ranges.push(r); i = t.indexOf(q, i + q.length); }
      });
    });
    if (HL) { if (ranges.length) { var hl = new Highlight(); ranges.forEach(function(r){ hl.add(r); }); CSS.highlights.set('cs-q', hl); } else CSS.highlights.delete('cs-q'); }
    $('csNone').hidden = shown > 0;
    paintAdd();
  }
  function paintAdd(){ $('csT').querySelectorAll('.cs-add').forEach(function(b){ var on = L.has(b.dataset.c); b.classList.toggle('on', on); b.querySelector('span').textContent = on ? 'Added' : 'Add'; }); }
  $('csQ').addEventListener('input', search);
  $('csF').addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if (!b) return; fam = b.dataset.f; $('csF').querySelectorAll('[data-f]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); search(); });
  $('csT').addEventListener('click', function(e){
    var b = e.target.closest('.cs-add'); if (!b) return;
    var p = by(b.dataset.c);
    if (L.has(p.code)) { L.remove(p.code); L.toast(p.name + ' removed from your enquiry list'); } else { L.add(p.code, 1); L.toast(p.name + ' added to your enquiry list'); }
    paintAdd();
  });
  addEventListener('keydown', function(e){
    if (e.key !== '/' || fb.open) return;
    var t = e.target; if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    e.preventDefault(); $('csQ').focus(); $('csQ').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
  });
  addEventListener('lz3:enq', paintAdd);
  addEventListener('storage', function(e){ if (e.key === 'lz3-enq') paintAdd(); });

  info(); build(); search();
})();
