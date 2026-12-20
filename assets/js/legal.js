(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var pad = function(n){ return String(n).padStart(2, '0'); };

  var secs = Array.prototype.slice.call(document.querySelectorAll('.lg-sec'));
  secs.forEach(function(s, i){ var h = s.querySelector('h2'); h.insertAdjacentHTML('afterbegin', '<span class="mono">' + pad(i + 1) + '</span>'); s.setAttribute('aria-labelledby', s.id + 'H'); h.id = s.id + 'H'; });
  $('lgToc').innerHTML = secs.map(function(s, i){ return '<li><a href="#' + s.id + '"><span class="mono">' + pad(i + 1) + '</span>' + esc(s.querySelector('h2').lastChild.textContent) + '</a></li>'; }).join('');
  var words = $('lgBody').textContent.trim().split(/\s+/).length;
  $('lgMin').textContent = Math.max(1, Math.round(words / 200)) + ' min';
  var links = $('lgToc').querySelectorAll('a');
  function spy(){
    var mid = innerHeight * .35, k = -1;
    secs.forEach(function(s, j){ if (s.getBoundingClientRect().top < mid) k = j; });
    links.forEach(function(a, j){ if (j === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); a.parentNode.classList.toggle('past', j < k); });
    var r = $('lgBody').getBoundingClientRect(), f = Math.min(1, Math.max(0, (mid - r.top) / r.height));
    $('lgProg').style.transform = 'scaleY(' + f.toFixed(3) + ')';
  }
  addEventListener('scroll', spy, { passive: true }); addEventListener('resize', spy);
  $('lgPrint').addEventListener('click', function(){ document.querySelectorAll('details').forEach(function(d){ d.open = true; }); window.print(); });
  spy();

  var tm = document.querySelector('.tm');
  if (tm) tm.addEventListener('click', function(e){
    var b = e.target.closest('[data-m]'); if (!b) return;
    var f = function(){ document.body.classList.toggle('lg-short-mode', b.dataset.m === 'short'); tm.querySelectorAll('[data-m]').forEach(function(x){ x.setAttribute('aria-pressed', x === b); }); };
    if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(f); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else f();
    spy();
  });

  if (!$('dvG')) return;
  var G = [
    ['Enquiries and quotes', 'For your quote requests', ['lz3-enq', 'lz3-notes', 'lz3-later', 'lz3-draft', 'lz3-requests', 'lz3-ref', 'lz3-log', 'lz3-plan']],
    ['Account', 'Your profile and sign-in', ['lz3-user', 'lz3-auth-try', 'lz3-session', 'lz3-otp', 'lz3-reset-ok']],
    ['Messages and applications', 'Copies of what you sent', ['lz3-messages', 'lz3-applications', 'lz3-job-alert']],
    ['Reading and browsing', 'Saved notes, searches and picks', ['lz3-saved', 'lz3-read', 'lz3-check-', 'lz3-recent', 'lz3-recentq', 'lz3-cmp', 'lz3-catpick']],
    ['Preferences and feedback', 'How the site looks and works for you', ['lz3-prefs', 'lz3-read-size', 'lz3-gal-cols', 'lz3-sub-view', 'lz3-fb', 'lz3-fb-faq', 'lz3-intro']]
  ];
  var NAME = { 'lz3-enq': 'Enquiry list', 'lz3-notes': 'Notes on enquiry items', 'lz3-later': 'Saved for later', 'lz3-draft': 'Quote form draft', 'lz3-requests': 'Requests sent from this device', 'lz3-ref': 'Latest request reference', 'lz3-log': 'Request activity', 'lz3-plan': 'Lab plan', 'lz3-user': 'Account profile', 'lz3-auth-try': 'Sign-in attempts', 'lz3-session': 'Current session', 'lz3-otp': 'Pending verification code', 'lz3-reset-ok': 'Password reset in progress', 'lz3-messages': 'Contact messages', 'lz3-applications': 'Job applications', 'lz3-job-alert': 'Job alert', 'lz3-saved': 'Saved lab notes', 'lz3-read': 'Lab notes you have read', 'lz3-check-': 'Checklist ticks', 'lz3-recent': 'Recently viewed products', 'lz3-recentq': 'Recent searches', 'lz3-cmp': 'Compare picks', 'lz3-catpick': 'Custom catalog', 'lz3-prefs': 'Display preferences', 'lz3-read-size': 'Text size', 'lz3-gal-cols': 'Gallery grid size', 'lz3-sub-view': 'List or grid view', 'lz3-fb': 'Feedback answers', 'lz3-fb-faq': 'FAQ feedback', 'lz3-intro': 'Intro already shown' };
  function all(){
    var out = [];
    [['local', localStorage], ['tab', sessionStorage]].forEach(function(st){
      try { for (var i = 0; i < st[1].length; i++) { var k = st[1].key(i); if (k && k.indexOf('lz3-') === 0) out.push({ k: k, where: st[0], v: st[1].getItem(k) }); } } catch (e) {}
    });
    return out;
  }
  function group(k){ for (var i = 0; i < G.length; i++) { if (G[i][2].some(function(p){ return p.slice(-1) === '-' ? k.indexOf(p) === 0 : k === p; })) return i; } return G.length; }
  function label(k){ if (NAME[k]) return NAME[k]; if (k.indexOf('lz3-check-') === 0) return 'Checklist: ' + k.slice(10).replace(/-/g, ' '); return k.replace('lz3-', '').replace(/-/g, ' '); }
  function count(v){ try { var j = JSON.parse(v); if (Array.isArray(j)) return j.length + (j.length === 1 ? ' entry' : ' entries'); if (j && typeof j === 'object') { var n = Object.keys(j).length; return n + (n === 1 ? ' field' : ' fields'); } } catch (e) {} return 'Value'; }
  function size(n){ return n < 1024 ? [n, 'bytes'] : [(n / 1024).toFixed(1), 'KB']; }
  function preview(it){
    if (it.k === 'lz3-user') { try { var u = JSON.parse(it.v); return ['name', 'org', 'email', 'phone', 'city'].filter(function(f){ return u[f]; }).map(function(f){ return u[f]; }).join(' · ') + (u.pw ? ' · password scrambled' : ''); } catch (e) {} }
    if (it.k === 'lz3-otp') return 'Code waiting to be confirmed, kept in this tab only';
    var s = it.v.length > 90 ? it.v.slice(0, 90) + '…' : it.v; return s;
  }
  function paint(){
    var items = all(), tot = 0, bins = G.map(function(){ return []; }).concat([[]]);
    items.forEach(function(it){ tot += it.k.length + it.v.length; bins[group(it.k)].push(it); });
    $('dvN').textContent = items.length;
    var sz = size(tot * 2); $('dvS').textContent = sz[0]; $('dvU').textContent = sz[1];
    $('dvE').hidden = items.length > 0;
    $('dvAll').disabled = $('dvDl').disabled = !items.length;
    $('dvG').innerHTML = bins.map(function(b, gi){
      var g = G[gi] || ['Other', 'Other Laboze items', []];
      return '<article class="dvc' + (b.length ? '' : ' empty') + '"><header><b class="mono">' + pad(gi + 1) + '</b><h3>' + g[0] + '</h3><p>' + g[1] + '</p><span class="dvc-n mono">' + b.length + '</span></header>' +
        (b.length ? '<ul>' + b.map(function(it){ return '<li><div><b>' + esc(label(it.k)) + '</b><small class="mono">' + count(it.v) + (it.where === 'tab' ? ' · this tab only' : '') + '</small><code>' + esc(preview(it)) + '</code></div><button type="button" class="dv-x" data-k="' + esc(it.k) + '" data-w="' + it.where + '" aria-label="Delete ' + esc(label(it.k)) + '">Delete</button></li>'; }).join('') + '</ul><button type="button" class="dvc-del" data-g="' + gi + '">Delete this group</button>' : '<p class="dvc-e">Nothing stored</p>') + '</article>';
    }).filter(function(h, i){ return i < G.length || bins[G.length].length; }).join('');
  }
  var pend = null;
  function ask(title, body, fn){ pend = fn; $('dvDT').textContent = title; $('dvDP').textContent = body; $('dvDlg').showModal(); }
  $('dvDlg').addEventListener('close', function(){ if ($('dvDlg').returnValue === 'yes' && pend) pend(); pend = null; $('dvDlg').returnValue = ''; });
  function del(list){ list.forEach(function(it){ try { (it.where === 'tab' ? sessionStorage : localStorage).removeItem(it.k); } catch (e) {} }); if (L.paint) L.paint(); paint(); }
  $('dvG').addEventListener('click', function(e){
    var x = e.target.closest('.dv-x');
    if (x) { var it = { k: x.dataset.k, where: x.dataset.w }; ask('Delete “' + label(it.k) + '”?', 'This removes it from this browser. It cannot be undone.', function(){ del([it]); L.toast(label(it.k) + ' deleted'); }); return; }
    var g = e.target.closest('.dvc-del');
    if (g) { var gi = +g.dataset.g, its = all().filter(function(it){ return group(it.k) === gi; }), nm = (G[gi] || ['Other'])[0]; ask('Delete ' + nm.toLowerCase() + '?', its.length + ' item' + (its.length === 1 ? '' : 's') + ' will be removed from this browser. This cannot be undone.', function(){ del(its); L.toast(nm + ' deleted'); }); }
  });
  $('dvAll').addEventListener('click', function(){ var its = all(); ask('Delete everything?', 'All ' + its.length + ' Laboze items in this browser will be removed, including your account on this device. This cannot be undone.', function(){ del(its); L.toast('Everything deleted from this browser'); }); });
  $('dvDl').addEventListener('click', function(){
    var out = { exported: new Date().toISOString(), site: 'Laboze', items: {} };
    all().forEach(function(it){ var v = it.v; try { v = JSON.parse(v); } catch (e) {} if (it.k === 'lz3-otp' && v && v.code) { v = Object.assign({}, v); delete v.code; } out.items[it.k] = { label: label(it.k), storage: it.where === 'tab' ? 'this tab' : 'this browser', value: v }; });
    var b = new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' }), a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = 'laboze-my-data.json'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
    L.toast('Your data file is downloading');
  });
  addEventListener('storage', paint);
  paint();
})();
