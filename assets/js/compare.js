(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var FAM = { sh: 'Shaker', st: 'Magnetic stirrer', us: 'Ultrasonic cleaner' };
  var FN = { heat: 'Heating', temp: 'Temperature control', dig: 'Digital control' };
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var MAX = 3, K = 'lz3-cmp';
  var UN = { rpm: ['Speed', 'rpm', 'Highest speed'], l: ['Volume', 'L', 'Largest volume'], c: ['Temperature', '°C', 'Highest temperature'], wu: ['Ultrasonic power', 'W', 'Most ultrasonic power'], wh: ['Heating power', 'W', 'Most heating power'], khz: ['Frequency', 'kHz', 'Highest frequency'], mm: ['Size', 'mm', 'Largest size'] };
  var SETS = [['Open-platform shakers', ['BZDS-502', 'BZSS-501', 'BZSK-501']], ['Magnetic stirrers', ['BZLM-501', 'BZMS-501', 'BZHS-601']], ['Benchtop ultrasonic', ['BZUM-501', 'BZUC-603', 'BZMU-501']], ['Hotplate stirrers', ['BZHMS-501', 'BZHS-601']]];

  function nums(p){
    var out = {};
    p.spec.forEach(function(s){
      if (/±|accuracy|resolution/i.test(s[0] + s[1])) return;
      var v = s[1].replace(/,/g, ''), m = v.match(/(rpm|kHz|W|L|mm|°C)\s*$/i); if (!m) return;
      var u = m[1].toLowerCase().replace('°c', 'c'); if (u === 'w') u = /heat/i.test(s[0]) ? 'wh' : 'wu'; var ns = (v.match(/\d+(\.\d+)?/g) || []).map(Number); if (!ns.length) return;
      if (!out[u]) out[u] = { lo: ns.length > 1 ? Math.min.apply(null, ns) : null, hi: Math.max.apply(null, ns), t: s[1], l: s[0] };
    });
    return out;
  }
  var qp = (new URLSearchParams(location.search).get('p') || '').split(',').map(function(c){ return c.trim().toUpperCase(); }).filter(function(c){ return by[c]; });
  var sel = qp.length ? qp : L.read(K, []);
  if (!Array.isArray(sel)) sel = [];
  sel = sel.filter(function(c, i, a){ return by[c] && a.indexOf(c) === i; }).slice(0, MAX);

  function save(){
    L.write(K, sel);
    try { history.replaceState(null, '', location.pathname + (sel.length ? '?p=' + sel.join(',') : '')); } catch (e) {}
  }
  function slots(){
    var h = '';
    for (var i = 0; i < MAX; i++) {
      var c = sel[i], p = by[c];
      if (!p) { h += '<button type="button" class="slot add" data-pick="' + i + '"><span class="mono">Slot 0' + (i + 1) + '</span><b>+</b><span>Add instrument</span></button>'; continue; }
      var on = L.has(c);
      h += '<article class="slot s' + i + '" data-code="' + c + '" style="view-transition-name:slot-' + c.toLowerCase() + '"><div class="slot-top"><span class="mono"><i></i>0' + (i + 1) + ' · ' + c + '</span><div class="slot-mv">' + (i > 0 ? '<button type="button" data-mv="-1" aria-label="Move left">←</button>' : '') + (i < sel.length - 1 ? '<button type="button" data-mv="1" aria-label="Move right">→</button>' : '') + '<button type="button" data-rm aria-label="Remove ' + esc(p.name) + '">✕</button></div></div><a class="slot-img" href="description.html?p=' + c + '"><img src="' + IMG(p) + '" alt=""></a><h3><a href="description.html?p=' + c + '">' + esc(p.name) + '</a></h3><p class="mono">' + FAM[p.fam] + '</p><div class="slot-a"><button type="button" data-enq class="' + (on ? 'in' : '') + '">' + (on ? 'In enquiry ✓' : '+ Enquiry') + '</button><button type="button" data-pick="' + i + '">Swap</button></div></article>';
    }
    $('cpSlots').innerHTML = h;
  }
  function verdict(){
    var ps = sel.map(function(c){ return by[c]; }), ns = ps.map(nums), out = [];
    Object.keys(UN).forEach(function(u){
      var have = ps.map(function(p, i){ return ns[i][u] ? { p: p, v: ns[i][u] } : null; }).filter(Boolean);
      if (have.length < 2) { if (have.length === 1 && ps.length > 1) out.push(['only', UN[u][0] + ' listed', have[0].p, have[0].v.t + ' (only model with this figure)']); return; }
      have.sort(function(a, b){ return b.v.hi - a.v.hi; });
      if (have[0].v.hi === have[1].v.hi) out.push(['tie', UN[u][2], null, have.filter(function(x){ return x.v.hi === have[0].v.hi; }).map(function(x){ return x.p.code; }).join(' and ') + ' share ' + have[0].v.t]);
      else out.push(['win', UN[u][2], have[0].p, have[0].v.t]);
    });
    Object.keys(FN).forEach(function(f){
      var w = ps.filter(function(p){ return p.fn.indexOf(f) > -1; });
      if (w.length === 1 && ps.length > 1) out.push(['fn', FN[f], w[0], 'Only this model lists it']);
    });
    var fams = ps.map(function(p){ return p.fam; }).filter(function(f, i, a){ return a.indexOf(f) === i; });
    var note = fams.length > 1 ? '<p class="vd-note"><b>Different families.</b> These instruments do different jobs, so compare them by the work you need done rather than by the numbers alone.</p>' : '';
    $('vd').innerHTML = (out.length ? '<ul class="vd-l">' + out.map(function(o, i){
      var k = o[2] ? sel.indexOf(o[2].code) : -1;
      return '<li style="--i:' + i + '"><span class="mono">' + esc(o[1]) + '</span>' + (o[2] ? '<b class="vd-p s' + k + '"><i></i>' + esc(o[2].name) + '</b>' : '<b class="vd-p">Tie</b>') + '<span class="vd-v">' + esc(o[3]) + '</span></li>';
    }).join('') + '</ul>' : '<p class="vd-none">These models list different kinds of figures, so there is no single number to rank them by. See the table below.</p>') + note;
  }
  function bars(){
    var ps = sel.map(function(c){ return by[c]; }), ns = ps.map(nums);
    var us = Object.keys(UN).filter(function(u){ return ns.some(function(n){ return n[u]; }); });
    $('br').innerHTML = us.map(function(u){
      var hi = Math.max.apply(null, ns.map(function(n){ return n[u] ? n[u].hi : 0; })) || 1;
      return '<figure class="bc"><figcaption><b>' + UN[u][0] + '</b><span class="mono">' + UN[u][1] + '</span></figcaption>' + ps.map(function(p, i){
        var v = ns[i][u];
        return '<div class="bc-r s' + i + (v ? '' : ' na') + '"><span class="bc-n mono"><i></i>' + p.code + '</span><span class="bc-t">' + (v ? '<i style="--a:' + ((v.lo || 0) / hi * 100).toFixed(2) + '%;--b:' + Math.max(1.5, (v.hi - (v.lo || 0)) / hi * 100).toFixed(2) + '%"></i>' : '') + '</span><span class="bc-v mono">' + (v ? esc(v.t) : '—') + '</span></div>';
      }).join('') + '</figure>';
    }).join('');
  }
  function table(){
    var ps = sel.map(function(c){ return by[c]; });
    $('ctH').innerHTML = '<tr><th scope="col" class="ct-k">Specification</th>' + ps.map(function(p, i){ return '<th scope="col" class="s' + i + '"><span class="ct-p"><img src="' + IMG(p) + '" alt=""><span><b class="mono"><i></i>' + p.code + '</b>' + esc(p.name) + '</span></span></th>'; }).join('') + '</tr>';
    var rows = [['Model', ps.map(function(p){ return p.code; }), true], ['Family', ps.map(function(p){ return FAM[p.fam]; })], ['Function', ps.map(function(p){ return p.fn.length ? p.fn.map(function(f){ return FN[f]; }).join(', ') : '—'; })]];
    var labels = [];
    ps.forEach(function(p){ p.spec.forEach(function(s){ var k = s[0].toLowerCase(); if (labels.map(function(x){ return x.toLowerCase(); }).indexOf(k) < 0) labels.push(s[0]); }); });
    labels.forEach(function(l){ rows.push([l, ps.map(function(p){ var s = p.spec.find(function(x){ return x[0].toLowerCase() === l.toLowerCase(); }); return s ? s[1] : '—'; })]); });
    $('ctB').innerHTML = rows.map(function(r){
      var diff = !r[2] && ps.length > 1 && r[1].some(function(v){ return v !== r[1][0]; });
      return '<tr class="' + (diff ? 'diff' : 'same') + '"><th scope="row" class="ct-k">' + esc(r[0]) + (diff ? '<span class="ct-d mono">Differs</span>' : '') + '</th>' + r[1].map(function(v, i){ return '<td class="s' + i + (v === '—' ? ' na' : '') + '">' + esc(v) + '</td>'; }).join('') + '</tr>';
    }).join('');
  }
  function render(){
    var n = sel.length;
    $('cpCnt').innerHTML = '<b>' + n + '</b> of ' + MAX + ' selected';
    slots();
    $('cpE').hidden = n > 0;
    $('cpBody').hidden = n < 1;
    document.body.classList.toggle('cp-one', n === 1);
    if (!n) { $('cpSets').innerHTML = SETS.map(function(s){ return '<button type="button" class="set" data-set="' + s[1].join(',') + '"><span class="mono">' + s[1].length + ' models</span><b>' + esc(s[0]) + '</b><span class="set-th" aria-hidden="true">' + s[1].map(function(c){ return '<img src="' + IMG(by[c]) + '" alt="">'; }).join('') + '</span><span class="set-go">' + ARR + '</span></button>'; }).join(''); return; }
    verdict(); bars(); table();
    var allIn = sel.every(function(c){ return L.has(c); });
    $('cpAll').firstChild.textContent = allIn ? 'All in enquiry ✓ ' : 'Add all to enquiry ';
  }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }
  function change(fn){ go(function(){ fn(); save(); render(); }); }

  $('cpSlots').addEventListener('click', function(e){
    var s = e.target.closest('.slot'); if (!s) return;
    var pk = e.target.closest('[data-pick]'); if (pk) { openPick(+pk.dataset.pick); return; }
    var c = s.dataset.code, i = sel.indexOf(c);
    if (e.target.closest('[data-rm]')) change(function(){ sel.splice(i, 1); });
    else if (e.target.closest('[data-mv]')) { var d = +e.target.closest('[data-mv]').dataset.mv; change(function(){ var t = sel[i + d]; sel[i + d] = c; sel[i] = t; }); }
    else if (e.target.closest('[data-enq]')) { if (L.has(c)) { L.remove(c); L.toast(by[c].name + ' removed from your list'); } else { L.add(c, 1); L.toast(by[c].name + ' added to your enquiry list'); } render(); }
  });
  $('cpSets').addEventListener('click', function(e){ var b = e.target.closest('[data-set]'); if (b) change(function(){ sel = b.dataset.set.split(','); }); });
  $('cpHi').addEventListener('change', function(){ document.body.classList.toggle('cp-nohi', !this.checked); });
  $('cpOnly').addEventListener('change', function(){ document.body.classList.toggle('cp-only', this.checked); });
  $('cpClr').addEventListener('click', function(){ if (!sel.length) return; change(function(){ sel = []; }); L.toast('Comparison cleared'); });
  $('cpPrint').addEventListener('click', function(){ window.print(); });
  $('cpCopy').addEventListener('click', function(){
    var u = location.href; var ok = function(){ L.toast('Link copied – share it with your team'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function(){ L.toast(u); }); else L.toast(u);
  });
  $('cpAll').addEventListener('click', function(){ var n = 0; sel.forEach(function(c){ if (!L.has(c)) { L.add(c, 1); n++; } }); L.toast(n ? n + ' instrument' + (n === 1 ? '' : 's') + ' added to your enquiry list' : 'Already in your enquiry list'); render(); });

  var pk = $('pk'), slot = 0, pf = 'all';
  function plist(){
    var q = $('pkQ').value.trim().toLowerCase();
    var list = P.filter(function(p){ return (pf === 'all' || p.fam === pf) && (!q || (p.code + ' ' + p.name).toLowerCase().indexOf(q) > -1); });
    $('pkL').innerHTML = list.length ? list.map(function(p){
      var k = sel.indexOf(p.code), used = k > -1;
      return '<button type="button" class="pk-i' + (used ? ' used' : '') + '" data-c="' + p.code + '"' + (used ? ' disabled' : '') + '><img src="' + IMG(p) + '" alt=""><span><b class="mono">' + p.code + '</b>' + esc(p.name) + '<small>' + esc(p.spec[0][0]) + ' · ' + esc(p.spec[0][1]) + '</small></span><em class="mono">' + (used ? 'Slot 0' + (k + 1) : 'Add') + '</em></button>';
    }).join('') : '<p class="pk-none">No instrument matches.</p>';
  }
  function openPick(i){ slot = Math.min(i, sel.length); $('pkQ').value = ''; plist(); pk.showModal(); setTimeout(function(){ $('pkQ').focus(); }, 50); }
  $('pkQ').addEventListener('input', plist);
  $('pkF').addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if (!b) return; pf = b.dataset.f; $('pkF').querySelectorAll('[data-f]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); plist(); });
  $('pkL').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b || b.disabled) return; var c = b.dataset.c; pk.close(); change(function(){ if (slot < sel.length) sel[slot] = c; else sel.push(c); sel = sel.slice(0, MAX); }); });
  $('pkX').addEventListener('click', function(){ pk.close(); });
  pk.addEventListener('click', function(e){ if (e.target === pk) pk.close(); });

  save(); render();
})();
