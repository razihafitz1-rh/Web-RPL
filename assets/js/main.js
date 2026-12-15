/* ============================================================
   RPL SMKN 2 Balikpapan — main.js (Multi-Page & Swipe Cards)
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Navbar scroll effect ---------- */
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (!navbar) return;
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  /* ---------- Hamburger menu ---------- */
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navMenu.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });
  }

  /* ---------- Smooth scroll only for hash anchors (#) ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href && href !== '#' && href.length > 1) {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 76;
          const top  = target.getBoundingClientRect().top + window.scrollY - navH;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Back to Top button ---------- */
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    window.addEventListener('scroll', () => {
      backToTop.classList.toggle('visible', window.scrollY > 300);
    }, { passive: true });

    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- AOS-like scroll animations ---------- */
  const animatedEls = document.querySelectorAll('[data-aos]');

  if (animatedEls.length > 0) {
    const aosCb = (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const delay = entry.target.dataset.aosDelay
            ? parseInt(entry.target.dataset.aosDelay)
            : 0;
          setTimeout(() => {
            entry.target.classList.add('aos-animate');
          }, delay);
          aosObserver.unobserve(entry.target);
        }
      });
    };

    const aosObserver = new IntersectionObserver(aosCb, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    });

    animatedEls.forEach(el => aosObserver.observe(el));
  }

  /* ---------- Swipeable Cards (Home 4 Pilar Pembelajaran) ---------- */
  const swipeContainer = document.getElementById('swipeContainer');
  const swipeTrack = document.getElementById('swipeTrack');
  const btnPrev = document.getElementById('swipePrev');
  const btnNext = document.getElementById('swipeNext');
  const dots = document.querySelectorAll('.indicator-dot');

  if (swipeContainer && swipeTrack) {
    const slides = swipeTrack.querySelectorAll('.swipe-slide');
    const totalSlides = slides.length;
    let currentIndex = 0;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let isDragging = false;
    let animationId = 0;

    const updateSlider = (index) => {
      currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
      currentTranslate = -currentIndex * swipeContainer.offsetWidth;
      prevTranslate = currentTranslate;
      swipeTrack.style.transition = 'transform 0.42s cubic-bezier(0.25, 1, 0.5, 1)';
      swipeTrack.style.transform = `translateX(${currentTranslate}px)`;

      // Update dots
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentIndex);
      });

      // Update button state
      if (btnPrev) btnPrev.disabled = currentIndex === 0;
      if (btnNext) btnNext.disabled = currentIndex === totalSlides - 1;
    };

    if (btnPrev) {
      btnPrev.addEventListener('click', () => updateSlider(currentIndex - 1));
    }
    if (btnNext) {
      btnNext.addEventListener('click', () => updateSlider(currentIndex + 1));
    }

    dots.forEach((dot) => {
      dot.addEventListener('click', (e) => {
        const idx = parseInt(e.target.dataset.index, 10);
        updateSlider(idx);
      });
    });

    // Touch & Mouse Drag Handlers
    const getPositionX = (event) => {
      return event.type.includes('mouse') ? event.pageX : event.touches[0].clientX;
    };

    const dragStart = (event) => {
      isDragging = true;
      startX = getPositionX(event);
      swipeContainer.classList.add('grabbing');
      swipeTrack.style.transition = 'none';
      animationId = requestAnimationFrame(animation);
    };

    const dragMove = (event) => {
      if (!isDragging) return;
      const currentX = getPositionX(event);
      const diff = currentX - startX;
      currentTranslate = prevTranslate + diff;
    };

    const animation = () => {
      swipeTrack.style.transform = `translateX(${currentTranslate}px)`;
      if (isDragging) requestAnimationFrame(animation);
    };

    const dragEnd = () => {
      if (!isDragging) return;
      isDragging = false;
      cancelAnimationFrame(animationId);
      swipeContainer.classList.remove('grabbing');

      const movedBy = currentTranslate - prevTranslate;
      // Geser jika swipe melebihi jarak 50px
      if (movedBy < -50 && currentIndex < totalSlides - 1) {
        currentIndex += 1;
      } else if (movedBy > 50 && currentIndex > 0) {
        currentIndex -= 1;
      }
      updateSlider(currentIndex);
    };

    // Touch events untuk Mobile/Tablet
    swipeContainer.addEventListener('touchstart', dragStart, { passive: true });
    swipeContainer.addEventListener('touchmove', dragMove, { passive: true });
    swipeContainer.addEventListener('touchend', dragEnd);

    // Mouse drag events untuk Desktop
    swipeContainer.addEventListener('mousedown', dragStart);
    window.addEventListener('mousemove', dragMove);
    window.addEventListener('mouseup', dragEnd);

    // Responsive recalculate on window resize
    window.addEventListener('resize', () => {
      updateSlider(currentIndex);
    });

    // Init slider
    updateSlider(0);
  }

  /* ---------- Hero Banner Slideshow (Home) ---------- */
  const heroBanner = document.getElementById('heroBanner');
  if (heroBanner) {
    const bannerSlides = heroBanner.querySelectorAll('.hero-banner-slide');
    const bannerDots = heroBanner.querySelectorAll('.hero-banner-dot');
    const bannerPrev = document.getElementById('bannerPrev');
    const bannerNext = document.getElementById('bannerNext');
    let bannerIndex = 0;
    let bannerTimer = null;

    const showBannerSlide = (index) => {
      bannerIndex = (index + bannerSlides.length) % bannerSlides.length;
      bannerSlides.forEach((slide, i) => slide.classList.toggle('active', i === bannerIndex));
      bannerDots.forEach((dot, i) => dot.classList.toggle('active', i === bannerIndex));
    };

    const startAutoBanner = () => {
      if (bannerSlides.length <= 1) return;
      clearInterval(bannerTimer);
      bannerTimer = setInterval(() => showBannerSlide(bannerIndex + 1), 5000);
    };

    if (bannerPrev) {
      bannerPrev.addEventListener('click', () => {
        showBannerSlide(bannerIndex - 1);
        startAutoBanner();
      });
    }

    if (bannerNext) {
      bannerNext.addEventListener('click', () => {
        showBannerSlide(bannerIndex + 1);
        startAutoBanner();
      });
    }

    bannerDots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = parseInt(dot.dataset.index, 10);
        showBannerSlide(idx);
        startAutoBanner();
      });
    });

    startAutoBanner();
  }

})();
