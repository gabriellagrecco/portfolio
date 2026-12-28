// Movimento da página: telas que rolam dentro dos aparelhos, botão de pausar e a janela da página inteira
(function(){
  var raiz=document.documentElement, menos=matchMedia('(prefers-reduced-motion:reduce)');
  var todos=function(s,e){return Array.prototype.slice.call((e||document).querySelectorAll(s));};

  // 1. A página real encaixa na tela do aparelho em qualquer largura
  var medir=function(el,w){el.style.setProperty('--s',w/el.dataset.l);};
  var olho=new ResizeObserver(function(es){es.forEach(function(e){medir(e.target,e.contentRect.width);});});
  todos('[data-l]').forEach(function(el){medir(el,el.clientWidth);olho.observe(el);});

  // As telas carregam antes de a pessoa chegar. O aparelho aparece assim que está pronto e cada tela acende quando a página chega
  var trazer=function(is){return Promise.all(is.map(function(i){i.loading='eager';return i.decode().catch(function(){});}));};
  var longe=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;longe.unobserve(el);
    var i3=todos('.i3',el); trazer(i3).then(function(){el.classList.remove('espera');});
    todos('img',el).filter(function(i){return i3.indexOf(i)<0;}).forEach(function(i){trazer([i]).then(function(){i.classList.remove('apagada');});});
  });},{rootMargin:'2200px 0px'});
  todos('.ap3,.tira').forEach(function(el){el.classList.add('espera');todos('img:not(.i3)',el).forEach(function(i){i.classList.add('apagada');});longe.observe(el);});

  // 2. Só anda o que está à vista. Vitrine coberta pela seguinte também para
  var vts=todos('.vt'), vistos=new Set();
  var acertar=function(){todos('[data-vivo]').forEach(function(el){
    var i=vts.indexOf(el), prox=i>=0&&vts[i+1], coberta=prox&&prox.getBoundingClientRect().top<90;
    el.classList.toggle('vivo',vistos.has(el)&&!coberta);
    // Tela de alta resolução: cinco vitrines desenhadas juntas estouram a memória de vídeo. Fora da vista ou toda coberta, a cena e a luz saem
    var r=el.getBoundingClientRect(), h=innerHeight;
    el.classList.toggle('longe',r.top>h*1.35||r.bottom<-h*.35||!!(prox&&getComputedStyle(el).position==='sticky'&&prox.getBoundingClientRect().top<=r.top+1));
  });};
  var clima=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('longe',!e.isIntersecting);});},{rootMargin:'35% 0px'});
  todos('.pg-mentoria,#regma,#tambem').forEach(function(el){clima.observe(el);});
  var perto=new IntersectionObserver(function(es){es.forEach(function(e){vistos[e.isIntersecting?'add':'delete'](e.target);});acertar();},{threshold:[0,.05]});
  todos('[data-vivo]').forEach(function(el){perto.observe(el);});
  var pedido=0; addEventListener('scroll',function(){if(!pedido)pedido=requestAnimationFrame(function(){pedido=0;acertar();});},{passive:true});

  // 3. Pausar o movimento da página inteira
  var bt=document.getElementById('movimento'), guardado=null;
  try{guardado=localStorage.getItem('movimento');}catch(e){}
  var parar=function(p){raiz.classList.toggle('parado',p);bt.setAttribute('aria-pressed',p);};
  if(menos.matches) bt.hidden=true; else parar(guardado==='parado');
  bt.addEventListener('click',function(){var p=!raiz.classList.contains('parado');parar(p);try{localStorage.setItem('movimento',p?'parado':'ligado');}catch(e){}});

  // 3b. "Ver todas as páginas". O endereço com #todas-as-paginas já chega aberto, para mandar em proposta
  var lista=document.getElementById('mais-lista');
  if(lista){
    var bm=document.querySelector('.mais-topo button'), abrir=function(sim){lista.hidden=!sim;bm.setAttribute('aria-expanded',sim);}, pelo=function(){if(location.hash==='#todas-as-paginas')abrir(true);};
    abrir(false);pelo();addEventListener('hashchange',pelo);
    bm.addEventListener('click',function(){abrir(lista.hidden);});
  }

  // 4. Página inteira: computador e celular descem juntos, sozinhos ou pela mão de quem vê
  var d=document.getElementById('inteira'); if(!d||!d.showModal) return;
  d.dataset.mostra='cel';
  var fig=null, anda=false, quadro=0, antes=0, pos=0, tocar=d.querySelector('[data-rolar]');
  var junto=function(){
    if(!fig) return; var max=d.scrollHeight-d.clientHeight, p=max>0?Math.min(1,d.scrollTop/max):0, tela=fig.querySelector('.in-fone'), i=tela.querySelector('img');
    d.style.setProperty('--p',p);
    i.style.transform=getComputedStyle(tela).position==='relative'&&tela.clientHeight<i.offsetHeight?'translateY('+(-(i.offsetHeight-tela.clientHeight)*p)+'px)':'';
  };
  var passo=function(t){
    if(!anda) return; var dt=Math.min(60,t-(antes||t)); antes=t;
    if(Math.abs(d.scrollTop-pos)>3) pos=d.scrollTop;
    pos+=dt*.085; d.scrollTop=pos;
    if(d.scrollTop+d.clientHeight>=d.scrollHeight-1) return rolar(false);
    quadro=requestAnimationFrame(passo);
  };
  var rolar=function(sim){anda=sim;antes=0;pos=d.scrollTop;d.classList.toggle('andando',sim);cancelAnimationFrame(quadro);if(sim)quadro=requestAnimationFrame(passo);};
  // começa a carregar a página inteira assim que o dedo ou o cursor chega no botão
  // no celular só vem a versão que está na tela; a outra vem quando a pessoa troca
  var cel=matchMedia('(max-width:760px)');
  var chamar=function(nome){return Promise.all(todos('[data-pagina="'+nome+'"] '+(cel.matches?'.in-'+d.dataset.mostra+' img':'img'),d).map(function(i){var c=i.closest('.in-fone,.in-pc');c.classList.add('espera');return trazer([i]).then(function(){c.classList.remove('espera');});}));};
  todos('[data-ver]').forEach(function(a){['pointerenter','focus','touchstart'].forEach(function(n){a.addEventListener(n,function(){chamar(a.dataset.ver);},{passive:true,once:true});});a.addEventListener('click',function(e){
    e.preventDefault();
    todos('figure',d).forEach(function(f){f.hidden=f.dataset.pagina!==a.dataset.ver;if(!f.hidden)fig=f;});
    d.querySelector('h3').innerHTML=fig.querySelector('.in-nome').innerHTML;
    d.className='inteira '+fig.dataset.luz;
    d.showModal();d.scrollTop=0;junto();rolar(false);
    if(!menos.matches&&!raiz.classList.contains('parado')){var esta=fig;Promise.race([chamar(a.dataset.ver),new Promise(function(r){setTimeout(r,1500);})]).then(function(){setTimeout(function(){if(d.open&&fig===esta&&d.scrollTop<4)rolar(true);},1000);});}
  });});
  d.addEventListener('scroll',junto,{passive:true});
  ['wheel','touchstart'].forEach(function(n){d.addEventListener(n,function(){if(anda)rolar(false);},{passive:true});});
  d.addEventListener('keydown',function(e){if(/^(Arrow|Page|Home|End)/.test(e.key))rolar(false);});
  tocar.addEventListener('click',function(){if(!anda&&d.scrollTop+d.clientHeight>=d.scrollHeight-2)d.scrollTop=0;rolar(!anda);});
  todos('[data-tela]',d).forEach(function(b){b.addEventListener('click',function(){
    d.dataset.mostra=b.dataset.tela;todos('[data-tela]',d).forEach(function(o){o.setAttribute('aria-pressed',o===b);});if(fig)chamar(fig.dataset.pagina);d.scrollTop=0;junto();
  });});
  d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-fechar]'))d.close();});
  d.addEventListener('close',function(){rolar(false);});
  addEventListener('resize',junto);
})();
