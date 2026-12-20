(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3;
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var f = $('cnF');

  function clocks(){
    document.querySelectorAll('[data-tz]').forEach(function(b){
      try { b.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', weekday: 'short', timeZone: b.dataset.tz }).format(new Date()); } catch (e) { b.textContent = ''; }
    });
  }
  clocks(); setInterval(clocks, 20000);

  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click', function(){
      var t = b.dataset.copy, ok = function(){ L.toast('Copied: ' + t); b.classList.add('ok'); setTimeout(function(){ b.classList.remove('ok'); }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function(){ L.toast(t); }); else L.toast(t);
    });
  });
  $('cnVcf').addEventListener('click', function(){
    var v = ['BEGIN:VCARD', 'VERSION:3.0', 'N:;Laboze;;;', 'FN:Laboze', 'ORG:Laboze', 'TEL;TYPE=WORK,VOICE:+918356899033', 'EMAIL;TYPE=WORK:sayyednurinr@gmail.com', 'ADR;TYPE=WORK:;;Quatro House\\, Lyon Way;Camberley;Surrey;GU16 7ER;United Kingdom', 'END:VCARD'].join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([v], { type: 'text/vcard' })); a.download = 'laboze-contact.vcf';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); L.toast('Contact card downloaded');
  });

  var qs = new URLSearchParams(location.search), ref = (qs.get('ref') || '').slice(0, 24), pc = (qs.get('p') || '').toUpperCase(), topic = qs.get('topic');
  var reqs = L.read('lz3-requests', []); if (!Array.isArray(reqs)) reqs = [];
  var refOk = ref && reqs.some(function(r){ return r && r.ref === ref; });
  if (ref || by[pc]) {
    var t = ref ? 'Existing request' : 'Product question';
    var r = f.querySelector('input[name=topic][value="' + t + '"]'); if (r) r.checked = true;
    $('cnRef').hidden = false;
    $('cnRef').innerHTML = ref ? '<span class="mono">About request</span><b class="mono">' + esc(ref) + '</b>' + (refOk ? '' : '<small>Not found on this device, we will look it up</small>') + '<button type="button" id="cnRefX" aria-label="Remove reference">✕</button>' : '<img src="assets/img/products/' + by[pc].img + '.webp" alt=""><span class="mono">About product</span><b>' + esc(by[pc].name) + ' <small class="mono">' + pc + '</small></b><button type="button" id="cnRefX" aria-label="Remove product">✕</button>';
    $('cnRefX').addEventListener('click', function(){ $('cnRef').hidden = true; ref = ''; pc = ''; });
  } else if (topic) { var tr = f.querySelector('input[name=topic][value="' + CSS.escape(topic) + '"]'); if (tr) tr.checked = true; }
  var u = L.read('lz3-user', {}); if (u && typeof u === 'object') ['name', 'email', 'org', 'phone'].forEach(function(k){ if (u[k] && !f.elements[k].value) f.elements[k].value = String(u[k]).slice(0, 120); });
  f.elements.msg.addEventListener('input', function(){ $('cnCnt').textContent = this.value.length + ' of 2000'; });
  f.addEventListener('input', function(e){ if (e.target.classList.contains('bad') && e.target.checkValidity() && e.target.value.trim()) e.target.classList.remove('bad'); });
  f.elements.agree.addEventListener('change', function(){ if (this.checked) $('cnErr').hidden = true; });

  f.addEventListener('submit', function(e){
    e.preventDefault();
    var first = null;
    ['name', 'email', 'phone', 'msg'].forEach(function(k){ var el = f.elements[k], bad = !el.checkValidity() || (el.required && !el.value.trim()); el.classList.toggle('bad', bad); if (bad && !first) first = el; });
    if (first) { first.focus(); return; }
    if (!f.elements.agree.checked) { $('cnErr').hidden = false; f.elements.agree.focus(); return; }
    var m = { id: 'MSG-' + Date.now().toString(36).toUpperCase().slice(-6), date: new Date().toISOString(), topic: (f.querySelector('input[name=topic]:checked') || {}).value || 'Other', name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), org: f.elements.org.value.trim(), phone: f.elements.phone.value.trim(), msg: f.elements.msg.value.trim().slice(0, 2000), ref: ref || '', product: by[pc] ? pc : '' };
    var list = L.read('lz3-messages', []); if (!Array.isArray(list)) list = []; list.unshift(m); L.write('lz3-messages', list.slice(0, 30));
    var fn = function(){
      f.hidden = true; $('cnDone').hidden = false;
      $('cnDone').innerHTML = '<span class="cn-tick" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><p class="mono">Message ' + esc(m.id) + ' · ' + esc(m.topic) + '</p><h3>Thank you, ' + esc(m.name.split(' ')[0]) + '.</h3><p>Your message is ready for our team. We reply by email to <b>' + esc(m.email) + '</b>.</p><div class="cta"><a class="btn" href="allproduct.html">Keep browsing</a><button type="button" class="btn ghost" id="cnNew">Send another message</button></div>';
      $('cnDone').focus();
      $('cnNew').addEventListener('click', function(){ f.reset(); f.hidden = false; $('cnDone').hidden = true; $('cnCnt').textContent = '0 / 2000'; f.elements.name.focus(); });
    };
    if (document.startViewTransition && !(L && L.reduce)) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
  });
})();
