(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent), G = JSON.parse($('gd').textContent);
  var IMG = function(p){ return 'assets/img/products/' + p.img + '.webp'; };
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var ARR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var FAM = { sh: 'Laboratory shakers', st: 'Magnetic stirrers', us: 'Ultrasonic cleaners' };
  var FN = { heat: 'Heating', temp: 'Temperature control', dig: 'Digital control' };
  var TYPES = [['all', 'All'], ['prod', 'Products'], ['fam', 'Families'], ['sub', 'Subcategories'], ['sec', 'Lab sections'], ['guide', 'Guides'], ['page', 'Pages']];
  var TN = { prod: 'Product', fam: 'Family', sub: 'Subcategory', sec: 'Lab section', guide: 'Guide', page: 'Page' };

  var IDX = [];
  P.forEach(function(p){ IDX.push({ t: 'prod', id: p.code, title: p.name, sub: p.code + ' · ' + FAM[p.fam], body: p.spec.map(function(s){ return s.join(' '); }).join(' · ') + (p.fn.length ? ' · ' + p.fn.map(function(f){ return FN[f]; }).join(' · ') : ''), href: 'description.html?p=' + p.code, p: p, kw: 'instrument ' + (p.fam === 'sh' ? 'shaker shaking' : p.fam === 'st' ? 'stirrer stirring magnetic' : 'ultrasonic cleaner cleaning bath sonicator') }); });
  [['sh', 'Laboratory shakers', 'Controlled motion for culturing, mixing, extraction and staining.', 'shaker orbital linear incubator'], ['st', 'Magnetic stirrers', 'Magnetic stirring for solutions, media and titration, with hotplate models.', 'stirrer hotplate heating'], ['us', 'Ultrasonic cleaners', 'Ultrasonic cleaning for glassware, instruments and parts, plus degassing.', 'ultrasonic cleaning bath degassing sonicator']].forEach(function(f){ IDX.push({ t: 'fam', id: f[0], title: f[1], sub: P.filter(function(p){ return p.fam === f[0]; }).length + ' models', body: f[2], href: 'category.html?f=' + f[0], kw: f[3] }); });
  [['open-shakers', 'Open-platform shakers', 'Orbital, linear and 3D motion on an open platform, at room temperature.'], ['incubator-shakers', 'Incubator shakers', 'Shaking inside a temperature-controlled chamber for culture work.'], ['magnetic-stirrers', 'Magnetic stirrers', 'Room-temperature stirring for buffers and larger volumes.'], ['hotplate-stirrers', 'Hotplate stirrers', 'Stirring and heating together on one plate.'], ['benchtop-ultrasonic', 'Benchtop ultrasonic cleaners', 'Single-tank baths for glassware, small parts and degassing.'], ['multitank-ultrasonic', 'Multi-tank systems', 'Clean, rinse and dry in sequence for higher throughput.']].forEach(function(s){ IDX.push({ t: 'sub', id: s[0], title: s[1], sub: 'Subcategory', body: s[2], href: 'subcategory.html?s=' + s[0], kw: '' }); });
  [['culture', 'Culture and incubation', 'Shaking with steady temperature for cultures and flask work.'], ['gentle', 'Gentle mixing', 'Slow tilting motion for gels, membranes and delicate samples.'], ['heat', 'Mixing and heating', 'Stir and heat together for dissolving, media and reactions.'], ['prep', 'Solution preparation', 'Reliable stirring for buffers and larger volumes at room temperature.'], ['clean', 'Cleaning and degassing', 'Ultrasonic baths for glassware, small parts and solvent degassing.'], ['wash', 'High-throughput cleaning', 'Multi-tank systems that clean, rinse and dry in sequence.']].forEach(function(s){ IDX.push({ t: 'sec', id: s[0], title: s[1], sub: 'Lab section', body: s[2], href: 'section.html?z=' + s[0], kw: 'lab area zone' }); });
  G.forEach(function(g){ IDX.push({ t: 'guide', id: g.s, title: g.t, sub: g.c, body: g.x, href: 'blogdetails.html?a=' + g.s, kw: 'article guide insight' }); });
  [['All products', 'allproduct.html', 'Every model on one sheet, with filters and a specification table.', 'catalogue list'], ['Compare instruments', 'compare.html', 'Put up to three instruments side by side.', 'comparison versus'], ['Enquiry list', 'addtocart.html', 'The instruments you have added for a quotation.', 'cart basket quote'], ['Request a quote', 'checkout.html', 'Send your enquiry list as one request.', 'checkout quotation price'], ['About us', 'aboutus.html', 'Who we are and how we work.', 'company'], ['Contact us', 'contactus.html', 'Phone, email and office address.', 'phone email address office'], ['Frequently asked questions', 'faq.html', 'Answers about quotes, delivery and support.', 'faq help'], ['Careers', 'career.html', 'Open roles at Laboze.', 'jobs'], ['Gallery', 'gallery.html', 'Instruments and labs in pictures.', 'photos images'], ['All catalogues', 'allcatalog.html', 'Download product catalogues.', 'pdf brochure catalog'], ['Insights', 'blog.html', 'Guides and articles for lab teams.', 'blog articles'], ['Sign in', 'signin.html', 'Access your account.', 'login'], ['Create account', 'signup.html', 'Register for an account.', 'register'], ['My account', 'myaccount.html', 'Your details and enquiry history.', 'profile'], ['Privacy policy', 'privacypolicy.html', 'How we handle your data.', 'privacy data'], ['Terms and conditions', 'termsandconditions.html', 'Terms of use.', 'terms legal'], ['Sitemap', 'sitemap.html', 'Every page in one list.', 'site map']].forEach(function(p){ IDX.push({ t: 'page', id: p[1], title: p[0], sub: 'Page', body: p[2], href: p[1], kw: p[3] }); });
  IDX.forEach(function(it){ it.hay = (it.id + ' ' + it.title + ' ' + it.sub + ' ' + it.body + ' ' + it.kw).toLowerCase(); it.words = it.hay.split(/[^a-z0-9.-]+/).filter(function(w){ return w.length > 2; }); });
  var VOCAB = []; IDX.forEach(function(it){ it.words.forEach(function(w){ if (!/\d/.test(w) && VOCAB.indexOf(w) < 0) VOCAB.push(w); }); });

  function lev(a, b){
    if (Math.abs(a.length - b.length) > 2) return 9;
    var d = []; for (var i = 0; i <= a.length; i++) { d[i] = [i]; } for (var j = 0; j <= b.length; j++) d[0][j] = j;
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  var UNIT = { rpm: 'rpm', khz: 'kHz', w: 'W', l: 'L', mm: 'mm', c: '°C', '°c': '°C' };
  function specQuery(q){
    var m = q.replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*(rpm|khz|w|l|mm|°c|c)\b/i); if (!m) return null;
    var v = +m[1], u = m[2].toLowerCase(); if (u === 'c') u = '°c';
    var label = UNIT[u], hits = [];
    P.forEach(function(p){
      p.spec.forEach(function(s){
        if (/±|accuracy|resolution/i.test(s[0] + s[1])) return;
        var t = s[1].replace(/,/g, ''), mm = t.match(/(rpm|kHz|W|L|mm|°C)\s*$/i); if (!mm || mm[1].toLowerCase() !== u.replace('°c', '°c') && !(u === '°c' && mm[1] === '°C')) return;
        var ns = (t.match(/\d+(\.\d+)?/g) || []).map(Number); if (!ns.length) return;
        var lo = Math.min.apply(null, ns), hi = Math.max.apply(null, ns), ok = ns.length > 1 ? v >= lo && v <= hi : (u === 'khz' || u === 'w' || u === 'mm' ? v === hi : v <= hi);
        if (ok && !hits.some(function(h){ return h.p === p; })) hits.push({ p: p, s: s });
      });
    });
    return { v: v, u: label, hits: hits };
  }
  function search(q){
    var t = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!t.length) return [];
    var out = [];
    IDX.forEach(function(it){
      var sc = 0, ok = true;
      t.forEach(function(w){
        var s = 0;
        if (it.id.toLowerCase() === w) s = 100;
        else if (it.title.toLowerCase().indexOf(w) === 0) s = 30;
        else if (it.title.toLowerCase().indexOf(w) > -1) s = 20;
        else if (it.sub.toLowerCase().indexOf(w) > -1) s = 12;
        else if (it.hay.indexOf(w) > -1) s = 8;
        else if (w.length > 3 && it.words.some(function(x){ return lev(w, x.slice(0, w.length + 1)) <= 1 || lev(w, x) <= 1; })) s = 4;
        if (!s) ok = false; sc += s;
      });
      if (ok) out.push({ it: it, s: sc + (it.t === 'prod' ? 2 : 0) });
    });
    return out.sort(function(a, b){ return b.s - a.s; });
  }
  function dym(q){
    var changed = false, fixed = q.toLowerCase().split(/\s+/).map(function(w){
      if (w.length < 4 || VOCAB.indexOf(w) > -1 || /\d/.test(w)) return w;
      var best = null, bd = 3; VOCAB.forEach(function(v){ var d = lev(w, v); if (d < bd) { bd = d; best = v; } });
      if (best && bd <= 2) { changed = true; return best; } return w;
    }).join(' ');
    return changed ? fixed : null;
  }
  function hl(txt, q){
    var t = q.toLowerCase().split(/\s+/).filter(function(w){ return w.length > 1; }).map(function(w){ return w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
    if (!t.length) return esc(txt);
    return esc(txt).replace(new RegExp('(' + t.join('|') + ')', 'gi'), '<mark>$1</mark>');
  }

  var q = $('srQ'), tab = 'all', sort = 'best', sel = -1, last = '';
  var REC = 'lz3-recentq';
  q.value = (new URLSearchParams(location.search).get('q') || '').slice(0, 80);

  function remember(v){ if ((function(){ try { var x = JSON.parse(localStorage.getItem('lz3-prefs')); return x && typeof x === 'object' ? x : {}; } catch (e) { return {}; } })().recent === false) return; v = v.trim(); if (v.length < 2) return; var r = L.read(REC, []); if (!Array.isArray(r)) r = []; r = [v].concat(r.filter(function(x){ return x.toLowerCase() !== v.toLowerCase(); })).slice(0, 6); L.write(REC, r); }
  function chips(){
    var r = L.read(REC, []); if (!Array.isArray(r)) r = [];
    var pop = ['Hotplate stirrer', '1500 rpm', '40 kHz', 'Shaker', 'BZMS-501', 'Degassing'];
    $('srChips').innerHTML = (r.length ? '<div><span class="mono">Recent</span>' + r.map(function(x){ return '<button type="button" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '<button type="button" class="clr" data-clr>Clear</button></div>' : '') + '<div><span class="mono">Popular</span>' + pop.map(function(x){ return '<button type="button" data-q="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>';
  }
  $('srChips').addEventListener('click', function(e){
    if (e.target.closest('[data-clr]')) { L.write(REC, []); chips(); return; }
    var b = e.target.closest('[data-q]'); if (!b) return; q.value = b.dataset.q; run(true); remember(q.value); chips();
  });

  function row(r, i, qq){
    var it = r.it;
    if (it.t === 'prod') {
      var p = it.p, on = L.has(p.code);
      return '<li class="hit prod" data-i="' + i + '"><a href="' + it.href + '"><img src="' + IMG(p) + '" alt="" loading="lazy"><span class="hit-tx"><span class="mono">' + TN.prod + ' · ' + hl(p.code, qq) + ' · ' + FAM[p.fam] + '</span><b>' + hl(it.title, qq) + '</b><small>' + hl(it.body, qq) + '</small></span></a><button type="button" class="hit-add' + (on ? ' in' : '') + '" data-add="' + p.code + '" aria-pressed="' + on + '">' + (on ? 'In list ✓' : '+ Enquiry') + '</button></li>';
    }
    return '<li class="hit" data-i="' + i + '"><a href="' + it.href + '"><span class="hit-ic mono">' + TN[it.t].slice(0, 2).toUpperCase() + '</span><span class="hit-tx"><span class="mono">' + TN[it.t] + (it.sub && it.t !== 'page' && it.t !== 'sub' && it.t !== 'sec' ? ' · ' + esc(it.sub) : '') + '</span><b>' + hl(it.title, qq) + '</b><small>' + hl(it.body, qq) + '</small></span><span class="hit-go">' + ARR + '</span></a></li>';
  }
  function run(push){
    var v = q.value.trim(); last = v; sel = -1;
    $('srPh').hidden = !!q.value;
    try { history.replaceState(null, '', location.pathname + (v ? '?q=' + encodeURIComponent(v) : '')); } catch (e) {}
    document.title = (v ? '“' + v + '” — ' : '') + 'Search — Laboze';
    var idle = !v;
    $('srIdle').hidden = !idle; $('srBar').hidden = idle;
    if (idle) {
      $('srR').innerHTML = ''; $('srE').hidden = true; $('srSpec').hidden = true; $('srDym').hidden = true; $('srN').textContent = '';
      $('srIdle').innerHTML = '<p class="mono">Browse instead</p><div class="sr-fams">' + fams() + '</div>';
      return;
    }
    var res = search(v), sp = specQuery(v);
    if (sp && sp.hits.length) {
      sp.hits.forEach(function(h){ if (!res.some(function(r){ return r.it.id === h.p.code; })) res.unshift({ it: IDX.find(function(it){ return it.id === h.p.code; }), s: 50 }); });
    }
    var counts = { all: res.length }; TYPES.slice(1).forEach(function(t){ counts[t[0]] = res.filter(function(r){ return r.it.t === t[0]; }).length; });
    if (tab !== 'all' && !counts[tab]) tab = 'all';
    $('srTabs').innerHTML = TYPES.map(function(t){ return '<button type="button" role="tab" data-t="' + t[0] + '" aria-selected="' + (t[0] === tab) + '"' + (counts[t[0]] || t[0] === 'all' ? '' : ' disabled') + '>' + t[1] + ' <small>' + counts[t[0]] + '</small></button>'; }).join('');
    var list = res.filter(function(r){ return tab === 'all' || r.it.t === tab; });
    if (sort !== 'best') list = list.slice().sort(function(a, b){ return (a.it.t === 'prod') - (b.it.t === 'prod') ? (b.it.t === 'prod') - (a.it.t === 'prod') : (sort === 'az' ? 1 : -1) * a.it.title.localeCompare(b.it.title); });
    $('srN').innerHTML = '<b>' + list.length + '</b> result' + (list.length === 1 ? '' : 's') + ' for “' + esc(v) + '”';
    if (sp) {
      $('srSpec').hidden = false;
      $('srSpec').innerHTML = sp.hits.length ? '<span class="mono">Spec match</span><p><b>' + sp.hits.length + ' model' + (sp.hits.length === 1 ? '' : 's') + '</b> cover ' + sp.v.toLocaleString('en-GB') + ' ' + sp.u + '</p><div>' + sp.hits.map(function(h){ return '<a href="description.html?p=' + h.p.code + '"><img src="' + IMG(h.p) + '" alt=""><span><b class="mono">' + h.p.code + '</b>' + esc(h.s[0]) + ': ' + esc(h.s[1]) + '</span></a>'; }).join('') + '</div>' : '<span class="mono">Spec match</span><p>No listed model covers <b>' + sp.v.toLocaleString('en-GB') + ' ' + sp.u + '</b>. Ask the team about other options.</p>';
    } else $('srSpec').hidden = true;
    var d = !list.length || list.length < 2 ? dym(v) : null;
    $('srDym').hidden = !d;
    if (d) $('srDym').innerHTML = 'Did you mean <button type="button" data-q="' + esc(d) + '">' + esc(d) + '</button>?';
    $('srE').hidden = !!list.length || (sp && sp.hits.length);
    $('srEq').textContent = '“' + v + '”';
    $('srFams').innerHTML = fams();
    var groups = tab === 'all' ? TYPES.slice(1).map(function(t){ return [t, list.filter(function(r){ return r.it.t === t[0]; })]; }).filter(function(g){ return g[1].length; }) : [[TYPES.find(function(t){ return t[0] === tab; }), list]];
    var i = 0;
    $('srR').innerHTML = groups.map(function(g){ return '<section class="grp"><h2 class="mono">' + g[0][1] + ' <small>' + g[1].length + '</small></h2><ul>' + g[1].map(function(r){ return row(r, i++, v); }).join('') + '</ul></section>'; }).join('');
  }
  function fams(){
    return ['sh', 'st', 'us'].map(function(k){ var ps = P.filter(function(p){ return p.fam === k; }); return '<a href="category.html?f=' + k + '"><span class="mono">' + ps.length + ' models</span><b>' + FAM[k] + '</b><span class="th">' + ps.map(function(p){ return '<img src="' + IMG(p) + '" alt="" loading="lazy">'; }).join('') + '</span></a>'; }).join('');
  }
  $('srDym').addEventListener('click', function(e){ var b = e.target.closest('[data-q]'); if (b) { q.value = b.dataset.q; run(); remember(q.value); chips(); } });
  $('srTabs').addEventListener('click', function(e){ var b = e.target.closest('[data-t]'); if (!b || b.disabled) return; tab = b.dataset.t; run(); });
  $('srS').addEventListener('change', function(){ sort = this.value; run(); });
  $('srShare').addEventListener('click', function(){ var u = location.href, ok = function(){ L.toast('Link to these results copied'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function(){ L.toast(u); }); else L.toast(u); });
  var tm; q.addEventListener('input', function(){ clearTimeout(tm); tm = setTimeout(run, 90); });
  q.addEventListener('change', function(){ remember(q.value); chips(); });
  $('srF').addEventListener('submit', function(e){ e.preventDefault(); remember(q.value); chips(); var h = $('srR').querySelector('.hit a'); if (sel > -1) { var a = $('srR').querySelectorAll('.hit')[sel]; if (a) location.href = a.querySelector('a').href; } });
  q.addEventListener('keydown', function(e){
    var hits = $('srR').querySelectorAll('.hit'); if (!hits.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); sel = e.key === 'ArrowDown' ? Math.min(hits.length - 1, sel + 1) : Math.max(-1, sel - 1);
      hits.forEach(function(h, k){ h.classList.toggle('kb', k === sel); });
      if (sel > -1) hits[sel].scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
  });
  addEventListener('keydown', function(e){ if (e.key === '/' && document.activeElement !== q && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); q.focus(); q.select(); } });
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return; var c = b.dataset.add, p = P.find(function(x){ return x.code === c; });
    if (L.has(c)) { L.remove(c); L.toast(p.name + ' removed from your list'); } else { L.add(c, 1); L.toast(p.name + ' added to your enquiry list'); }
    var on = L.has(c); b.classList.toggle('in', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'In list ✓' : '+ Enquiry';
  });
  document.addEventListener('click', function(e){ var a = e.target.closest('#srR .hit a'); if (a && last) remember(last); });

  (function typing(){
    var ex = ['Search “hotplate stirrer”', 'Try “1500 rpm”', 'Try “40 kHz”', 'Search a code like “BZMS-501”', 'Search “degassing”'], k = 0, el = $('srPh');
    if (reduce) { el.textContent = ex[0]; return; }
    function type(s, i){ if (q.value) { el.textContent = ''; setTimeout(function(){ type(s, i); }, 600); return; } el.textContent = s.slice(0, i); if (i < s.length) setTimeout(function(){ type(s, i + 1); }, 45); else setTimeout(function(){ erase(s, s.length); }, 1600); }
    function erase(s, i){ el.textContent = s.slice(0, i); if (i > 0) setTimeout(function(){ erase(s, i - 1); }, 18); else { k = (k + 1) % ex.length; setTimeout(function(){ type(ex[k], 0); }, 250); } }
    type(ex[0], 0);
  })();

  chips(); run();
  if (!q.value) setTimeout(function(){ q.focus({ preventScroll: true }); }, 400);
})();
