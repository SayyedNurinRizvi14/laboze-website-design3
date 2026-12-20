(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var IMG = function(c){ return by[c] ? 'assets/img/products/' + by[c].img + '.webp' : ''; };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var KR = 'lz3-requests', KLOG = 'lz3-log';
  function reqs(){ var l = L.read(KR, []); return Array.isArray(l) ? l.filter(function(x){ return x && x.ref; }) : []; }
  function logs(){ var g = L.read(KLOG, {}); return g && typeof g === 'object' && !Array.isArray(g) ? g : {}; }
  function log(ref, t){ var g = logs(); g[ref] = (g[ref] || []).concat([{ t: t, d: new Date().toISOString() }]).slice(-20); L.write(KLOG, g); }
  function items(r){ if (Array.isArray(r.items)) return r.items.map(function(i){ return { code: i.code, name: i.name || (by[i.code] || {}).name || i.code, q: +i.q || 1, note: i.note || '' }; }); if (r.item && by[r.item]) return [{ code: r.item, name: by[r.item].name, q: +r.qty || 1, note: '' }]; return []; }
  function fmt(iso, time){ var d = new Date(iso); if (isNaN(d)) return '—'; var s = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); return time ? s + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : s; }
  var cur = null;

  function index(){
    var l = reqs();
    $('odN').textContent = l.length;
    $('odList').innerHTML = l.length ? l.map(function(r){ var it = items(r); return '<li><a href="?ref=' + encodeURIComponent(r.ref) + '" data-ref="' + esc(r.ref) + '"' + (cur && cur.ref === r.ref ? ' aria-current="true"' : '') + '><span class="mono">' + esc(r.ref) + '</span><b>' + (it.length ? esc(it[0].name) + (it.length > 1 ? ' +' + (it.length - 1) : '') : 'General enquiry') + '</b><small>' + fmt(r.date) + (r.withdrawn ? ' · <em>Withdrawn</em>' : '') + '</small></a></li>'; }).join('') : '<li class="od-ix-e">No requests on this device yet.</li>';
  }
  function empty(msg){
    $('odD').innerHTML = '<div class="od-e"><span class="ct-zero" aria-hidden="true">?</span><p class="mono">' + esc(msg[0]) + '</p><h2>' + esc(msg[1]) + '</h2><p>' + esc(msg[2]) + '</p><div class="cta"><a class="btn" href="addtocart.html">Start a request ' + ARR + '</a><a class="btn ghost" href="contactus.html">Contact the team</a></div></div>';
  }
  function detail(r){
    cur = r; index();
    var it = items(r), units = it.reduce(function(a, x){ return a + x.q; }, 0), g = (logs()[r.ref] || []);
    var st = r.withdrawn ? 'withdrawn' : 'sent';
    var steps = [['Sent', fmt(r.date, true), true], ['Team review', r.withdrawn ? 'Stopped' : 'Pending', false], ['Quotation by email', r.withdrawn ? 'Stopped' : 'Pending', false]];
    var events = [{ t: 'Request sent from this device', d: r.date }].concat(g).sort(function(a, b){ return new Date(b.d) - new Date(a.d); });
    $('odD').innerHTML =
      '<article class="dos ' + st + '">' +
      '<header class="dos-h"><div><span class="mono">Reference</span><h2>' + esc(r.ref) + '</h2><span class="dos-st mono"><i></i>' + (r.withdrawn ? 'Withdrawn on this device' : 'Sent · awaiting the team') + '</span></div>' +
      '<div class="dos-a"><button type="button" class="btn" data-x="again"' + (it.length ? '' : ' disabled') + '>Request again ' + ARR + '</button><button type="button" class="dos-t" data-x="share">Share</button><button type="button" class="dos-t" data-x="print">Print</button><a class="dos-t" href="contactus.html?ref=' + encodeURIComponent(r.ref) + '">Ask about it</a></div></header>' +
      '<ol class="dos-tr">' + steps.map(function(s, i){ return '<li class="' + (s[2] ? 'ok' : '') + '"><span class="mono">0' + (i + 1) + '</span><b>' + s[0] + '</b><small>' + esc(s[1]) + '</small></li>'; }).join('') + '</ol>' +
      '<p class="dos-note">Status updates from our team arrive by email. This page shows what was sent from this device.</p>' +
      '<div class="dos-g">' +
      '<section class="dos-c"><h3 class="mono">Instruments <small>' + it.length + ' lines · ' + units + ' units</small></h3>' + (it.length ? '<ul class="dos-i">' + it.map(function(x){ return '<li><img src="' + IMG(x.code) + '" alt=""><span><b class="mono">' + esc(x.code) + '</b><a href="description.html?p=' + encodeURIComponent(x.code) + '">' + esc(x.name) + '</a>' + (x.note ? '<small>Note: ' + esc(x.note) + '</small>' : '') + '</span><em class="mono">× ' + x.q + '</em></li>'; }).join('') + '</ul>' : '<p class="dos-ge">General enquiry, no instruments listed.' + (r.notes ? '<br>“' + esc(r.notes) + '”' : '') + '</p>') + '</section>' +
      '<section class="dos-c"><h3 class="mono">Contact</h3><dl>' + [['Name', r.name], ['Organisation', r.org], ['Email', r.email], ['Phone', r.phone], ['City', r.city], ['Lab', r.lab]].filter(function(x){ return x[1]; }).map(function(x){ return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (r.when || r.extra || (r.notes && it.length) || r.cc ? '<h3 class="mono">Requirements</h3><dl>' + [['Needed', r.when], ['Include', r.extra], ['Notes', it.length ? r.notes : ''], ['Copy', r.cc]].filter(function(x){ return x[1]; }).map(function(x){ return '<div><dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd></div>'; }).join('') + '</dl>' : '') + '</section>' +
      '</div>' +
      '<section class="dos-log"><h3 class="mono">Activity on this device</h3><ol>' + events.map(function(e){ return '<li><time class="mono">' + fmt(e.d, true) + '</time><span>' + esc(e.t) + '</span></li>'; }).join('') + '</ol></section>' +
      (r.withdrawn ? '' : '<button type="button" class="dos-w" data-x="withdraw">Withdraw this request</button>') +
      '</article>';
    try { history.replaceState(null, '', location.pathname + '?ref=' + encodeURIComponent(r.ref)); } catch (e) {}
    document.title = r.ref + ' — Track a request — Laboze';
  }
  function open(ref, fromLook){
    var r = reqs().find(function(x){ return x.ref.toUpperCase() === String(ref).trim().toUpperCase(); });
    var fn = function(){ if (r) { log(r.ref, 'Viewed this request'); detail(r); } else { cur = null; index(); empty(['No request found', 'We could not find ' + (ref || 'that reference') + '.', 'Only requests sent from this device are saved here. Check the reference in your confirmation, or contact the team with it.']); } };
    if (document.startViewTransition && !reduce && fromLook) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
  }

  $('odLook').addEventListener('submit', function(e){ e.preventDefault(); var v = $('odQ').value.trim(); if (!v) { $('odQ').focus(); return; } open(v, true); });
  $('odList').addEventListener('click', function(e){ var a = e.target.closest('[data-ref]'); if (!a) return; e.preventDefault(); $('odQ').value = a.dataset.ref; open(a.dataset.ref, true); });
  $('odD').addEventListener('click', function(e){
    var b = e.target.closest('[data-x]'); if (!b || !cur) return; var x = b.dataset.x;
    if (x === 'again') { var n = 0; items(cur).forEach(function(i){ if (by[i.code]) { L.add(i.code, i.q); n++; } }); log(cur.ref, 'Added ' + n + ' line' + (n === 1 ? '' : 's') + ' to a new enquiry list'); L.toast(n + ' line' + (n === 1 ? '' : 's') + ' added to your enquiry list'); detail(cur); }
    else if (x === 'share') { var u = location.href; var ok = function(){ L.toast('Link copied'); log(cur.ref, 'Copied a link to share'); detail(cur); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function(){ L.toast(u); }); else L.toast(u); }
    else if (x === 'print') { log(cur.ref, 'Printed this request'); detail(cur); window.print(); }
    else if (x === 'withdraw') $('odCf').showModal();
  });
  $('cfNo').addEventListener('click', function(){ $('odCf').close(); });
  $('odCf').addEventListener('click', function(e){ if (e.target === $('odCf')) $('odCf').close(); });
  $('cfYes').addEventListener('click', function(){
    var l = L.read(KR, []); l.forEach(function(x){ if (x && x.ref === cur.ref) { x.withdrawn = new Date().toISOString(); } }); L.write(KR, l);
    log(cur.ref, 'Withdrawn on this device'); $('odCf').close();
    cur = reqs().find(function(x){ return x.ref === cur.ref; }); detail(cur); L.toast('Request marked as withdrawn');
  });

  var q = new URLSearchParams(location.search).get('ref');
  if (q) { $('odQ').value = q.slice(0, 24); open(q.slice(0, 24)); }
  else { var l = reqs(); if (l.length) detail(l[0]); else { index(); empty(['Nothing to track yet', 'No requests on this device.', 'When you send a quotation request from this browser, it appears here with its reference.']); } }
})();
