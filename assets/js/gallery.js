(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var L = window.LZ3, reduce = !!(L && L.reduce);
  var G = JSON.parse($('gd').textContent), P = JSON.parse($('pd').textContent);
  var esc = function(s){ return String(s).replace(/[&<>"']/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var CAT = [['all', 'All'], ['lab', 'Lab spaces'], ['mic', 'Microscopy'], ['gls', 'Glassware & chemistry'], ['ins', 'Our instruments']];
  var CN = { lab: 'Lab spaces', mic: 'Microscopy', gls: 'Glassware & chemistry', ins: 'Our instruments' };
  var items = [];
  ['lab', 'mic', 'gls'].forEach(function(k){ G[k].forEach(function(x){ items.push({ c: k, src: 'assets/img/gallery/' + x[0] + '.webp', cap: x[1], w: x[2], h: x[3], col: x[4] }); }); });
  P.forEach(function(p){ items.push({ c: 'ins', src: 'assets/img/products/' + p.img + '.webp', cap: p.name + ' · ' + p.code, w: 4, h: 3, col: '#ffffff', code: p.code }); });
  var order = []; var lanes = { lab: [], mic: [], gls: [], ins: [] }; items.forEach(function(it){ lanes[it.c].push(it); });
  for (var i = 0; order.length < items.length; i++) ['gls', 'mic', 'lab', 'ins', 'gls'].forEach(function(k, j){ var a = lanes[k]; var idx = j === 4 ? i * 2 + 1 : i * (k === 'gls' ? 2 : 1); var it = a[idx]; if (it && order.indexOf(it) < 0) order.push(it); });
  items.forEach(function(it){ if (order.indexOf(it) < 0) order.push(it); });
  items = order; items.forEach(function(it, n){ it.i = n; });

  var qs = new URLSearchParams(location.search), cat = CN[qs.get('c')] ? qs.get('c') : 'all', cols = +L.read('lz3-gal-cols', 4) || 4, vis = [], cur = 0;
  $('glF').innerHTML = CAT.map(function(c){ var n = c[0] === 'all' ? items.length : items.filter(function(x){ return x.c === c[0]; }).length; return '<button class="chip" type="button" data-c="' + c[0] + '" aria-pressed="false">' + c[1] + ' <small>' + n + '</small></button>'; }).join('');
  $('ms').innerHTML = items.map(function(it){
    return '<figure class="tile' + (it.c === 'ins' ? ' ins' : '') + '" data-i="' + it.i + '" data-c="' + it.c + '" style="--bg:' + it.col + ';aspect-ratio:' + it.w + '/' + it.h + ';view-transition-name:g' + it.i + '"><button type="button" class="tile-b" aria-label="Open: ' + esc(it.cap) + '"><img src="' + it.src + '" alt="' + esc(it.cap) + '" loading="lazy" decoding="async"></button><figcaption><span class="mono">' + CN[it.c] + '</span>' + esc(it.cap) + '</figcaption></figure>';
  }).join('');
  $('ms').querySelectorAll('img').forEach(function(im){ if (im.complete) im.classList.add('ld'); else im.addEventListener('load', function(){ im.classList.add('ld'); }); });

  function render(){
    vis = items.filter(function(it){ return cat === 'all' || it.c === cat; });
    $('ms').querySelectorAll('.tile').forEach(function(t){ t.hidden = !(cat === 'all' || t.dataset.c === cat); });
    $('glF').querySelectorAll('[data-c]').forEach(function(b){ b.setAttribute('aria-pressed', b.dataset.c === cat); });
    $('glCnt').textContent = vis.length + ' pictures' + (cat === 'all' ? '' : ' · ' + CN[cat]);
    $('ms').style.setProperty('--cols', cols);
    document.querySelectorAll('.gl-cols [data-c]').forEach(function(b){ b.setAttribute('aria-pressed', +b.dataset.c === cols); });
    try { history.replaceState(null, '', location.pathname + (cat === 'all' ? '' : '?c=' + cat)); } catch (e) {}
  }
  function go(fn){ if (document.startViewTransition && !reduce) { var vt = document.startViewTransition(fn); [vt.ready, vt.finished, vt.updateCallbackDone].forEach(function(p){ p && p.catch(function(){}); }); } else fn(); }
  $('glF').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b || b.dataset.c === cat) return; cat = b.dataset.c; go(render); });
  document.querySelector('.gl-cols').addEventListener('click', function(e){ var b = e.target.closest('[data-c]'); if (!b) return; cols = +b.dataset.c; L.write('lz3-gal-cols', cols); go(render); });

  var lb = $('lb'), img = $('lbI'), st = $('lbSt'), zoomed = false;
  $('lbTh').innerHTML = items.map(function(it){ return '<button type="button" data-i="' + it.i + '" aria-label="' + esc(it.cap) + '"><img src="' + it.src + '" alt="" loading="lazy"></button>'; }).join('');
  function zoom(on, e){
    zoomed = on; st.classList.toggle('zm', on); $('lbZ').setAttribute('aria-pressed', on); $('lbZ').textContent = on ? 'Zoom out' : 'Zoom';
    if (!on) { img.style.transformOrigin = ''; return; }
    if (e) pan(e);
  }
  function pan(e){ var r = img.getBoundingClientRect(); img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100).toFixed(1) + '% ' + ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'; }
  function show(n){
    cur = (n + vis.length) % vis.length; var it = vis[cur];
    zoom(false);
    img.classList.remove('in'); void img.offsetWidth; img.src = it.src; img.alt = it.cap; img.classList.add('in');
    st.style.setProperty('--bg', it.col); st.classList.toggle('ins', it.c === 'ins');
    $('lbN').textContent = String(cur + 1).padStart(2, '0') + ' of ' + String(vis.length).padStart(2, '0');
    $('lbC').textContent = CN[it.c]; $('lbT').textContent = it.cap;
    var l = $('lbL'); l.hidden = !it.code; if (it.code) l.href = 'description.html?p=' + it.code;
    $('lbTh').querySelectorAll('button').forEach(function(b){ var on = +b.dataset.i === it.i; b.hidden = vis.indexOf(items[+b.dataset.i]) < 0; b.classList.toggle('on', on); if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' }); });
  }
  $('ms').addEventListener('click', function(e){ var t = e.target.closest('.tile'); if (!t) return; var it = items[+t.dataset.i]; lb.showModal(); show(vis.indexOf(it)); });
  $('lbP').addEventListener('click', function(){ show(cur - 1); });
  $('lbNx').addEventListener('click', function(){ show(cur + 1); });
  $('lbX').addEventListener('click', function(){ lb.close(); });
  $('lbZ').addEventListener('click', function(){ zoom(!zoomed); });
  img.addEventListener('click', function(e){ zoom(!zoomed, e); });
  st.addEventListener('pointermove', function(e){ if (zoomed && e.pointerType === 'mouse') pan(e); });
  $('lbTh').addEventListener('click', function(e){ var b = e.target.closest('[data-i]'); if (b) show(vis.indexOf(items[+b.dataset.i])); });
  lb.addEventListener('keydown', function(e){ if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); } else if (e.key === 'z' || e.key === 'Z') zoom(!zoomed); });
  var sx = null; st.addEventListener('touchstart', function(e){ if (!zoomed) sx = e.touches[0].clientX; }, { passive: true });
  st.addEventListener('touchend', function(e){ if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  lb.addEventListener('click', function(e){ if (e.target === lb) lb.close(); });
  render();
})();
