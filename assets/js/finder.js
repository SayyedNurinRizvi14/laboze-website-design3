(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var P = JSON.parse($('pd').textContent);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var FAM = { sh: 'Shaker', st: 'Stirrer', us: 'Ultrasonic cleaner' };
  var AR = '<svg class="ar" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var I = {
    sh: '<path d="M4 17h16M6 17l2-6h8l2 6M9 11V7h6v4"/><path d="M3 9c1-1 1-3 0-4M21 9c-1-1-1-3 0-4"/>',
    st: '<path d="M8 3h8M9 3v6l-4 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-4-9V3"/><path d="M10 16h4"/>',
    us: '<path d="M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8 7c0-1 1-1 1-2M12 7c0-1 1-1 1-2M16 7c0-1 1-1 1-2"/>',
    any: '<circle cx="12" cy="12" r="8"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14M12 17h.01"/>',
    v: '<path d="M7 4h10M8 4v15a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4"/><path d="M8 12h8"/>',
    heat: '<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z"/>',
    no: '<circle cx="12" cy="12" r="8"/><path d="M8 12h8"/>',
    sp: '<path d="M12 20a8 8 0 1 1 8-8"/><path d="M12 12l4-4"/>',
    dg: '<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M7 12h2M11 12h2M15 12h2"/>',
    kn: '<circle cx="12" cy="12" r="7"/><path d="M12 5v5"/>'
  };
  var ico = function(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' + I[k] + '</svg>'; };
  var Q = [
    { k: 'task', t: 'What do you need to do?', o: [['sh', 'Shake', 'Flasks, plates, tubes or bottles', 'sh'], ['st', 'Stir', 'Liquids in a beaker or flask', 'st'], ['us', 'Clean or degas', 'Glassware, parts or solvents', 'us'], ['any', 'Not sure yet', 'Show every family', 'any']] },
    { k: 'vol', t: 'How much do you work with?', o: [['s', 'Under 1 L', 'Small samples', 'v'], ['m', '1 to 5 L', 'Everyday batches', 'v'], ['l', '5 to 20 L', 'Larger batches', 'v'], ['xl', 'Over 20 L', 'Bulk or many items', 'v'], ['any', 'Not sure', 'Skip this', 'any']] },
    { k: 'heat', t: 'Do you need heat or temperature control?', o: [['yes', 'Yes', 'Warm, heat or hold a temperature', 'heat'], ['no', 'No', 'Room temperature is fine', 'no'], ['any', 'Not sure', 'Skip this', 'any']] },
    { k: 'speed', t: 'How fast should it move?', skip: function(a){ return a.task === 'us'; }, o: [['slow', 'Gentle', 'Under 100 rpm', 'sp'], ['mid', 'Moderate', '100 to 500 rpm', 'sp'], ['fast', 'Fast', 'Over 500 rpm', 'sp'], ['any', 'Not sure', 'Skip this', 'any']] },
    { k: 'ctrl', t: 'Which controls do you prefer?', o: [['dg', 'Digital display', 'Set and read exact values', 'dg'], ['kn', 'Simple controls', 'Dials and switches', 'kn'], ['any', 'No preference', 'Skip this', 'any']] }
  ];
  var NEED = { s: 0, m: 1, l: 5, xl: 20 }, SPD = { slow: [0, 100], mid: [100, 500], fast: [500, 5000] };
  var txt = function(p){ return (p.name + ' ' + p.spec.map(function(s){ return s[0] + ' ' + s[1]; }).join(' ')).toLowerCase(); };
  P.forEach(function(p){ var t = txt(p); p.heat = !!p.temp || /heat|hotplate/.test(t); p.dig = /digital|lcd/.test(t); p.mech = /mechanical/.test(t); });

  function score(p, a){
    var s = 0, max = 0, why = [], no = [];
    if (a.task && a.task !== 'any') { max += 5; if (p.fam !== a.task) return null; s += 5; why.push(FAM[p.fam] + ' for the job you picked'); }
    if (a.vol && a.vol !== 'any') {
      max += 3;
      if (p.vol == null) no.push('Capacity not listed, ask us');
      else if (p.vol >= NEED[a.vol]) { s += a.vol === 's' && p.vol > 5 ? 1 : 3; why.push('Holds ' + p.vol + ' L'); }
      else { s -= 3; no.push('Holds ' + p.vol + ' L, less than you need'); }
    }
    if (a.heat && a.heat !== 'any') {
      max += 3;
      if (a.heat === 'yes') { if (p.heat) { s += 3; why.push(p.temp ? 'Temperature ' + p.temp[0] + '–' + p.temp[1] + ' °C' : 'Heats as it works'); } else { s -= 4; no.push('No heating listed'); } }
      else { if (!p.heat) { s += 3; why.push('No heating, simpler to run'); } else { s += 1; why.push('Heating can be left off'); } }
    }
    if (a.speed && a.speed !== 'any' && !(Q[3].skip(a))) {
      max += 2;
      if (!p.speed) no.push('Speed not listed, ask us');
      else { var r = SPD[a.speed]; if (p.speed[0] < r[1] && p.speed[1] > r[0]) { s += 2; why.push('Speed ' + p.speed[0] + '–' + p.speed[1] + ' rpm'); } else { s -= 3; no.push('Speed ' + p.speed[0] + '–' + p.speed[1] + ' rpm is outside your range'); } }
    }
    if (a.ctrl && a.ctrl !== 'any') {
      max += 1;
      if (a.ctrl === 'dg' && p.dig) { s += 1; why.push('Digital display'); }
      else if (a.ctrl === 'kn' && p.mech) { s += 1; why.push('Simple mechanical controls'); }
    }
    var pct = max ? Math.max(0, Math.min(100, Math.round(s / max * 100))) : 100;
    return { p: p, s: s, pct: pct, why: why, no: no };
  }
  function rank(a){ return P.map(function(p){ return score(p, a); }).filter(Boolean).sort(function(x, y){ return y.pct - x.pct || y.why.length - x.why.length || P.indexOf(x.p) - P.indexOf(y.p); }); }

  var ans = {}, step = 0;
  var qs = new URLSearchParams(location.search).get('q');
  if (qs) { qs.split('.').forEach(function(v, i){ if (Q[i] && Q[i].o.some(function(o){ return o[0] === v; })) ans[Q[i].k] = v; }); }
  function steps(){ return Q.filter(function(q){ return !(q.skip && q.skip(ans)); }); }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }

  function paintQ(){
    var S = steps(), q = S[step];
    $('fdStep').textContent = 'Question ' + (step + 1) + ' of ' + S.length;
    $('fdProg').innerHTML = S.map(function(x, i){ return '<li class="' + (i < step ? 'done' : i === step ? 'on' : '') + '"></li>'; }).join('');
    $('fdQ').innerHTML = '<legend class="pf-qt">' + q.t + '</legend><div class="pf-os' + (q.o.length > 4 ? ' five' : '') + '">' + q.o.map(function(o){
      return '<label class="pf-o' + (o[0] === 'any' ? ' any' : '') + '"><input type="radio" name="' + q.k + '" value="' + o[0] + '"' + (ans[q.k] === o[0] ? ' checked' : '') + '>' + ico(o[3]) + '<b>' + o[1] + '</b><small>' + o[2] + '</small></label>';
    }).join('') + '</div>';
    $('fdBack').disabled = step === 0;
    $('fdNext').firstChild.textContent = step === S.length - 1 ? 'See my matches ' : 'Next ';
    $('fdNext').disabled = !ans[q.k];
    $('fdHint').hidden = !!ans[q.k];
  }
  function live(){
    var r = rank(ans), top = r.slice(0, 5);
    $('fdCount').textContent = r.length + (r.length === 1 ? ' model' : ' models');
    $('fdLive').innerHTML = top.map(function(x){ return '<li style="view-transition-name:lv-' + x.p.code + '"><img src="assets/img/products/' + x.p.img + '.webp" alt=""><span><b>' + esc(x.p.name) + '</b><small class="mono">' + x.p.code + '</small></span><i class="pf-pc" style="--p:' + x.pct + '"><em>' + x.pct + '%</em></i></li>'; }).join('');
  }
  function results(){
    var r = rank(ans), S = steps();
    $('fdCard').classList.add('done');
    $('fdF').hidden = true; $('fdRes').hidden = false;
    $('fdStep').textContent = 'All ' + S.length + ' questions answered';
    $('fdProg').innerHTML = S.map(function(){ return '<li class="done"></li>'; }).join('');
    $('fdSum').innerHTML = S.map(function(q){ var o = q.o.filter(function(x){ return x[0] === ans[q.k]; })[0]; return '<li><span class="mono">' + q.t.replace('?', '') + '</span><b>' + (o ? o[1] : '—') + '</b></li>'; }).join('');
    $('fdRT').textContent = r.length ? (r[0].pct >= 80 ? 'Strong matches' : 'Closest matches') : 'No matches';
    $('fdRL').innerHTML = r.slice(0, 6).map(function(x, i){
      return '<article class="fdr' + (i === 0 ? ' top' : '') + '"><div class="fdr-im"><img src="assets/img/products/' + x.p.img + '.webp" alt="" loading="lazy"><button type="button" class="cmp-t" data-cmp="' + x.p.code + '" aria-pressed="false" aria-label="Compare ' + esc(x.p.name) + '"><i></i>Compare</button></div>' +
        '<div class="fdr-tx"><div class="fdr-h"><div><p class="mono">' + (i === 0 ? 'Best match · ' : '') + x.p.code + '</p><h3><a href="description.html?p=' + x.p.code + '">' + esc(x.p.name) + '</a></h3></div><span class="fdr-ring" style="--p:' + x.pct + '" role="img" aria-label="' + x.pct + ' percent match"><b>' + x.pct + '</b>%</span></div>' +
        '<ul class="fdr-w">' + x.why.map(function(w){ return '<li class="y">' + esc(w) + '</li>'; }).join('') + x.no.map(function(w){ return '<li class="n">' + esc(w) + '</li>'; }).join('') + '</ul>' +
        '<div class="fdr-a"><button type="button" class="btn sm" data-add="' + x.p.code + '">Add to enquiry list ' + AR + '</button><a class="pf-lk" href="description.html?p=' + x.p.code + '">Full details</a></div></div></article>';
    }).join('') || '<p class="pf-none">Nothing fits every answer. Try “Not sure” on one question, or <a href="contactus.html">ask us</a>.</p>';
    paintAdd();
    var code = Q.map(function(q){ return ans[q.k] || 'any'; }).join('.');
    try { history.replaceState(null, '', location.pathname + '?q=' + code); } catch (e) {}
  }
  function paintAdd(){ $('fdRL').querySelectorAll('[data-add]').forEach(function(b){ var on = L.has(b.dataset.add); b.classList.toggle('on', on); b.firstChild.textContent = on ? 'In enquiry list ' : 'Add to enquiry list '; }); }
  $('fdRL').addEventListener('click', function(e){
    var b = e.target.closest('[data-add]'); if (!b) return;
    var p = P.filter(function(x){ return x.code === b.dataset.add; })[0];
    if (L.has(p.code)) { L.remove(p.code); L.toast(p.name + ' removed from your enquiry list'); } else { L.add(p.code, 1); L.toast(p.name + ' added to your enquiry list'); }
    paintAdd();
  });
  $('fdQ').addEventListener('change', function(e){
    var q = steps()[step]; ans[q.k] = e.target.value;
    if (q.k === 'task' && e.target.value === 'us') delete ans.speed;
    $('fdNext').disabled = false; $('fdHint').hidden = true;
    go(live);
  });
  $('fdF').addEventListener('submit', function(e){
    e.preventDefault();
    var S = steps(); if (!ans[S[step].k]) return;
    if (step < S.length - 1) { step++; go(paintQ); setTimeout(function(){ var f = $('fdQ').querySelector('input:checked') || $('fdQ').querySelector('input'); if (f) f.focus({ preventScroll: true }); }, 50); }
    else go(results);
  });
  $('fdBack').addEventListener('click', function(){ if (step > 0) { step--; go(paintQ); } });
  $('fdAgain').addEventListener('click', function(){
    ans = {}; step = 0; $('fdCard').classList.remove('done'); $('fdF').hidden = false; $('fdRes').hidden = true;
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    go(function(){ paintQ(); live(); });
    $('fdCard').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  });
  $('fdCopy').addEventListener('click', function(){ var u = location.href, ok = function(){ L.toast('Link copied. Anyone who opens it sees these results.'); }; if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(ok, ok); else ok(); });
  addEventListener('lz3:enq', paintAdd);

  if (qs && steps().every(function(q){ return ans[q.k]; })) { step = steps().length - 1; results(); } else { ans = qs ? ans : {}; step = 0; paintQ(); }
  live();
})();
