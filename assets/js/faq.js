(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var items = Array.prototype.slice.call(document.querySelectorAll('.fq'));
  var groups = Array.prototype.slice.call(document.querySelectorAll('.fq-g'));
  var SYN = { price: ['quote', 'pricing', 'cost'], cost: ['price', 'quote'], quote: ['price', 'request'], delivery: ['deliver', 'location', 'shipping'], shipping: ['deliver', 'delivery'], ship: ['deliver'], pdf: ['catalog', 'print'], print: ['pdf', 'spec'], password: ['forgot', 'sign'], login: ['sign', 'password', 'account'], code: ['verification'], otp: ['verification', 'code'], guarantee: ['warranty'], repair: ['look', 'care', 'warranty'], clean: ['care', 'ultrasonic'], track: ['follow', 'request'], spec: ['specifications'], specs: ['specifications'], data: ['details', 'privacy'], privacy: ['details'] };
  var data = items.map(function(d){
    return { el: d, id: d.id, c: d.dataset.c, q: d.querySelector('.fq-q').textContent, qn: d.querySelector('.fq-q').textContent.toLowerCase(), an: d.querySelector('.fq-a p').textContent.toLowerCase(), html: d.querySelector('.fq-a p').innerHTML };
  });
  var HL = window.CSS && CSS.highlights && window.Highlight;

  function terms(q){
    var w = q.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function(x){ return x.length > 1 && ['the', 'and', 'can', 'how', 'do', 'what', 'is', 'my', 'for', 'to', 'of', 'an', 'it', 'in', 'on', 'or', 'you', 'your', 'does', 'with', 'are'].indexOf(x) < 0; });
    var ex = []; w.forEach(function(t){ (SYN[t] || []).forEach(function(s){ if (w.indexOf(s) < 0 && ex.indexOf(s) < 0) ex.push(s); }); });
    return { w: w, ex: ex };
  }
  function has(text, t){ return new RegExp('\\b' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(text); }
  function score(d, T){
    var s = 0;
    T.w.forEach(function(t){ if (has(d.qn, t)) s += 4; else if (has(d.an, t)) s += 1.5; });
    T.ex.forEach(function(t){ if (has(d.qn, t)) s += 1.5; else if (has(d.an, t)) s += .5; });
    return T.w.length && !T.w.some(function(t){ return has(d.qn, t) || has(d.an, t); }) && s < 1.5 ? 0 : s;
  }
  function highlight(T){
    if (!HL) return;
    var rs = [];
    if (T && T.w.length) {
      document.querySelectorAll('.fq:not([hidden]) .fq-q, .fq:not([hidden]) .fq-a p, #fqBest .fb-q, #fqBest .fb-a').forEach(function(el){
        var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n;
        while ((n = tw.nextNode())) {
          var t = n.data.toLowerCase();
          T.w.forEach(function(w){ var re = new RegExp('\\b' + w, 'g'), m; while ((m = re.exec(t))) { var r = new Range(); r.setStart(n, m.index); r.setEnd(n, m.index + w.length); rs.push(r); } });
        }
      });
    }
    if (rs.length) { var h = new Highlight(); rs.forEach(function(r){ h.add(r); }); CSS.highlights.set('fq-hl', h); } else CSS.highlights.delete('fq-hl');
  }
  function search(){
    var q = $('fqQ').value.trim(), T = terms(q), shown = 0, best = null, bs = 0;
    data.forEach(function(d){
      var s = T.w.length ? score(d, T) : 1;
      d.el.hidden = s <= 0; if (s > 0) shown++;
      if (T.w.length && s > bs) { bs = s; best = d; }
    });
    groups.forEach(function(g){
      var k = g.querySelectorAll('.fq:not([hidden])').length; g.hidden = !k;
      var a = document.querySelector('#fqNav [data-g="' + g.id.slice(2) + '"]');
      if (a) { a.querySelector('b').textContent = String(k).padStart(2, '0'); a.parentNode.classList.toggle('zero', !k); }
    });
    $('fqNone').hidden = shown > 0;
    $('fqCnt').textContent = T.w.length ? shown + (shown === 1 ? ' match' : ' matches') : data.length + ' questions';
    var b = $('fqBest');
    if (best) {
      b.hidden = false;
      b.innerHTML = '<p class="mono fb-k">Best answer</p><p class="fb-q">' + best.el.querySelector('.fq-q').innerHTML + '</p><p class="fb-a">' + best.html + '</p><button type="button" class="fb-go" data-go="' + best.id + '">Show in the list <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>';
    } else { b.hidden = true; b.innerHTML = ''; }
    highlight(T);
  }
  var tq;
  $('fqQ').addEventListener('input', function(){ clearTimeout(tq); tq = setTimeout(search, 90); });
  document.querySelector('.fq-try').addEventListener('click', function(e){ var b = e.target.closest('[data-try]'); if (!b) return; $('fqQ').value = b.dataset.try; search(); $('fqQ').focus(); });
  function openAt(id, smooth){
    var d = $(id); if (!d || !d.classList.contains('fq')) return;
    if (d.hidden) { $('fqQ').value = ''; search(); }
    d.open = true;
    d.classList.remove('flash'); void d.offsetWidth; d.classList.add('flash');
    d.scrollIntoView({ block: 'center', behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }
  $('fqBest').addEventListener('click', function(e){ var b = e.target.closest('[data-go]'); if (b) openAt(b.dataset.go, true); });

  var all = false;
  $('fqAll').addEventListener('click', function(){
    all = !all;
    items.forEach(function(d){ if (all) { d.removeAttribute('name'); d.open = true; } else { d.open = false; d.setAttribute('name', 'fq'); } });
    this.setAttribute('aria-pressed', all); this.textContent = all ? 'Close all answers' : 'Open all answers';
  });
  items.forEach(function(d){
    d.addEventListener('toggle', function(){ if (d.open && !all) { try { history.replaceState(null, '', '#' + d.id); } catch (e) {} } });
  });

  var FB = 'lz3-fb-faq', fb = L.read(FB, {}) || {};
  function paintFb(d){
    var v = fb[d.id], box = d.querySelector('.fq-h');
    box.querySelectorAll('[data-v]').forEach(function(b){ b.setAttribute('aria-pressed', String(v) === b.dataset.v); });
    var m = box.querySelector('.fq-th'); if (m) m.remove();
    if (v == null) return;
    var s = document.createElement('span'); s.className = 'fq-th';
    s.innerHTML = v ? 'Thanks for letting us know.' : 'Sorry about that. <a href="contactus.html">Ask the team</a>';
    box.appendChild(s);
  }
  items.forEach(paintFb);
  document.getElementById('fqList').addEventListener('click', function(e){
    var v = e.target.closest('[data-v]');
    if (v) { var d = v.closest('.fq'); fb[d.id] = +v.dataset.v; L.write(FB, fb); paintFb(d); return; }
    var l = e.target.closest('[data-link]');
    if (l) {
      var u = location.href.split('#')[0] + '#' + l.dataset.link, done = function(){ L.toast('Link to this answer copied'); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(done, done); else done();
    }
  });

  var nav = document.querySelectorAll('#fqNav a');
  function spy(){
    var k = -1, mid = innerHeight * .35;
    groups.forEach(function(g, j){ if (!g.hidden && g.getBoundingClientRect().top < mid) k = j; });
    nav.forEach(function(a, j){ if (j === k) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  }
  addEventListener('scroll', spy, { passive: true });
  addEventListener('keydown', function(e){
    if (e.key !== '/') return;
    var t = e.target; if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return;
    e.preventDefault(); $('fqQ').focus();
  });
  if (location.hash.length > 1) setTimeout(function(){ openAt(decodeURIComponent(location.hash.slice(1)), false); }, 60);
  addEventListener('hashchange', function(){ openAt(decodeURIComponent(location.hash.slice(1)), true); });
  search(); spy();
})();
