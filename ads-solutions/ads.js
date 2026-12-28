// Caso do rastreamento: como estava e como ficou
(function(){
  var f=document.querySelector('.ev-placa'); if(!f) return;
  var bts=Array.prototype.slice.call(f.querySelectorAll('[data-ir]'));
  bts.forEach(function(b){b.addEventListener('click',function(){
    f.dataset.estado=b.dataset.ir;
    bts.forEach(function(o){o.setAttribute('aria-pressed',o===b);});
  });});
})();
