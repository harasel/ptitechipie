/* P'tite Chipie — vanilla JS */
(function(){
  'use strict';

  // Year in footer
  document.querySelectorAll('#year').forEach(function(el){
    el.textContent = new Date().getFullYear();
  });

  // Sticky header shadow
  var header = document.getElementById('header');
  if(header){
    var onScroll = function(){
      if(window.scrollY > 8) header.classList.add('is-stuck');
      else header.classList.remove('is-stuck');
    };
    window.addEventListener('scroll', onScroll, {passive:true});
    onScroll();
  }

  // Language selector
  document.querySelectorAll('.lang').forEach(function(l){
    var btn = l.querySelector('.lang__toggle');
    btn.addEventListener('click', function(e){
      e.stopPropagation();
      l.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', l.classList.contains('is-open'));
    });
  });
  document.addEventListener('click', function(){
    document.querySelectorAll('.lang.is-open').forEach(function(l){ l.classList.remove('is-open'); });
  });

  // Mobile nav
  var nav = document.querySelector('.mainnav');
  var burger = document.querySelector('.mainnav__burger');
  if(burger && nav){
    burger.addEventListener('click', function(){ nav.classList.toggle('is-open'); });
    nav.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', function(){ nav.classList.remove('is-open'); });
    });
  }

  /* ============ Slider ============ */
  var slider = document.querySelector('.slider');
  if(slider){
    var slides = slider.querySelectorAll('.slide');
    var prev = slider.querySelector('.slider__nav--prev');
    var next = slider.querySelector('.slider__nav--next');
    var dots = slider.querySelector('.slider__dots');
    var idx = 0, timer;

    slides.forEach(function(_, i){
      var d = document.createElement('button');
      d.type = 'button';
      d.setAttribute('aria-label','Aller à la diapositive ' + (i+1));
      if(i===0) d.classList.add('is-active');
      d.addEventListener('click', function(){ go(i); });
      dots.appendChild(d);
    });

    function go(n){
      slides[idx].classList.remove('is-active');
      dots.children[idx].classList.remove('is-active');
      idx = (n + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
      dots.children[idx].classList.add('is-active');
      restart();
    }
    function restart(){ clearInterval(timer); timer = setInterval(function(){ go(idx+1); }, 6000); }

    prev.addEventListener('click', function(){ go(idx-1); });
    next.addEventListener('click', function(){ go(idx+1); });

    // Swipe
    var sx = 0;
    slider.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
    slider.addEventListener('touchend', function(e){
      var dx = e.changedTouches[0].clientX - sx;
      if(Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1));
    });

    // Keyboard
    document.addEventListener('keydown', function(e){
      if(e.key === 'ArrowLeft') go(idx-1);
      else if(e.key === 'ArrowRight') go(idx+1);
    });

    restart();
  }

  /* ============ Reveal on scroll ============ */
  var revealSelectors = '.editorial, .feature-image, .products, .values, .newsletter-band, .product, .products--related';
  var reveals = document.querySelectorAll(revealSelectors);
  reveals.forEach(function(el){ el.classList.add('reveal'); });
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){ en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, {threshold:0.12});
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add('is-visible'); });
  }

  /* ============ Product page: gallery + zoom + qty + cart ============ */
  var galleryMain = document.getElementById('galleryMain');
  var galleryImage = document.getElementById('galleryImage');
  var thumbs = document.querySelectorAll('.thumb');
  thumbs.forEach(function(t){
    t.addEventListener('click', function(){
      thumbs.forEach(function(x){ x.classList.remove('is-active'); });
      t.classList.add('is-active');
      var src = t.getAttribute('data-src');
      if(src && galleryImage){
        galleryImage.style.opacity = '0';
        setTimeout(function(){
          galleryImage.src = src;
          galleryImage.style.opacity = '1';
        }, 180);
      }
    });
  });
  if(galleryImage) galleryImage.style.transition = 'opacity 220ms ease, transform 400ms ease';

  if(galleryMain && galleryImage){
    // Zoom on hover (desktop) via transform-origin
    galleryMain.addEventListener('mousemove', function(e){
      if(!galleryMain.classList.contains('is-zoom')) return;
      var r = galleryMain.getBoundingClientRect();
      var x = ((e.clientX - r.left)/r.width)*100;
      var y = ((e.clientY - r.top)/r.height)*100;
      galleryImage.style.transformOrigin = x + '% ' + y + '%';
    });
    galleryMain.addEventListener('click', function(){
      galleryMain.classList.toggle('is-zoom');
      if(!galleryMain.classList.contains('is-zoom')){
        galleryImage.style.transformOrigin = 'center';
      }
    });
  }

  // Quantity
  var qtyInput = document.getElementById('qty');
  document.querySelectorAll('.qty__btn').forEach(function(b){
    b.addEventListener('click', function(){
      if(!qtyInput) return;
      var step = parseInt(b.getAttribute('data-step'),10) || 1;
      var v = Math.max(1, (parseInt(qtyInput.value,10)||1) + step);
      qtyInput.value = v;
    });
  });

  // Cart (in-memory)
  var cartCountEls = document.querySelectorAll('.cart__count');
  var count = 0;
  var addBtn = document.getElementById('addToCart');
  if(addBtn){
    addBtn.addEventListener('click', function(){
      var q = qtyInput ? (parseInt(qtyInput.value,10)||1) : 1;
      count += q;
      cartCountEls.forEach(function(el){ el.textContent = count; });
      var orig = addBtn.textContent;
      addBtn.textContent = 'Ajouté ✓';
      addBtn.disabled = true;
      setTimeout(function(){ addBtn.textContent = orig; addBtn.disabled = false; }, 1400);
    });
  }

  // Quick view (simple feedback)
  document.querySelectorAll('.quick-view').forEach(function(q){
    q.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      var card = q.closest('.product-card');
      var name = card ? (card.querySelector('h3') || {}).textContent : 'Produit';
      alert('Aperçu rapide : ' + (name || '').trim());
    });
  });
})();