(function(){
  // menu mobilne
  var b=document.getElementById('burger'),m=document.getElementById('menu');
  b.addEventListener('click',function(){var o=m.classList.toggle('otwarte');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Zamknij menu':'Otwórz menu');});
  m.addEventListener('click',function(e){if(e.target.tagName==='A'){m.classList.remove('otwarte');b.setAttribute('aria-expanded','false');}});

  // aktywna pozycja menu
  var linki=[].slice.call(m.querySelectorAll('a')),sek=linki.map(function(a){return document.querySelector(a.getAttribute('href'));});
  function ustaw(){var y=scrollY+innerHeight*.35,i=0;sek.forEach(function(s,k){if(s&&s.offsetTop<=y)i=k;});linki.forEach(function(a,k){a.classList.toggle('on',k===i);});}
  addEventListener('scroll',ustaw,{passive:true});ustaw();

  // dolny pasek po przewinięciu za pierwszy ekran
  var mob=document.getElementById('mob'),hero=document.querySelector('.hero-cta');
  if('IntersectionObserver' in window){new IntersectionObserver(function(e){mob.classList.toggle('widac',!e[0].isIntersecting&&e[0].boundingClientRect.top<0);}).observe(hero);}

  // karuzela kolorów: palec, mysz, strzałki
  var k=document.querySelector('[data-karuzela]');
  var krok=function(){var f=k.querySelector('.kol');return f.getBoundingClientRect().width+18;};
  document.querySelectorAll('.strzalki button').forEach(function(x){x.addEventListener('click',function(){k.scrollBy({left:krok()*+x.dataset.w,behavior:'smooth'});});});
  var dol=false,sx=0,sl=0,ruch=0;
  k.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dol=true;ruch=0;sx=e.clientX;sl=k.scrollLeft;k.classList.add('ciagnij');});
  addEventListener('pointermove',function(e){if(!dol)return;ruch=Math.abs(e.clientX-sx);k.scrollLeft=sl-(e.clientX-sx);});
  addEventListener('pointerup',function(){if(!dol)return;dol=false;k.classList.remove('ciagnij');var n=Math.round(k.scrollLeft/krok());k.scrollTo({left:n*krok(),behavior:'smooth'});});

  // formularz pokazowy
  var f=document.getElementById('form');
  f.addEventListener('submit',function(e){e.preventDefault();document.getElementById('form-info').hidden=false;});
})();
