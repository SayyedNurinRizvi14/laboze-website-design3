(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var row = $('arRow');
  function step(d){ var c = row.querySelector('.ar-c'); if (!c) return; row.scrollBy({ left: d * (c.offsetWidth + 12), behavior: reduce ? 'auto' : 'smooth' }); }
  $('arP').addEventListener('click', function(){ step(-1); });
  $('arN').addEventListener('click', function(){ step(1); });
  function ends(){ $('arP').disabled = row.scrollLeft < 8; $('arN').disabled = row.scrollLeft + row.clientWidth > row.scrollWidth - 8; }
  row.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
  row.addEventListener('click', function(e){
    var b = e.target.closest('[data-area]'); if (!b) return;
    var s = $('apF').elements.area; s.value = b.dataset.area; s.classList.remove('bad');
    $('apply').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); setTimeout(function(){ $('apF').elements.name.focus({ preventScroll: true }); }, reduce ? 0 : 600);
    L.toast(b.dataset.area + ' selected');
  });

  (function proc(){
    var p = $('proc'); if (!p) return; var li = p.querySelectorAll('li');
    function upd(){ var r = p.getBoundingClientRect(), t = Math.max(0, Math.min(1, (innerHeight * .8 - r.top) / (r.height + innerHeight * .3))); p.style.setProperty('--p', t.toFixed(3)); li.forEach(function(l, i){ l.classList.toggle('on', t >= (i + .5) / li.length); }); }
    if (reduce) { p.style.setProperty('--p', 1); li.forEach(function(l){ l.classList.add('on'); }); return; }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  var al = $('alF');
  al.addEventListener('submit', function(e){
    e.preventDefault(); var em = al.elements.email, areas = [].slice.call(al.querySelectorAll('input[name=al]:checked')).map(function(x){ return x.value; });
    if (!em.value.trim() || !em.checkValidity()) { em.classList.add('bad'); em.focus(); return; }
    em.classList.remove('bad');
    L.write('lz3-job-alert', { email: em.value.trim(), areas: areas, date: new Date().toISOString() });
    $('alS').textContent = 'Alert saved for ' + em.value.trim() + (areas.length ? ' · ' + areas.join(', ') : ' · all areas');
    L.toast('Job alert saved');
  });
  var a0 = L.read('lz3-job-alert', null); if (a0 && a0.email) { al.elements.email.value = a0.email; (a0.areas || []).forEach(function(v){ var c = al.querySelector('input[name=al][value="' + CSS.escape(v) + '"]'); if (c) c.checked = true; }); $('alS').textContent = 'Alert active for ' + a0.email; }

  var f = $('apF'), cv = $('cv'), drop = $('drop'), file = null, MAX = 5 * 1024 * 1024;
  var okType = function(fl){ return /\.(pdf|docx?)$/i.test(fl.name); };
  function setFile(fl){
    $('cvE').hidden = true;
    if (!fl) { file = null; $('file').hidden = true; drop.hidden = false; cv.value = ''; return; }
    if (!okType(fl)) { $('cvE').textContent = 'Please choose a PDF or Word file.'; $('cvE').hidden = false; cv.value = ''; return; }
    if (fl.size > MAX) { $('cvE').textContent = 'This file is larger than 5 MB. Please choose a smaller one.'; $('cvE').hidden = false; cv.value = ''; return; }
    file = fl; drop.hidden = true; $('file').hidden = false;
    $('file').innerHTML = '<span class="fi mono">' + esc((fl.name.split('.').pop() || '').toUpperCase()) + '</span><span class="fn"><b>' + esc(fl.name) + '</b><small class="mono">' + (fl.size / 1024 < 1024 ? Math.max(1, Math.round(fl.size / 1024)) + ' KB' : (fl.size / 1048576).toFixed(1) + ' MB') + ' · ready</small></span><button type="button" id="fileX" aria-label="Remove file">✕</button>';
    $('fileX').addEventListener('click', function(){ setFile(null); });
  }
  cv.addEventListener('change', function(){ setFile(cv.files && cv.files[0]); });
  ['dragenter', 'dragover'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.add('over'); }); });
  ['dragleave', 'drop'].forEach(function(t){ drop.addEventListener(t, function(e){ e.preventDefault(); drop.classList.remove('over'); }); });
  drop.addEventListener('drop', function(e){ var fl = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (fl) setFile(fl); });
  var u = L.read('lz3-user', {}); if (u && typeof u === 'object') ['name', 'email', 'phone'].forEach(function(k){ if (u[k]) f.elements[k].value = String(u[k]).slice(0, 120); });
  f.addEventListener('input', function(e){ var t = e.target; if (t.classList && t.classList.contains('bad') && t.checkValidity() && (!t.required || t.value.trim())) t.classList.remove('bad'); });
  f.addEventListener('change', function(e){ if (e.target.name === 'area' && e.target.value) e.target.classList.remove('bad'); if (e.target.name === 'agree' && e.target.checked) $('apErr').hidden = true; });
  f.addEventListener('submit', function(e){
    e.preventDefault(); var first = null;
    ['name', 'email', 'phone', 'area', 'link'].forEach(function(k){ var el = f.elements[k], bad = !el.checkValidity() || (el.required && !el.value.trim()); el.classList.toggle('bad', bad); if (bad && !first) first = el; });
    if (!file) { $('cvE').textContent = 'Please add your CV.'; $('cvE').hidden = false; if (!first) first = cv; }
    if (first) { (first === cv ? drop : first).focus(); if (first === cv) drop.scrollIntoView({ block: 'center' }); return; }
    if (!f.elements.agree.checked) { $('apErr').hidden = false; f.elements.agree.focus(); return; }
    var a = { id: 'APP-' + Date.now().toString(36).toUpperCase().slice(-6), date: new Date().toISOString(), name: f.elements.name.value.trim(), email: f.elements.email.value.trim(), phone: f.elements.phone.value.trim(), area: f.elements.area.value, link: f.elements.link.value.trim(), cv: { name: file.name, size: file.size }, why: f.elements.why.value.trim().slice(0, 1500) };
    var list = L.read('lz3-applications', []); if (!Array.isArray(list)) list = []; list.unshift(a); L.write('lz3-applications', list.slice(0, 10));
    var fn = function(){
      f.hidden = true; var d = $('apDone'); d.hidden = false;
      d.innerHTML = '<span class="cn-tick" aria-hidden="true"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg></span><p class="mono">Application ' + esc(a.id) + ' · ' + esc(a.area) + '</p><h3>Thank you, ' + esc(a.name.split(' ')[0]) + '.</h3><p>Your application and <b>' + esc(a.cv.name) + '</b> are ready for our team. A person will read it and reply to <b>' + esc(a.email) + '</b>.</p><div class="cta"><a class="btn" href="aboutus.html">Learn about Laboze</a><a class="btn ghost" href="contactus.html?topic=Careers">Ask a question</a></div>';
      d.focus();
    };
    if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
  });
})();
