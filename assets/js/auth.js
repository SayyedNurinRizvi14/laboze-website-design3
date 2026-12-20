(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3;
  var KU = 'lz3-user', KT = 'lz3-auth-try';
  var user = function(){ var u = L.read(KU, {}); return u && typeof u === 'object' && !Array.isArray(u) ? u : {}; };
  var next = (function(){ var n = new URLSearchParams(location.search).get('next') || ''; return /^[a-z]+\.html(\?[\w=&%.-]*)?$/i.test(n) ? n : 'myaccount.html'; })();

  function hash(email, pw){
    var txt = 'laboze:' + email.toLowerCase() + ':' + pw;
    if (window.crypto && crypto.subtle && window.TextEncoder) return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function(b){ return Array.from(new Uint8Array(b)).map(function(x){ return x.toString(16).padStart(2, '0'); }).join(''); });
    var h = 5381; for (var i = 0; i < txt.length; i++) h = ((h << 5) + h + txt.charCodeAt(i)) >>> 0; return Promise.resolve('f' + h.toString(16));
  }
  function eye(btn, input){
    btn.addEventListener('click', function(){ var show = input.type === 'password'; input.type = show ? 'text' : 'password'; btn.setAttribute('aria-pressed', show); btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password'); input.focus(); });
  }
  function caps(input, note){
    var f = function(e){ if (e.getModifierState) note.hidden = !e.getModifierState('CapsLock'); };
    input.addEventListener('keydown', f); input.addEventListener('keyup', f); input.addEventListener('blur', function(){ note.hidden = true; });
  }
  function err(el, msg){ el.textContent = msg; el.hidden = !msg; }
  function mark(inp, bad){ inp.classList.toggle('bad', !!bad); inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); }

  var si = $('siF');
  if (si) {
    var em = si.elements.email, pw = si.elements.pw, go = $('siGo'), e = $('siErr');
    eye($('siEye'), pw); caps(pw, $('siCaps'));
    var u0 = user(); if (u0.email && !em.value) em.value = u0.email;
    if (new URLSearchParams(location.search).get('created')) err(e, ''), L.toast('Account created – you are signed in');
    var tries = function(){ var t = L.read(KT, {}); return t && typeof t === 'object' ? t : {}; };
    var lockT;
    function locked(){
      var t = tries(), left = Math.ceil(((t.until || 0) - Date.now()) / 1000);
      if (left > 0) { go.disabled = true; err(e, 'Too many attempts. Try again in ' + left + ' s.'); clearTimeout(lockT); lockT = setTimeout(locked, 1000); return true; }
      if (go.disabled) { go.disabled = false; err(e, ''); }
      return false;
    }
    locked();
    [em, pw].forEach(function(i){ i.addEventListener('input', function(){ i.classList.remove('wrong'); if (i.classList.contains('bad') && i.checkValidity()) mark(i, false); if (!locked()) err(e, ''); }); });
    si.addEventListener('submit', function(ev){
      ev.preventDefault(); if (locked()) return;
      var ok = true; [em, pw].forEach(function(i){ var b = !i.value.trim() || !i.checkValidity(); mark(i, b); if (b && ok) { ok = false; i.focus(); } }); if (!ok) return;
      var u = user();
      if (!u.email || !u.pw) { err(e, 'There is no account on this device yet. Create one first – it only takes a minute.'); return; }
      go.disabled = true; go.firstChild.textContent = 'Checking… ';
      hash(em.value.trim(), pw.value).then(function(h){
        go.disabled = false; go.firstChild.textContent = 'Sign in ';
        if (u.email.toLowerCase() === em.value.trim().toLowerCase() && u.pw === h) {
          u.signed = true; u.keep = !!si.elements.remember.checked; u.last = new Date().toISOString(); L.write(KU, u); L.write(KT, {});
          if (!u.keep) { try { sessionStorage.setItem('lz3-session', '1'); } catch (x) {} }
          L.toast('Signed in'); setTimeout(function(){ location.href = next; }, 400);
        } else {
          var t = tries(); t.n = (t.n || 0) + 1; if (t.n >= 5) { t.until = Date.now() + 30000; t.n = 0; } L.write(KT, t);
          pw.classList.add('wrong'); pw.setAttribute('aria-invalid', 'true'); pw.select();
          if (!locked()) err(e, 'Email or password does not match the account on this device.' + (t.n >= 3 ? ' ' + (5 - t.n) + ' tries left before a short pause.' : ''));
        }
      });
    });
  }
  var su = $('suF');
  if (su) {
    var F = su.elements, se = $('suErr'), reset = new URLSearchParams(location.search).get('reset') === '1', cur = user();
    eye($('suEye'), F.pw); caps(F.pw, $('suCaps'));
    if (reset && cur.email) {
      $('auT').innerHTML = 'New <em>password.</em>'; if ($('suCr')) { $('suCr').textContent = 'New password'; } $('suTag').textContent = 'Reset';
      $('suP').textContent = 'Set a new password for the account on this device. Your requests and saved items stay as they are.';
      $('suNames').hidden = true; F.name.required = false; F.email.value = cur.email; F.email.readOnly = true;
      $('suAgreeL').hidden = true; F.agree.required = false; $('suGo').firstChild.textContent = 'Save new password ';
      document.title = 'New password — Laboze';
    } else if (cur.email && cur.pw) {
      var w = $('suWarn'); w.hidden = false; w.innerHTML = 'This device already has an account for <b>' + cur.email.replace(/[<>&"]/g, '') + '</b>. Creating a new one replaces it here. <a href="signin.html">Sign in instead</a>';
    }
    if (!reset && cur.name && !F.name.value) { F.name.value = cur.name; F.org.value = cur.org || ''; F.email.value = cur.email || ''; }
    var R = { len: function(v){ return v.length >= 8; }, 'case': function(v){ return /[a-z]/.test(v) && /[A-Z]/.test(v); }, num: function(v){ return /\d/.test(v); }, sym: function(v){ return /[^A-Za-z0-9]/.test(v); } };
    var WORDS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    function strength(){
      var v = F.pw.value, n = 0;
      $('suRules').querySelectorAll('li').forEach(function(li){ var ok = R[li.dataset.r](v); li.classList.toggle('ok', ok); if (ok) n++; });
      if (v.length >= 14 && n >= 3) n = 4;
      var common = /(password|labtron|laboze|12345678|qwerty)/i.test(v); if (common) n = Math.min(n, 1);
      var s = v ? Math.max(1, n) : 0; $('suMeter').dataset.s = s; $('suMT').textContent = 'Strength: ' + (s ? WORDS[s] : '—') + (common ? ' · avoid common words like the company name' : '');
      return R.len(v) && n >= 3;
    }
    F.pw.addEventListener('input', function(){ strength(); if (F.pw.classList.contains('bad') && strength()) mark(F.pw, false); if (F.pw2.value) mark(F.pw2, F.pw2.value !== F.pw.value); });
    F.pw2.addEventListener('input', function(){ if (F.pw2.classList.contains('bad')) mark(F.pw2, F.pw2.value !== F.pw.value); });
    ['name', 'email'].forEach(function(k){ F[k].addEventListener('input', function(){ if (F[k].classList.contains('bad') && F[k].checkValidity()) mark(F[k], false); }); });
    su.addEventListener('submit', function(ev){
      ev.preventDefault(); err(se, '');
      var first = null, chk = function(el, bad){ mark(el, bad); if (bad && !first) first = el; };
      if (!reset) chk(F.name, !F.name.value.trim());
      chk(F.email, !F.email.value.trim() || !F.email.checkValidity());
      chk(F.pw, !strength());
      chk(F.pw2, !F.pw2.value || F.pw2.value !== F.pw.value);
      if (first) { first.focus(); return; }
      if (!reset && !F.agree.checked) { err(se, 'Please agree to the terms to create your account.'); F.agree.focus(); return; }
      var go = $('suGo'); go.disabled = true; go.firstChild.textContent = 'Saving… ';
      hash(F.email.value.trim(), F.pw.value).then(function(h){
        var u = reset ? user() : (user().email && user().email.toLowerCase() === F.email.value.trim().toLowerCase() ? user() : {});
        if (!reset) { u.name = F.name.value.trim(); u.org = F.org.value.trim(); u.email = F.email.value.trim(); u.created = new Date().toISOString(); }
        u.pw = h; u.signed = true; u.keep = true; u.last = new Date().toISOString();
        L.write(KU, u); L.write(KT, {});
        L.toast(reset ? 'New password saved' : 'Account created');
        setTimeout(function(){ location.href = next; }, 500);
      });
    });
  }
  window.LZ3AUTH = { hash: hash, eye: eye, caps: caps, err: err, mark: mark, user: user, next: next };
})();
