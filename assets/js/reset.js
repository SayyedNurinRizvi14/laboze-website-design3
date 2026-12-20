(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var KU = 'lz3-user', KO = 'lz3-otp', KR = 'lz3-reset-ok', TTL = 600000, WAIT = 30000, MAXT = 5;
  var user = function(){ var u = L.read(KU, {}); return u && typeof u === 'object' && !Array.isArray(u) ? u : {}; };
  var ss = {
    get: function(k){ try { return JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set: function(k, v){ try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function(k){ try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  function sha(txt){
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function(b){ return Array.from(new Uint8Array(b)).map(function(x){ return x.toString(16).padStart(2, '0'); }).join(''); });
    var h = 5381; for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0; return Promise.resolve('f' + h.toString(16));
  }
  function rnd(n){ var a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }
  function newCode(){ var c = ''; for (var i = 0; i < 6; i++) c += rnd(10); return c; }
  function err(el, msg){ el.innerHTML = msg; el.hidden = !msg; }
  function mark(inp, bad){ inp.classList.toggle('bad', !!bad); inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); }
  function mask(e){ var p = e.split('@'); if (p.length < 2) return e; var n = p[0]; return (n.length <= 2 ? n[0] + '•' : n[0] + '•'.repeat(Math.min(6, n.length - 2)) + n[n.length - 1]) + '@' + p[1]; }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }
  function show(id){ document.querySelectorAll('.fp-st').forEach(function(s){ s.hidden = s.id !== id; }); var h = $(id).querySelector('.au-h'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } if (scrollY > 0) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); }
  function step(n){ $('vtS').dataset.step = n; }
  function send(email, purpose){
    var c = newCode();
    return sha('otp:' + email.toLowerCase() + ':' + c).then(function(h){ ss.set(KO, { email: email, h: h, code: c, purpose: purpose, exp: Date.now() + TTL, sent: Date.now(), tries: 0 }); });
  }

  var ticks = $('vtTicks');
  if (ticks) { var t = ''; for (var i = 0; i < 72; i++) { var long = i % 6 === 0; t += '<line x1="200" y1="' + (long ? 14 : 22) + '" x2="200" y2="34" transform="rotate(' + (i * 5) + ' 200 200)"' + (long ? ' class="lg"' : '') + '/>'; } ticks.innerHTML = t; }

  if ($('fpF')) {
    var F = $('fpF'), em = F.elements.email, u0 = user(), qs = new URLSearchParams(location.search);
    if (u0.email) em.value = u0.email;
    var ok = ss.get(KR);
    if (qs.get('step') === 'new' && ok && ok.t > Date.now() - TTL && u0.email && ok.email.toLowerCase() === u0.email.toLowerCase()) { step(3); $('fpWho').textContent = u0.email; show('fpN'); }
    em.addEventListener('input', function(){ if (em.classList.contains('bad') && em.checkValidity()) mark(em, false); err($('fpErr'), ''); });
    F.addEventListener('submit', function(ev){
      ev.preventDefault();
      var v = em.value.trim(); if (!v || !em.checkValidity()) { mark(em, true); em.focus(); return; }
      var u = user();
      if (!u.email) { err($('fpErr'), 'There is no account on this device yet. <a href="signup.html">Create one</a>, it only takes a minute.'); return; }
      if (u.email.toLowerCase() !== v.toLowerCase()) { err($('fpErr'), 'No account on this device uses that email. Check the spelling, or <a href="signup.html">create an account</a>.'); return; }
      $('fpGo').disabled = true; $('fpGo').firstChild.textContent = 'Sending… ';
      send(u.email, 'reset').then(function(){ step(2); setTimeout(function(){ location.href = 'enterotp.html?for=reset'; }, reduce ? 0 : 450); });
    });

    var P = $('fpP'), pw = P.elements.pw, pw2 = P.elements.pw2;
    P.elements.username.value = u0.email || '';
    $('fpEye').addEventListener('click', function(){ var s = pw.type === 'password'; pw.type = pw2.type = s ? 'text' : 'password'; this.setAttribute('aria-pressed', s); this.setAttribute('aria-label', s ? 'Hide password' : 'Show password'); });
    var R = { len: function(v){ return v.length >= 8; }, 'case': function(v){ return /[a-z]/.test(v) && /[A-Z]/.test(v); }, num: function(v){ return /\d/.test(v); }, sym: function(v){ return /[^A-Za-z0-9]/.test(v); } };
    var WORDS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    function strength(){
      var v = pw.value, n = 0;
      $('fpRules').querySelectorAll('li').forEach(function(li){ var o = R[li.dataset.r](v); li.classList.toggle('ok', o); if (o) n++; });
      var name = (user().email || '').split('@')[0].toLowerCase();
      var common = /(password|labtron|laboze|12345678|qwerty)/i.test(v) || (name.length > 3 && v.toLowerCase().indexOf(name) > -1);
      if (common) n = Math.min(n, 1);
      var s = v ? Math.max(1, n) : 0; $('fpMeter').dataset.s = s;
      $('fpMT').textContent = 'Strength: ' + (s ? WORDS[s] : '—') + (common ? ' · avoid common words or your email name' : '');
      return R.len(v) && n >= 3 && !common;
    }
    pw.addEventListener('input', function(){ var g = strength(); if (pw.classList.contains('bad') && g) mark(pw, false); if (pw2.value) mark(pw2, pw2.value !== pw.value); });
    pw2.addEventListener('input', function(){ if (pw2.classList.contains('bad')) mark(pw2, pw2.value !== pw.value); });
    var WL = ['amber', 'beaker', 'cobalt', 'delta', 'ember', 'flask', 'garnet', 'helix', 'indigo', 'jasper', 'kelvin', 'lumen', 'meteor', 'nickel', 'orbit', 'prism', 'quartz', 'ridge', 'sodium', 'tidal', 'umber', 'vortex', 'willow', 'xenon', 'yonder', 'zephyr', 'basalt', 'cedar', 'falcon', 'harbor', 'lagoon', 'maple'];
    $('fpSug').addEventListener('click', function(){
      var w = [0, 1, 2].map(function(){ var x = WL[rnd(WL.length)]; return x[0].toUpperCase() + x.slice(1); });
      var v = w.join('-') + '-' + (10 + rnd(90));
      pw.value = pw2.value = v; pw.type = pw2.type = 'text'; $('fpEye').setAttribute('aria-pressed', 'true');
      strength(); mark(pw, false); mark(pw2, false);
      L.toast('Passphrase suggested. Save it in your password manager.');
    });
    P.addEventListener('submit', function(ev){
      ev.preventDefault();
      var good = strength(), match = pw.value === pw2.value && !!pw2.value;
      mark(pw, !good); mark(pw2, !match);
      if (!good) { pw.focus(); return; } if (!match) { pw2.focus(); return; }
      var r = ss.get(KR), u = user();
      if (!r || r.t < Date.now() - TTL || !u.email) { err($('fpPErr'), 'This reset has expired. <a href="forgotpassword.html">Start again</a>.'); return; }
      $('fpSave').disabled = true;
      sha('laboze:' + u.email.toLowerCase() + ':' + pw.value).then(function(h){
        if (h === u.pw) { $('fpSave').disabled = false; err($('fpPErr'), 'That is your current password. Choose a new one.'); mark(pw, true); return; }
        u.pw = h; u.signed = false; u.changed = new Date().toISOString(); L.write(KU, u); L.write('lz3-auth-try', {});
        ss.del(KR); ss.del(KO);
        go(function(){ step(4); show('fpD'); });
        try { history.replaceState(null, '', location.pathname); } catch (e) {}
      });
    });
  }

  if ($('otF')) {
    var o = ss.get(KO), boxes = [], timer = null, qp = new URLSearchParams(location.search);
    $('otIn').innerHTML = [0, 1, 2, 3, 4, 5].map(function(i){ return '<input type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" ' + (i === 0 ? 'autocomplete="one-time-code" ' : 'autocomplete="off" ') + 'aria-label="Digit ' + (i + 1) + ' of 6">' + (i === 2 ? '<span class="ot-dash" aria-hidden="true"></span>' : ''); }).join('');
    boxes = Array.prototype.slice.call($('otIn').querySelectorAll('input'));
    function val(){ return boxes.map(function(b){ return b.value; }).join(''); }
    function fill(s){ s = (s || '').replace(/\D/g, '').slice(0, 6); boxes.forEach(function(b, i){ b.value = s[i] || ''; b.classList.toggle('on', !!b.value); }); var nx = boxes[Math.min(s.length, 5)]; nx.focus(); if (s.length === 6) $('otF').requestSubmit(); }
    boxes.forEach(function(b, i){
      b.addEventListener('input', function(){
        var d = b.value.replace(/\D/g, '');
        if (d.length > 1) { fill(val().slice(0, i) + d); return; }
        b.value = d; b.classList.toggle('on', !!d); $('otBox').classList.remove('bad'); err($('otErr'), '');
        if (d && i < 5) boxes[i + 1].focus();
        if (val().length === 6) $('otF').requestSubmit();
      });
      b.addEventListener('keydown', function(e){
        if (e.key === 'Backspace' && !b.value && i > 0) { boxes[i - 1].value = ''; boxes[i - 1].classList.remove('on'); boxes[i - 1].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowLeft' && i > 0) { boxes[i - 1].focus(); e.preventDefault(); }
        else if (e.key === 'ArrowRight' && i < 5) { boxes[i + 1].focus(); e.preventDefault(); }
      });
      b.addEventListener('paste', function(e){ var t = (e.clipboardData || window.clipboardData).getData('text'); if (t) { e.preventDefault(); fill(t); } });
      b.addEventListener('focus', function(){ b.select(); });
    });
    function paintTimer(){
      o = ss.get(KO); if (!o) return;
      var left = o.exp - Date.now(), wait = o.sent + WAIT - Date.now();
      var f = Math.max(0, left / TTL);
      $('otRc').style.strokeDashoffset = (97.4 * (1 - f)).toFixed(2);
      $('otRc').classList.toggle('low', left < 60000);
      if (left <= 0) { $('otExp').textContent = 'Code expired'; $('otGo').disabled = true; boxes.forEach(function(b){ b.disabled = true; }); }
      else { var m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000); $('otExp').textContent = 'Expires in ' + m + ':' + String(s).padStart(2, '0'); }
      var rs = $('otRs');
      if (wait > 0 && left > 0 && o.tries < MAXT) { rs.disabled = true; rs.textContent = 'Resend in ' + Math.ceil(wait / 1000) + 's'; }
      else { rs.disabled = false; rs.textContent = 'Send a new code'; }
    }
    function paintCode(){
      o = ss.get(KO);
      $('otTo').textContent = mask(o.email);
      $('otCode').textContent = o.code.slice(0, 3) + ' ' + o.code.slice(3);
      $('otChg').href = o.purpose === 'reset' ? 'forgotpassword.html' : 'enterotp.html?new=1';
      if (o.purpose !== 'reset') { $('vtS').classList.add('verify'); }
    }
    function startCode(){ step(2); paintCode(); show('otC'); paintTimer(); clearInterval(timer); timer = setInterval(paintTimer, 1000); boxes.forEach(function(b){ b.disabled = false; b.value = ''; b.classList.remove('on'); }); $('otGo').disabled = false; setTimeout(function(){ boxes[0].focus(); }, 60); }
    $('otRs').addEventListener('click', function(){ var c = ss.get(KO); if (!c) return; send(c.email, c.purpose).then(function(){ err($('otErr'), ''); $('otBox').classList.remove('bad'); startCode(); L.toast('A new code is on its way'); }); });
    $('otFill').addEventListener('click', function(){ var c = ss.get(KO); if (c) fill(c.code); });
    $('otF').addEventListener('submit', function(ev){
      ev.preventDefault();
      var c = ss.get(KO), v = val();
      if (!c) { location.href = 'forgotpassword.html'; return; }
      if (v.length < 6) { $('otBox').classList.add('bad'); err($('otErr'), 'Enter all six digits.'); boxes[v.length].focus(); return; }
      if (Date.now() > c.exp) { err($('otErr'), 'This code has expired. Send a new one.'); return; }
      if (c.tries >= MAXT) { err($('otErr'), 'Too many wrong tries. Send a new code to continue.'); return; }
      $('otGo').disabled = true;
      sha('otp:' + c.email.toLowerCase() + ':' + v).then(function(h){
        $('otGo').disabled = false;
        if (h !== c.h) {
          c.tries++; ss.set(KO, c);
          var box = $('otBox'); box.classList.remove('bad', 'shake'); void box.offsetWidth; box.classList.add('bad', 'shake');
          var left = MAXT - c.tries;
          err($('otErr'), left > 0 ? 'That code does not match. ' + left + (left === 1 ? ' try' : ' tries') + ' left.' : 'Too many wrong tries. Send a new code to continue.');
          if (left <= 0) { $('otGo').disabled = true; boxes.forEach(function(b){ b.disabled = true; }); $('otRs').disabled = false; $('otRs').textContent = 'Send a new code'; }
          else { boxes.forEach(function(b){ b.value = ''; b.classList.remove('on'); }); boxes[0].focus(); }
          return;
        }
        clearInterval(timer); ss.del(KO);
        boxes.forEach(function(b){ b.classList.add('ok'); });
        if (c.purpose === 'reset') {
          ss.set(KR, { email: c.email, t: Date.now() });
          step(3); L.toast('Code confirmed');
          setTimeout(function(){ location.href = 'forgotpassword.html?step=new'; }, reduce ? 0 : 700);
        } else {
          var u = user(); if (u.email && u.email.toLowerCase() === c.email.toLowerCase()) { u.verified = new Date().toISOString(); L.write(KU, u); }
          $('otDP').textContent = c.email + ' is confirmed for the account on this device.';
          setTimeout(function(){ go(function(){ step(4); show('otD'); }); }, reduce ? 0 : 500);
        }
      });
    });
    var SF = $('otSF'), sem = SF.elements.email;
    SF.addEventListener('submit', function(ev){
      ev.preventDefault();
      var v = sem.value.trim(); if (!v || !sem.checkValidity()) { mark(sem, true); sem.focus(); return; }
      var u = user();
      if (!u.email || u.email.toLowerCase() !== v.toLowerCase()) { err($('otSErr'), u.email ? 'No account on this device uses that email.' : 'There is no account on this device yet. <a href="signup.html">Create one</a> first.'); return; }
      send(u.email, 'verify').then(function(){ go(startCode); });
    });
    sem.addEventListener('input', function(){ mark(sem, false); err($('otSErr'), ''); });
    if (o && !qp.get('new')) startCode();
    else { var u1 = user(); if (u1.email) sem.value = u1.email; step(1); $('vtS').classList.add('verify'); show('otS'); }
  }
})();
