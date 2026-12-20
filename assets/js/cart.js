(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var FAM = { sh: 'Shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var SECT = { culture: ['BZDTS-501', 'BZSS-501', 'BZSK-501'], gentle: ['BZDS-502'], heat: ['BZHMS-501', 'BZHS-601'], prep: ['BZLM-501', 'BZMS-501'], clean: ['BZUM-501', 'BZUC-603', 'BZMU-501'], wash: ['BZMTU-501'] };
  var KN = 'lz3-notes', KL = 'lz3-later', KE = 'lz3-enq';
  var notes = L.read(KN, {}); if (!notes || typeof notes !== 'object' || Array.isArray(notes)) notes = {};
  var later = L.read(KL, []); if (!Array.isArray(later)) later = [];
  later = later.filter(function(c){ return by[c]; });
  var mf = 'all', undoT, last = null;

  function list(){ var e = L.enq(); return Object.keys(e).filter(function(c){ return by[c] && +e[c] > 0; }).map(function(c){ return { p: by[c], q: Math.min(99, Math.max(1, +e[c])) }; }); }
  function setQ(c, q){ var e = L.enq(); e[c] = Math.min(99, Math.max(1, q)); L.write(KE, e); L.paint(); }
  function ref(){ var r = L.read('lz3-ref', ''); if (!r) { r = 'LZ-' + Date.now().toString(36).toUpperCase().slice(-6); L.write('lz3-ref', r); } return r; }

  function lines(){
    var ls = list();
    $('ctCnt').innerHTML = '<b>' + ls.length + '</b> instrument' + (ls.length === 1 ? '' : 's') + ' on this sheet';
    $('ctE').hidden = !!ls.length; $('ctClr').hidden = !ls.length;
    $('lines').innerHTML = ls.map(function(x, i){
      var p = x.p, n = notes[p.code] || '';
      return '<li class="ln" data-c="' + p.code + '" style="view-transition-name:ln-' + p.code.toLowerCase() + '"><span class="ln-no mono">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<a class="ln-img" href="description.html?p=' + p.code + '"><img src="' + IMG(p) + '" alt=""></a>' +
        '<div class="ln-tx"><span class="mono">' + p.code + ' · ' + FAM[p.fam] + '</span><h3><a href="description.html?p=' + p.code + '">' + esc(p.name) + '</a></h3><p>' + p.spec.slice(0, 2).map(function(s){ return esc(s[0]) + ' ' + esc(s[1]); }).join(' · ') + '</p>' +
        '<details class="ln-n"' + (n ? ' open' : '') + '><summary>' + (n ? 'Note for the team' : '+ Add a note') + '</summary><textarea rows="1" maxlength="300" placeholder="Application, accessories, delivery needs…" aria-label="Note for ' + esc(p.name) + '">' + esc(n) + '</textarea></details></div>' +
        '<div class="ln-r"><div class="qty" role="group" aria-label="Quantity of ' + esc(p.name) + '"><button type="button" data-q="-1" aria-label="Decrease">−</button><input type="number" min="1" max="99" value="' + x.q + '" inputmode="numeric" aria-label="Quantity"><button type="button" data-q="1" aria-label="Increase">+</button></div>' +
        '<div class="ln-a"><button type="button" data-later>Save for later</button><button type="button" data-rm>Remove</button></div></div></li>';
    }).join('');
  }
  function laterL(){
    $('later').hidden = !later.length;
    $('ltN').textContent = later.length;
    $('ltL').innerHTML = later.map(function(c){ var p = by[c]; return '<li><img src="' + IMG(p) + '" alt=""><span><b class="mono">' + c + '</b>' + esc(p.name) + '</span><button type="button" data-back="' + c + '">Move to list</button><button type="button" data-drop="' + c + '" aria-label="Remove ' + esc(p.name) + ' from saved">✕</button></li>'; }).join('');
  }
  function summary(){
    var ls = list(), u = ls.reduce(function(a, x){ return a + x.q; }, 0);
    $('sumI').textContent = ls.length; $('sumU').textContent = u;
    $('sumRef').textContent = 'Ref ' + ref();
    var fam = {}; ls.forEach(function(x){ fam[x.p.fam] = (fam[x.p.fam] || 0) + x.q; });
    $('sumF').innerHTML = ls.length ? '<div class="sf-bar">' + Object.keys(FAM).filter(function(k){ return fam[k]; }).map(function(k){ return '<i class="f-' + k + '" style="flex:' + fam[k] + '"></i>'; }).join('') + '</div><ul>' + Object.keys(FAM).filter(function(k){ return fam[k]; }).map(function(k){ return '<li><i class="f-' + k + '"></i>' + FAM[k] + '<b class="mono">' + fam[k] + '</b></li>'; }).join('') + '</ul>' : '';
    var withN = ls.filter(function(x){ return (notes[x.p.code] || '').trim(); }).length;
    var R = [[ls.length > 0, 'At least one instrument'], [ls.length > 0 && ls.every(function(x){ return x.q >= 1; }), 'Quantities set'], [withN > 0, 'Notes added (optional)', true]];
    var done = R.filter(function(r){ return r[0]; }).length;
    $('ready').innerHTML = R.map(function(r){ return '<li class="' + (r[0] ? 'ok' : '') + (r[2] ? ' opt' : '') + '"><i></i>' + r[1] + '</li>'; }).join('');
    $('readyB').style.transform = 'scaleX(' + (done / R.length) + ')';
    $('sumGo').classList.toggle('off', !ls.length); $('sumGo').setAttribute('aria-disabled', !ls.length);
    document.querySelectorAll('.sum-t button').forEach(function(b){ b.disabled = !ls.length; });
  }
  function more(){
    var ls = list(), codes = ls.map(function(x){ return x.p.code; }), pool = [];
    Object.keys(SECT).forEach(function(s){ if (SECT[s].some(function(c){ return codes.indexOf(c) > -1; })) SECT[s].forEach(function(c){ if (codes.indexOf(c) < 0 && pool.indexOf(c) < 0) pool.push(c); }); });
    var smart = pool.length > 0;
    P.forEach(function(p){ if (codes.indexOf(p.code) < 0 && pool.indexOf(p.code) < 0) pool.push(p.code); });
    var show = pool.map(function(c){ return by[c]; }).filter(function(p){ return mf === 'all' || p.fam === mf; }).slice(0, 4);
    $('mrK').textContent = smart && mf === 'all' ? 'Used alongside your list' : 'Suggested for your bench';
    $('mrG').innerHTML = show.map(function(x){ return '<article class="card"><div class="card-top"><b>' + x.code + '</b><span>' + FAM[x.fam] + '</span></div><div class="card-img"><img src="' + IMG(x) + '" alt="' + esc(x.name) + '" loading="lazy"></div><h3>' + esc(x.name) + '</h3><dl>' + x.spec.map(function(s){ return '<div><dt>' + esc(s[0]) + '</dt><dd>' + esc(s[1]) + '</dd></div>'; }).join('') + '</dl><div class="card-act"><a href="description.html?p=' + x.code + '">Details</a><button type="button" data-addm="' + x.code + '">+ Enquiry</button></div></article>'; }).join('') || '<p class="mr-none">Every instrument in this family is already on your list.</p>';
  }
  function all(anim){
    var fn = function(){ lines(); laterL(); summary(); more(); };
    if (anim && document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
  }
  function undo(msg, data){
    last = data; $('undoT').textContent = msg; $('undo').hidden = false;
    clearTimeout(undoT); undoT = setTimeout(function(){ $('undo').hidden = true; last = null; }, 6000);
  }
  $('undoB').addEventListener('click', function(){
    if (!last) return; var e = L.enq(); e[last.c] = last.q; L.write(KE, e); L.paint();
    if (last.later) { later = later.filter(function(c){ return c !== last.c; }); L.write(KL, later); }
    $('undo').hidden = true; last = null; all(true);
  });

  $('lines').addEventListener('click', function(e){
    var li = e.target.closest('.ln'); if (!li) return; var c = li.dataset.c, p = by[c];
    var qb = e.target.closest('[data-q]');
    if (qb) { var inp = li.querySelector('.qty input'), v = Math.min(99, Math.max(1, (+inp.value || 1) + (+qb.dataset.q))); inp.value = v; setQ(c, v); summary(); return; }
    if (e.target.closest('[data-rm]')) { var q = +L.enq()[c]; L.remove(c); all(true); undo(p.name + ' removed', { c: c, q: q }); return; }
    if (e.target.closest('[data-later]')) { var q2 = +L.enq()[c]; L.remove(c); if (later.indexOf(c) < 0) later.unshift(c); L.write(KL, later); all(true); undo(p.name + ' saved for later', { c: c, q: q2, later: true }); }
  });
  $('lines').addEventListener('change', function(e){ var inp = e.target.closest('.qty input'); if (!inp) return; var li = inp.closest('.ln'), v = Math.min(99, Math.max(1, parseInt(inp.value, 10) || 1)); inp.value = v; setQ(li.dataset.c, v); summary(); });
  $('lines').addEventListener('input', function(e){ var t = e.target.closest('textarea'); if (!t) return; var c = t.closest('.ln').dataset.c; notes[c] = t.value.slice(0, 300); if (!notes[c].trim()) delete notes[c]; L.write(KN, notes); summary(); });
  $('ltL').addEventListener('click', function(e){
    var b = e.target.closest('[data-back]'), d = e.target.closest('[data-drop]');
    if (b) { L.add(b.dataset.back, 1); later = later.filter(function(c){ return c !== b.dataset.back; }); L.write(KL, later); all(true); L.toast(by[b.dataset.back].name + ' moved to your list'); }
    if (d) { later = later.filter(function(c){ return c !== d.dataset.drop; }); L.write(KL, later); all(true); }
  });
  $('ctClr').addEventListener('click', function(){
    var ls = list(); if (!ls.length) return; var snap = L.enq();
    L.write(KE, {}); L.paint(); all(true);
    last = null; $('undoT').textContent = 'List cleared'; $('undo').hidden = false;
    $('undoB').onclick = function(){ L.write(KE, snap); L.paint(); $('undo').hidden = true; $('undoB').onclick = null; all(true); };
    clearTimeout(undoT); undoT = setTimeout(function(){ $('undo').hidden = true; $('undoB').onclick = null; }, 6000);
  });
  $('mrF').addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if (!b) return; mf = b.dataset.f; $('mrF').querySelectorAll('[data-f]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); more(); });
  $('mrG').addEventListener('click', function(e){ var b = e.target.closest('[data-addm]'); if (!b) return; L.add(b.dataset.addm, 1); L.toast(by[b.dataset.addm].name + ' added to your list'); all(true); });
  $('sumGo').addEventListener('click', function(e){ if (!list().length) { e.preventDefault(); L.toast('Add at least one instrument first'); } });

  function text(){
    var ls = list();
    return 'Laboze enquiry list (' + ref() + ')\n' + ls.map(function(x, i){ return (i + 1) + '. ' + x.p.code + ' – ' + x.p.name + ' × ' + x.q + (notes[x.p.code] ? '\n   Note: ' + notes[x.p.code].replace(/\n/g, ' ') : ''); }).join('\n') + '\nTotal units: ' + ls.reduce(function(a, x){ return a + x.q; }, 0);
  }
  $('tCopy').addEventListener('click', function(){ var t = text(), ok = function(){ L.toast('List copied – paste it into an email or chat'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function(){ L.toast('Copy not available here'); }); else L.toast('Copy not available here'); });
  $('tCsv').addEventListener('click', function(){
    var q = function(v){ return '"' + String(v).replace(/"/g, '""') + '"'; };
    var rows = [['Line', 'Model', 'Instrument', 'Family', 'Quantity', 'Note']].concat(list().map(function(x, i){ return [i + 1, x.p.code, x.p.name, FAM[x.p.fam], x.q, notes[x.p.code] || '']; }));
    var csv = '\ufeff' + rows.map(function(r){ return r.map(q).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'laboze-enquiry-' + ref() + '.csv';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    L.toast('CSV downloaded');
  });
  $('tPrint').addEventListener('click', function(){ window.print(); });
  addEventListener('storage', function(e){ if (e.key === KE) all(false); });

  all(false);
})();
