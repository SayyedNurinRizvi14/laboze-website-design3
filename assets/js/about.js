(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var reduce = !!(window.LZ3 && window.LZ3.reduce);
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;

  (function manifesto(){
    var p = document.querySelector('.ab-man'); if (!p) return;
    var w = [].slice.call(p.querySelectorAll('span')), n = w.length, last = -1;
    if (reduce) { w.forEach(function(s){ s.classList.add('on'); }); return; }
    function upd(){
      var r = p.getBoundingClientRect(), vh = innerHeight;
      var t = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
      var k = Math.max(0, Math.min(n, Math.round(t * n)));
      if (k === last) return; last = k;
      for (var i = 0; i < n; i++) w[i].classList.toggle('on', i < k);
    }
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  })();

  (function who(){
    var list = $('who'), f = $('whoF'); if (!list || !f) return;
    var img = f.querySelector('img'), x = 0, y = 0, cx = 0, cy = 0, raf = 0, on = false;
    list.querySelectorAll('li').forEach(function(li){ var i = new Image(); i.src = 'assets/img/photo/' + li.dataset.img + '.webp'; });
    function loop(){ cx += (x - cx) * 0.18; cy += (y - cy) * 0.18; f.style.transform = 'translate(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px)'; raf = on ? requestAnimationFrame(loop) : 0; }
    list.addEventListener('pointerover', function(e){
      var li = e.target.closest('li'); if (!li) return;
      list.querySelectorAll('li').forEach(function(x){ x.classList.toggle('on', x === li); });
      var src = 'assets/img/photo/' + li.dataset.img + '.webp'; if (img.getAttribute('src') !== src) { img.setAttribute('src', src); f.classList.remove('sw'); void f.offsetWidth; f.classList.add('sw'); }
    });
    if (!fine) return;
    list.addEventListener('pointerenter', function(e){ var r = list.getBoundingClientRect(); cx = x = e.clientX - r.left; cy = y = e.clientY - r.top; on = true; f.classList.add('show'); if (!raf) raf = requestAnimationFrame(loop); });
    list.addEventListener('pointermove', function(e){ var r = list.getBoundingClientRect(); x = e.clientX - r.left; y = e.clientY - r.top; if (reduce) { cx = x; cy = y; } });
    list.addEventListener('pointerleave', function(){ on = false; f.classList.remove('show'); list.querySelectorAll('li').forEach(function(x){ x.classList.remove('on'); }); });
  })();
})();
