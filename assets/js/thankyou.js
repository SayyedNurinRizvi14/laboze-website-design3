(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3;
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var list = L.read('lz3-requests', []); if (!Array.isArray(list)) list = [];
  var qref = (new URLSearchParams(location.search).get('ref') || '').slice(0, 24);
  var r = list.find(function(x){ return x && x.ref === qref; }) || (qref ? null : list[0]) || null;
  var ref = r ? r.ref : (qref || '—');

  var items = [];
  if (r && Array.isArray(r.items)) items = r.items.map(function(i){ return { name: i.name || (by[i.code] || {}).name || i.code, code: i.code, q: i.q }; });
  else if (r && r.item && by[r.item]) items = [{ name: by[r.item].name, code: r.item, q: +r.qty || 1 }];
  var d = r ? new Date(r.date) : new Date(); if (isNaN(d)) d = new Date();
  var ds = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  $('tyRef').textContent = ref; $('tkRef').textContent = ref;
  $('tkDate').textContent = ds + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  $('stD').textContent = ds.toUpperCase();
  $('tyTrack').href = 'orderdetails.html' + (ref !== '—' ? '?ref=' + encodeURIComponent(ref) : '');
  if (r && r.name) $('tyLead').textContent = 'Thank you, ' + r.name.split(' ')[0] + '. Your request has reached our team. Keep your reference handy if you contact us about it.';
  if (!r) $('tyLead').textContent = 'We could not find the details of this request on this device, but if you sent it, it is with our team. Keep your reference handy.';

  var units = items.reduce(function(a, i){ return a + (+i.q || 0); }, 0);
  $('tkB').innerHTML = (r ? '<dl><div><dt>For</dt><dd>' + esc(r.name || '—') + (r.org ? '<small>' + esc(r.org) + '</small>' : '') + '</dd></div>' + (r.email ? '<div><dt>Reply to</dt><dd class="mono">' + esc(r.email) + '</dd></div>' : '') + (r.when ? '<div><dt>Needed</dt><dd>' + esc(r.when) + '</dd></div>' : '') + (r.extra ? '<div><dt>Include</dt><dd>' + esc(r.extra) + '</dd></div>' : '') + '</dl>' : '') +
    (items.length ? '<ul>' + items.map(function(i){ return '<li><span>' + esc(i.name) + '<small class="mono">' + esc(i.code) + '</small></span><b class="mono">× ' + esc(i.q) + '</b></li>'; }).join('') + '<li class="tot"><span>Total units</span><b class="mono">' + units + '</b></li></ul>' : '<p class="tk-none">General enquiry' + (r && r.notes ? ': “' + esc(String(r.notes).slice(0, 140)) + (String(r.notes).length > 140 ? '…' : '') + '”' : '') + '</p>');

  var bars = ''; for (var i = 0; i < 38; i++) { var c = ref.charCodeAt(i % Math.max(1, ref.length)) || 7; bars += '<i style="width:' + (1 + (c + i) % 3) + 'px"></i>'; }
  $('tkBars').innerHTML = bars;

  var sum = 'Quotation request ' + ref + ' (' + ds + ')\n' + (r && r.org ? r.org + '\n' : '') + (items.length ? items.map(function(i){ return '• ' + i.name + ' (' + i.code + ') × ' + i.q; }).join('\n') : '• General enquiry') + (r && r.when ? '\nNeeded: ' + r.when : '') + '\nSent to the Laboze team.';
  $('tySum').textContent = sum;
  $('tyMail').href = 'mailto:?subject=' + encodeURIComponent('Laboze quotation request ' + ref) + '&body=' + encodeURIComponent(sum);
  function copy(t, msg){ if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function(){ L.toast(msg); }, function(){ L.toast('Copy not available here'); }); else L.toast('Copy not available here'); }
  $('tyCopy').addEventListener('click', function(){ copy(sum, 'Summary copied'); });
  $('tyCopyRef').addEventListener('click', function(){ copy(ref, 'Reference copied'); });
  $('tyPrint').addEventListener('click', function(){ window.print(); });

  $('tyIcs').addEventListener('click', function(){
    var n = +(document.querySelector('input[name=rem]:checked') || {}).value || 5, t = new Date(); t.setDate(t.getDate() + n); t.setHours(10, 0, 0, 0);
    var e = new Date(t.getTime() + 15 * 60000), f = function(x){ return x.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Laboze//Quotation reminder//EN', 'BEGIN:VEVENT', 'UID:' + ref + '-' + Date.now() + '@laboze', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(t), 'DTEND:' + f(e), 'SUMMARY:Follow up Laboze quotation ' + ref, 'DESCRIPTION:' + sum.replace(/\n/g, '\\n').replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'laboze-follow-up-' + ref + '.ics';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    L.toast('Reminder for ' + t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' downloaded');
  });

  var fbK = 'lz3-fb', fb = L.read(fbK, {}); if (!fb || typeof fb !== 'object') fb = {};
  function fbPaint(){ var v = fb[ref]; $('tyFb').querySelectorAll('button').forEach(function(b){ b.setAttribute('aria-pressed', String(+b.dataset.v === v)); }); $('tyFbT').textContent = v ? 'Thank you, your answer is saved.' : ''; }
  $('tyFb').addEventListener('click', function(e){ var b = e.target.closest('[data-v]'); if (!b) return; fb[ref] = +b.dataset.v; L.write(fbK, fb); fbPaint(); });
  fbPaint();
})();
