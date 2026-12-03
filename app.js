(function(){
  var P=document.body.getAttribute('data-p')||'';
  function zl(v){return v.toFixed(2).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' zł';}
  function czytaj(){try{return JSON.parse(localStorage.getItem('velos-koszyk'))||[];}catch(e){return [];}}
  function zapisz(k){try{localStorage.setItem('velos-koszyk',JSON.stringify(k));}catch(e){}licznik();}
  function licznik(){var n=czytaj().reduce(function(s,x){return s+x.il;},0),b=document.getElementById('kosz-ile');if(b){b.textContent=n;b.hidden=!n;}}
  licznik();

  // menu mobilne
  var b=document.getElementById('burger'),m=document.getElementById('menu');
  b.addEventListener('click',function(){var o=m.classList.toggle('otwarte');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Zamknij menu':'Otwórz menu');document.body.classList.toggle('menu-o',o);});

  // cookies
  var ck=document.getElementById('cookies');
  if(ck)ck.addEventListener('click',function(e){var z=e.target.getAttribute('data-zgoda');if(!z)return;try{localStorage.setItem('velos-zgoda',z);}catch(x){}ck.hidden=true;});

  // dolny pasek na telefonie po przewinięciu
  var mob=document.getElementById('mob');
  function pasek(){mob.classList.toggle('widac',scrollY>innerHeight*.6);}
  addEventListener('scroll',pasek,{passive:true});requestAnimationFrame(pasek);

  // karuzela kolorów
  var k=document.querySelector('[data-karuzela]');
  if(k){
    var krok=function(){var f=k.querySelector('.kol');return f.getBoundingClientRect().width+18;};
    document.querySelectorAll('.strzalki button').forEach(function(x){x.addEventListener('click',function(){k.scrollBy({left:krok()*+x.dataset.w,behavior:'smooth'});});});
    var dol=false,sx=0,sl=0,ruch=0;
    k.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;dol=true;ruch=0;sx=e.clientX;sl=k.scrollLeft;k.classList.add('ciagnij');});
    addEventListener('pointermove',function(e){if(!dol)return;ruch=Math.abs(e.clientX-sx);k.scrollLeft=sl-(e.clientX-sx);});
    addEventListener('pointerup',function(){if(!dol)return;dol=false;k.classList.remove('ciagnij');var n=Math.round(k.scrollLeft/krok());k.scrollTo({left:n*krok(),behavior:'smooth'});});
    k.addEventListener('click',function(e){if(ruch>6){e.preventDefault();ruch=0;}},true);
  }

  // karta produktu
  var war=document.getElementById('war');
  if(war){
    var W=JSON.parse(war.textContent),f=document.getElementById('zakup'),img=document.getElementById('gal-img'),th=[].slice.call(document.querySelectorAll('.th')),akt=0;
    function wybrany(){var v=f.querySelector('input[name=kolor]:checked').value;return W.filter(function(x){return x.k===v;})[0];}
    function pokaz(i){akt=(i+th.length)%th.length;var t=th[akt];img.src=t.dataset.src;img.srcset=t.dataset.srcset;img.alt=t.dataset.alt;th.forEach(function(x,j){x.classList.toggle('on',j===akt);});}
    function odswiez(){var w=wybrany();document.getElementById('z-cena').textContent=zl(w.c);document.getElementById('z-kolor').textContent=w.n;document.getElementById('z-pol').textContent=zl(w.c/2);
      var t0=th[0],b=P+'img/kolor-'+w.img;t0.dataset.src=b+'-800.webp';t0.dataset.srcset=b+'-480.webp 480w, '+b+'-800.webp 800w, '+b+'-1200.webp 1200w';t0.dataset.alt=w.alt;t0.querySelector('img').src=b+'-480.webp';pokaz(0);}
    var q=new URLSearchParams(location.search).get('kolor');
    if(q){var r=f.querySelector('input[name=kolor][value="'+q+'"]');if(r){r.checked=true;}}
    odswiez();
    f.addEventListener('change',function(e){if(e.target.name==='kolor'){odswiez();history.replaceState(null,'','?kolor='+e.target.value);}});
    th.forEach(function(t,i){t.addEventListener('click',function(){pokaz(i);});});
    document.querySelectorAll('.gal-s').forEach(function(x){x.addEventListener('click',function(){pokaz(akt+(+x.dataset.g));});});
    var gx=null;img.addEventListener('touchstart',function(e){gx=e.touches[0].clientX;},{passive:true});
    img.addEventListener('touchend',function(e){if(gx===null)return;var d=e.changedTouches[0].clientX-gx;if(Math.abs(d)>40)pokaz(akt+(d<0?1:-1));gx=null;});
    var il=document.getElementById('z-il');
    document.querySelectorAll('[data-il]').forEach(function(x){x.addEventListener('click',function(){il.value=Math.min(5,Math.max(1,(+il.value||1)+(+x.dataset.il)));});});
    f.addEventListener('submit',function(e){e.preventDefault();var w=wybrany(),pl=f.querySelector('input[name=plat]:checked').value,n=Math.min(5,Math.max(1,+il.value||1)),ko=czytaj(),jest=ko.filter(function(x){return x.k===w.k&&x.pl===pl;})[0];
      if(jest)jest.il=Math.min(5,jest.il+n);else ko.push({k:w.k,n:w.n,c:w.c,img:w.img,pl:pl,il:n});zapisz(ko);document.getElementById('z-ok').hidden=false;});
    // zakładki
    var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
    function tab(t){tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!on;});}
    tabs.forEach(function(t,i){t.addEventListener('click',function(){tab(t);});t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){var n=tabs[(i+d+tabs.length)%tabs.length];tab(n);n.focus();}});});
  }

  // koszyk
  var kl=document.getElementById('kosz-lista');
  function sumy(ko){var w=0,t=0;ko.forEach(function(x){w+=x.c*x.il;t+=(x.pl==='50'?x.c/2:x.c)*x.il;});return {w:w,t:t,o:w-t};}
  function rysujKosz(){var ko=czytaj(),s=document.getElementById('kosz-suma');
    if(!ko.length){kl.innerHTML='<div class="pusty"><h2>Koszyk jest pusty</h2><p>Wybierz kolor skóry i dodaj fotel do koszyka.</p><a class="btn" href="'+P+'sklep/">Przejdź do sklepu</a></div>';s.hidden=true;return;}
    kl.innerHTML=ko.map(function(x,i){return '<article class="poz"><img src="'+P+'img/kolor-'+x.img+'-480.webp" width="96" height="128" alt=""><div class="poz-o"><h2>Fotel Velos-Luxury</h2><p>'+x.n+'</p><p class="poz-pl">'+(x.pl==='50'?'połowa teraz, reszta przy odbiorze':'cała kwota przy zamówieniu')+'</p><div class="ilosc"><button type="button" data-z="'+i+'" data-d="-1" aria-label="Mniej">&#8722;</button><input value="'+x.il+'" readonly aria-label="Liczba sztuk"><button type="button" data-z="'+i+'" data-d="1" aria-label="Więcej">+</button></div></div><div class="poz-c"><b>'+zl(x.c*x.il)+'</b><button type="button" class="usun" data-u="'+i+'">Usuń</button></div></article>';}).join('');
    var su=sumy(ko);document.getElementById('ks-wart').textContent=zl(su.w);document.getElementById('ks-teraz').textContent=zl(su.t);document.getElementById('ks-odb').textContent=zl(su.o);document.getElementById('ks-odb-w').hidden=!su.o;s.hidden=false;}
  if(kl){rysujKosz();kl.addEventListener('click',function(e){var t=e.target,ko=czytaj();if(t.dataset.u!==undefined){ko.splice(+t.dataset.u,1);}else if(t.dataset.z!==undefined){var x=ko[+t.dataset.z];x.il=Math.min(5,Math.max(1,x.il+(+t.dataset.d)));}else return;zapisz(ko);rysujKosz();});}

  // zamówienie
  var zam=document.getElementById('zam');
  if(zam){var ko=czytaj(),su=sumy(ko);
    document.getElementById('zam-poz').innerHTML=ko.length?ko.map(function(x){return '<p class="zp"><span>'+x.il+' x Fotel Velos-Luxury, '+x.n+'</span><b>'+zl(x.c*x.il)+'</b></p>';}).join(''):'<p class="zp">Koszyk jest pusty. <a href="'+P+'sklep/">Wybierz fotel</a></p>';
    function dostawa(){var d=zam.querySelector('input[name=dost]:checked'),k=ko.length&&d?+d.dataset.koszt:0;document.getElementById('zam-dost').textContent=k?zl(k):'bezpłatnie';document.getElementById('zam-raz').textContent=zl(su.w+k);document.getElementById('zam-teraz').textContent=zl(su.t+k);}
    dostawa();zam.addEventListener('change',function(e){if(e.target.name==='dost')dostawa();});
    var fv=document.getElementById('fv');fv.addEventListener('change',function(){document.getElementById('fv-pola').hidden=!fv.checked;});
    zam.addEventListener('submit',function(e){e.preventDefault();document.getElementById('zam-info').hidden=false;});}

  // formularze pokazowe
  var fk=document.getElementById('form');
  if(fk)fk.addEventListener('submit',function(e){e.preventDefault();document.getElementById('form-info').hidden=false;});
  document.querySelectorAll('[data-demo]').forEach(function(x){x.addEventListener('submit',function(e){e.preventDefault();x.querySelector('.form-info').hidden=false;});});

  // mapa po kliknięciu
  var mb=document.getElementById('mapa-btn');
  if(mb)mb.addEventListener('click',function(){var d=document.getElementById('mapa'),i=document.createElement('iframe');i.src=d.dataset.src;i.title='Mapa: magazyn Velos-Luxury, ul. Spokojna 3, Luboń';i.loading='lazy';i.referrerPolicy='no-referrer-when-downgrade';d.innerHTML='';d.appendChild(i);});
})();

// pętla wideo: odtwarzanie tylko w widoku, bez animacji przy ograniczonym ruchu
(function(){
  var v=document.querySelectorAll('.wideo-petla');
  if(!v.length||!('IntersectionObserver' in window))return;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.play().catch(function(){});}else{x.target.pause();}});},{rootMargin:'200px'});
  v.forEach(function(x){io.observe(x);});
})();
