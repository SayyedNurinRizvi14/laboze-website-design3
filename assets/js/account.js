(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), by = {}; P.forEach(function(p){ by[p.code] = p; });
  var IMG = function(c){ return by[c] ? 'assets/img/products/' + by[c].img + '.webp' : ''; };
  var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var KEYS = ['lz3-user', 'lz3-enq', 'lz3-notes', 'lz3-later', 'lz3-cmp', 'lz3-recent', 'lz3-recentq', 'lz3-requests', 'lz3-log', 'lz3-plan', 'lz3-prefs', 'lz3-draft', 'lz3-fb', 'lz3-sub-view', 'lz3-ref'];
  var LABEL = { 'lz3-user': 'Profile', 'lz3-enq': 'Enquiry list', 'lz3-notes': 'Notes on list items', 'lz3-later': 'Saved for later', 'lz3-cmp': 'Comparison', 'lz3-recent': 'Recently viewed', 'lz3-recentq': 'Recent searches', 'lz3-requests': 'Quotation requests', 'lz3-log': 'Request activity', 'lz3-plan': 'Lab plan', 'lz3-prefs': 'Preferences', 'lz3-draft': 'Quote form draft', 'lz3-fb': 'Feedback answers', 'lz3-sub-view': 'View choice', 'lz3-ref': 'Current reference' };
  var arr = function(k){ var v = L.read(k, []); return Array.isArray(v) ? v : []; };
  var obj = function(k){ var v = L.read(k, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; };
  var user = function(){ return obj('lz3-user'); };
  var reqs = function(){ return arr('lz3-requests').filter(function(r){ return r && r.ref; }); };
  var itemsOf = function(r){ return Array.isArray(r.items) ? r.items : (r.item && by[r.item] ? [{ code: r.item, name: by[r.item].name, q: +r.qty || 1 }] : []); };
  var fmt = function(iso){ var d = new Date(iso); return isNaN(d) ? '—' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); };

  function head(){
    var u = user(), n = (u.name || '').trim();
    $('acName').textContent = n ? n.split(' ')[0] + '.' : 'there.';
    $('acAv').textContent = n ? n.split(/\s+/).map(function(w){ return w[0]; }).slice(0, 2).join('').toUpperCase() : 'G';
    $('acKind').textContent = u.signed ? 'Signed in on this device' : n ? 'Profile on this device' : 'Guest on this device';
    $('acSub').textContent = n || u.email ? [u.org, u.email].filter(Boolean).join(' · ') || 'Your details are ready for every request.' : 'You can use everything without an account. Create one to keep your details ready for every request.';
    $('acHc').innerHTML = u.signed ? '<button type="button" class="btn ghost" id="acOut">Sign out</button>' : '<a class="btn" href="signup.html">Create account ' + ARR + '</a><a class="btn ghost" href="signin.html">Sign in</a>';
    var o = $('acOut'); if (o) o.addEventListener('click', function(){ var x = user(); delete x.signed; L.write('lz3-user', x); L.toast('Signed out on this device'); all(); });
  }
  function counts(){
    var e = L.enq(), rq = reqs();
    return { req: rq.length, open: rq.filter(function(r){ return !r.withdrawn; }).length, enq: Object.keys(e).length, units: Object.keys(e).reduce(function(a, k){ return a + (+e[k] || 0); }, 0), later: arr('lz3-later').length, cmp: arr('lz3-cmp').length, recent: arr('lz3-recent').length };
  }
  function overview(){
    var c = counts();
    var T = [['Requests sent', c.req, 'orderdetails.html', c.open + ' awaiting the team'], ['On enquiry list', c.enq, 'addtocart.html', c.units + ' units'], ['Saved for later', c.later, '#saved', 'Move back any time'], ['In comparison', c.cmp, 'compare.html', 'Up to 3 instruments']];
    $('tiles').innerHTML = T.map(function(t, i){ return '<a class="tile" href="' + t[2] + '" style="--i:' + i + '"' + (t[2][0] === '#' ? ' data-t="saved"' : '') + '><span class="mono">' + t[0] + '</span><b data-n="' + t[1] + '">0</b><small>' + t[3] + '</small>' + ARR + '</a>'; }).join('');
    $('tiles').querySelectorAll('b[data-n]').forEach(function(b){ var n = +b.dataset.n; if (reduce || !n) { b.textContent = n; return; } var t0 = performance.now(); (function s(t){ var p = Math.min(1, (t - t0) / 700); b.textContent = Math.round(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(s); })(t0); });
    var r = reqs()[0];
    $('ovReq').innerHTML = r ? '<a class="lr" href="orderdetails.html?ref=' + encodeURIComponent(r.ref) + '"><span class="mono">' + esc(r.ref) + ' · ' + fmt(r.date) + '</span><b>' + (itemsOf(r).length ? esc(itemsOf(r)[0].name) + (itemsOf(r).length > 1 ? ' +' + (itemsOf(r).length - 1) + ' more' : '') : 'General enquiry') + '</b><small class="' + (r.withdrawn ? 'wd' : '') + '">' + (r.withdrawn ? 'Withdrawn' : 'Sent · awaiting the team') + '</small>' + ARR + '</a>' : '<p class="ov-e">No requests yet. <a href="addtocart.html">Start from your enquiry list</a>.</p>';
    $('nR').textContent = c.req || ''; $('nS').textContent = (c.later + c.cmp) || '';
  }
  var rf = 'all';
  function requests(){
    var l = reqs().filter(function(r){ return rf === 'all' || (rf === 'wd' ? r.withdrawn : !r.withdrawn); });
    $('rqE').hidden = !!reqs().length;
    $('rqB').innerHTML = l.map(function(r){ var it = itemsOf(r), u = it.reduce(function(a, x){ return a + (+x.q || 0); }, 0); return '<tr><th scope="row"><a class="t-code" href="orderdetails.html?ref=' + encodeURIComponent(r.ref) + '">' + esc(r.ref) + '</a></th><td>' + fmt(r.date) + '</td><td><span class="rq-th">' + it.slice(0, 3).map(function(x){ return '<img src="' + IMG(x.code) + '" alt="' + esc(x.name) + '">'; }).join('') + (it.length ? '' : '<em>General enquiry</em>') + '</span></td><td class="n">' + (u || '—') + '</td><td><span class="pill' + (r.withdrawn ? ' wd' : '') + '">' + (r.withdrawn ? 'Withdrawn' : 'Sent') + '</span></td><td class="t-a"><a class="t-add" href="orderdetails.html?ref=' + encodeURIComponent(r.ref) + '">Open</a></td></tr>'; }).join('') || '<tr><td colspan="6" class="rq-none">Nothing in this filter.</td></tr>';
  }
  $('rqF').addEventListener('click', function(e){ var b = e.target.closest('[data-f]'); if (!b) return; rf = b.dataset.f; $('rqF').querySelectorAll('[data-f]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); requests(); });

  var pf = $('prF');
  function profile(){
    var u = user();
    ['name', 'org', 'email', 'phone', 'city'].forEach(function(k){ pf.elements[k].value = u[k] || ''; });
    pf.querySelectorAll('input[name=lab]').forEach(function(r){ r.checked = r.value === u.lab; });
  }
  pf.addEventListener('submit', function(e){
    e.preventDefault();
    var bad = ['email', 'phone'].map(function(k){ return pf.elements[k]; }).find(function(x){ return !x.checkValidity(); });
    ['email', 'phone'].forEach(function(k){ pf.elements[k].classList.toggle('bad', !pf.elements[k].checkValidity()); });
    if (bad) { bad.focus(); return; }
    var u = user(); ['name', 'org', 'email', 'phone', 'city'].forEach(function(k){ u[k] = pf.elements[k].value.trim(); });
    var lab = pf.querySelector('input[name=lab]:checked'); u.lab = lab ? lab.value : '';
    L.write('lz3-user', u); $('prS').textContent = 'Saved · the quote form will use these details'; L.toast('Profile saved'); head();
  });

  function saved(){
    var e = L.enq(), later = arr('lz3-later'), cmp = arr('lz3-cmp'), rec = arr('lz3-recent');
    var grp = function(t, link, codes, extra){ codes = codes.filter(function(c){ return by[c]; }); return '<section class="sv-g"><div class="sv-h"><h3 class="mono">' + t + ' <small>' + codes.length + '</small></h3>' + (codes.length ? '<a href="' + link + '">Open ' + ARR + '</a>' : '') + '</div>' + (codes.length ? '<ul>' + codes.map(function(c){ return '<li><a href="description.html?p=' + c + '"><img src="' + IMG(c) + '" alt=""><span><b class="mono">' + c + '</b>' + esc(by[c].name) + '</span>' + (extra ? extra(c) : '') + '</a></li>'; }).join('') + '</ul>' : '<p class="sv-e">Nothing here yet.</p>') + '</section>'; };
    $('sv').innerHTML = grp('Enquiry list', 'addtocart.html', Object.keys(e), function(c){ return '<em class="mono">× ' + e[c] + '</em>'; }) + grp('Saved for later', 'addtocart.html', later) + grp('Comparison', 'compare.html?p=' + cmp.join(','), cmp) + grp('Recently viewed', 'allproduct.html', rec);
  }

  var DEF = { intro: true, kinetic: true, table: false, recent: true };
  function prefs(){ var p = obj('lz3-prefs'); document.querySelectorAll('[data-pref]').forEach(function(i){ var k = i.dataset.pref; i.checked = k in p ? !!p[k] : DEF[k]; }); }
  document.querySelectorAll('[data-pref]').forEach(function(i){ i.addEventListener('change', function(){ var p = obj('lz3-prefs'); p[i.dataset.pref] = i.checked; L.write('lz3-prefs', p); if (i.dataset.pref === 'recent' && !i.checked) L.write('lz3-recentq', []); L.toast('Preference saved'); }); });

  function data(){
    $('dt').innerHTML = KEYS.map(function(k){ var raw = null; try { raw = localStorage.getItem(k); } catch (e) {} if (raw == null || raw === 'null' || raw === '[]' || raw === '{}' || raw === '""') return ''; return '<li><span>' + LABEL[k] + '</span><b class="mono">' + (raw.length < 1024 ? raw.length + ' B' : (raw.length / 1024).toFixed(1) + ' KB') + '</b></li>'; }).join('') || '<li class="dt-e">Nothing is stored in this browser.</li>';
  }
  $('dtDl').addEventListener('click', function(){
    var out = { exported: new Date().toISOString(), site: 'Laboze' }; KEYS.forEach(function(k){ var v = L.read(k, null); if (v != null && !(Array.isArray(v) && !v.length)) out[LABEL[k]] = v; });
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })); a.download = 'laboze-my-data.json';
    document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500); L.toast('Your data downloaded');
  });
  $('dtClr').addEventListener('click', function(){ $('acCf').showModal(); });
  $('acNo').addEventListener('click', function(){ $('acCf').close(); });
  $('acCf').addEventListener('click', function(e){ if (e.target === $('acCf')) $('acCf').close(); });
  $('acYes').addEventListener('click', function(){ KEYS.forEach(function(k){ try { localStorage.removeItem(k); } catch (e) {} }); L.paint(); $('acCf').close(); L.toast('Everything cleared from this browser'); all(); });

  var TABS = ['overview', 'requests', 'profile', 'saved', 'prefs', 'data'];
  function tab(t, focus){
    if (TABS.indexOf(t) < 0) t = 'overview';
    var fn = function(){
      if (t === 'data') data(); else if (t === 'saved') saved(); else if (t === 'overview') overview(); else if (t === 'requests') requests();
      document.querySelectorAll('.pn').forEach(function(p){ p.hidden = p.dataset.p !== t; });
      var on = null; $('acNav').querySelectorAll('a').forEach(function(a){ var m = a.dataset.t === t; if (m) { a.setAttribute('aria-current', 'page'); on = a; } else a.removeAttribute('aria-current'); });
      if (on) { $('acBar').style.setProperty('--y', on.offsetTop + 'px'); $('acBar').style.setProperty('--x', on.offsetLeft + 'px'); $('acBar').style.setProperty('--h', on.offsetHeight + 'px'); $('acBar').style.setProperty('--w', on.offsetWidth + 'px'); }
    };
    if (document.startViewTransition && !reduce && focus) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn();
    if (focus) { var h = document.querySelector('#p-' + t + ' .pn-h'); if (h) { h.tabIndex = -1; setTimeout(function(){ h.focus({ preventScroll: true }); }, 60); } }
  }
  document.addEventListener('click', function(e){ var a = e.target.closest('a[data-t]'); if (!a) return; e.preventDefault(); history.replaceState(null, '', '#' + a.dataset.t); tab(a.dataset.t, true); });
  addEventListener('hashchange', function(){ tab(location.hash.slice(1), true); });
  addEventListener('resize', function(){ tab(location.hash.slice(1) || 'overview'); });

  function all(){ head(); overview(); requests(); profile(); saved(); prefs(); data(); }
  all(); tab(location.hash.slice(1) || 'overview');
})();
