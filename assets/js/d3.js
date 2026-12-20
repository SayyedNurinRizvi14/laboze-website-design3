(function(){
  'use strict';
  var KEY = 'lz3-enq';
  function read(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function write(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function enq(){ var v = read(KEY, {}); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function count(){ var e = enq(), n = 0; Object.keys(e).forEach(function(k){ n += Math.max(0, +e[k] || 0); }); return n; }
  function paint(){ var n = count(); document.querySelectorAll('[data-enq-n]').forEach(function(el){ el.textContent = n || ''; el.setAttribute('data-n', n); }); }
  var tt;
  function toast(msg){
    var t = document.getElementById('toast'); if (!t) return;
    t.querySelector('span').textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function(){ t.classList.remove('on'); }, 2600);
  }
  function add(code, q){ var e = enq(); e[code] = (+e[code] || 0) + (q || 1); write(KEY, e); paint(); }
  function remove(code){ var e = enq(); delete e[code]; write(KEY, e); paint(); }
  function has(code){ return !!enq()[code]; }
  window.LZ3 = { read: read, write: write, enq: enq, add: add, remove: remove, has: has, paint: paint, toast: toast, reduce: matchMedia('(prefers-reduced-motion: reduce)').matches };
  paint();
  addEventListener('storage', function(e){ if (e.key === KEY) paint(); });
  document.querySelectorAll('[data-year]').forEach(function(el){ el.textContent = new Date().getFullYear(); });
  var mn = document.getElementById('mnav');
  if (mn && mn.showPopover) mn.addEventListener('click', function(e){ if (e.target.closest('a')) mn.hidePopover(); });
})();
