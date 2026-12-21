(() => {
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.primary-nav');
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  const onScroll = () => header?.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  toggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  }));

  // Futuristic, staggered section reveals. Every element animates only once.
  const revealItems = document.querySelectorAll(
    '.section-kicker, .intro-grid, .principle-row, .section-heading, .pipeline-card, .tech-strip, .project-card, .delivery-note, .skill-panel, .timeline-item, .contact-card, .pipeline-node'
  );
  revealItems.forEach((el, index) => {
    el.classList.add('reveal');
    el.style.setProperty('--reveal-delay', `${Math.min(index % 5, 4) * 90}ms`);
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.14, rootMargin: '0px 0px -45px 0px' });
    revealItems.forEach(el => observer.observe(el));
  } else revealItems.forEach(el => el.classList.add('is-visible'));

  // Type the hero phrase in once, keeping the complete phrase in the HTML for SEO.
  const typeTarget = document.querySelector('[data-typewriter]');
  if (typeTarget && !reducedMotion()) {
    const phrase = typeTarget.dataset.typewriter.replace('&amp;', '&');
    typeTarget.textContent = '';
    let index = 0;
    const typeNext = () => {
      if (index < phrase.length) {
        typeTarget.textContent += phrase.charAt(index++);
        window.setTimeout(typeNext, phrase.charAt(index - 1) === ' ' ? 150 : 68);
      } else {
        document.querySelector('.typing-caret')?.classList.add('typing-done');
      }
    };
    window.setTimeout(typeNext, 420);
  }

  // Count-up metrics animate when the proof strip enters view.
  const counters = document.querySelectorAll('.count-up');
  const runCounter = el => {
    if (el.dataset.counted) return;
    el.dataset.counted = 'true';
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const pad = Number(el.dataset.pad || 0);
    const duration = 1450;
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const value = Math.round(target * eased);
      el.textContent = String(value).padStart(pad, '0') + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        runCounter(entry.target);
        countObserver.unobserve(entry.target);
      }
    }), { threshold: 0.65 });
    counters.forEach(el => countObserver.observe(el));
  } else counters.forEach(runCounter);

  function reducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Multi-layer 3D portrait: frame, orbit rings, glow and floating skill cards
  // respond at different depths. The image pixels and facial appearance are untouched.
  const visual = document.querySelector('#hero-visual');
  const portrait = document.querySelector('#portrait-shell');
  const dataCard = document.querySelector('.card-data');
  const webCard = document.querySelector('.card-web');
  const orbitA = document.querySelector('.orbit-a');
  const orbitB = document.querySelector('.orbit-b');
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (visual && portrait && finePointer && !reducedMotion()) {
    let frame = 0;
    const reset = () => {
      visual.style.setProperty('--mx', '50%');
      visual.style.setProperty('--my', '50%');
      portrait.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
      if (dataCard) dataCard.style.transform = 'translate3d(0,0,0) rotateY(0deg)';
      if (webCard) webCard.style.transform = 'translate3d(0,0,0) rotateY(0deg)';
      if (orbitA) orbitA.style.transform = '';
      if (orbitB) orbitB.style.transform = '';
    };
    visual.addEventListener('pointermove', event => {
      const rect = visual.getBoundingClientRect();
      const x = Math.max(-.5, Math.min(.5, (event.clientX - rect.left) / rect.width - .5));
      const y = Math.max(-.5, Math.min(.5, (event.clientY - rect.top) / rect.height - .5));
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        visual.style.setProperty('--mx', `${(x + .5) * 100}%`);
        visual.style.setProperty('--my', `${(y + .5) * 100}%`);
        portrait.style.transform = `rotateY(${x * 22}deg) rotateX(${-y * 18}deg) translateZ(34px)`;
        if (dataCard) dataCard.style.transform = `translate3d(${x * -24}px,${y * -18}px,72px) rotateY(${x * -10}deg)`;
        if (webCard) webCard.style.transform = `translate3d(${x * 27}px,${y * 22}px,96px) rotateY(${x * 12}deg)`;
        if (orbitA) orbitA.style.transform = `rotate(${-23 + x * 12}deg) translate3d(${x * -12}px,${y * 10}px, -24px)`;
        if (orbitB) orbitB.style.transform = `rotate(${35 + y * 10}deg) translate3d(${x * 14}px,${y * -12}px, -48px)`;
      });
    });
    visual.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      reset();
    });
  }

  // Gentle 3D project-card tilt with a moving blue-violet highlight.
  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion()) {
    document.querySelectorAll('.project-card').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--pointer-x', `${(x + .5) * 100}%`);
        card.style.setProperty('--pointer-y', `${(y + .5) * 100}%`);
        card.style.transform = `perspective(1100px) rotateY(${x * 3.5}deg) rotateX(${-y * 3.5}deg) translateY(-5px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        card.style.setProperty('--pointer-x', '50%');
        card.style.setProperty('--pointer-y', '50%');
      });
    });
  }

  // Lightweight ambient particle network for the hero.
  const canvas = document.querySelector('#particle-field');
  const ctx = canvas?.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && ctx && !reducedMotion()) {
    let width = 0, height = 0, particles = [], raf = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth; height = Math.min(760, document.documentElement.scrollHeight);
      canvas.width = width * dpr; canvas.height = height * dpr;
      canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(62, Math.floor(width / 19));
      particles = Array.from({ length: count }, () => ({ x: Math.random()*width, y: Math.random()*height*.85, vx:(Math.random()-.5)*.18, vy:(Math.random()-.5)*.18 }));
    };
    const draw = () => {
      ctx.clearRect(0,0,width,height);
      for (let i=0;i<particles.length;i++) {
        const p=particles[i]; p.x+=p.vx; p.y+=p.vy;
        if(p.x<0||p.x>width)p.vx*=-1; if(p.y<0||p.y>height*.85)p.vy*=-1;
        ctx.beginPath();ctx.arc(p.x,p.y,1.1,0,Math.PI*2);ctx.fillStyle='rgba(133,170,255,.52)';ctx.fill();
        for(let j=i+1;j<particles.length;j++){const q=particles[j],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);if(d<115){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(104,145,231,${(1-d/115)*.13})`;ctx.lineWidth=.7;ctx.stroke();}}
      }
      raf=requestAnimationFrame(draw);
    };
    resize(); draw(); window.addEventListener('resize', resize, {passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelAnimationFrame(raf);else draw();});
  }
})();
