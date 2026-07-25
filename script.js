/* =====================================================
   PARA YANIN — SCRIPT PRINCIPAL
   ===================================================== */
document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =====================================================
     1) PANTALLA DE ENTRADA
     ===================================================== */
  const introScreen = document.getElementById('intro-screen');
  const enterBtn = document.getElementById('enter-btn');
  const mainContent = document.getElementById('main-content');

  function enterSite(){
    introScreen.classList.add('hidden');
    mainContent.classList.add('visible');
    document.body.style.overflow = 'auto';
    // Pequeño impulso de corazones al entrar
    burstHeartsAt(window.innerWidth / 2, window.innerHeight / 2, 18);
  }

  document.body.style.overflow = 'hidden';
  enterBtn.addEventListener('click', enterSite);

  /* =====================================================
     2) CANVAS DE ESTRELLAS Y PARTÍCULAS DE FONDO
     ===================================================== */
  const canvas = document.getElementById('star-canvas');
  const ctx = canvas.getContext('2d');
  let stars = [];
  let sparkles = [];

  function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = document.documentElement.scrollHeight;
  }

  function createStars(){
    stars = [];
    const count = Math.floor((window.innerWidth * window.innerHeight) / 9000);
    for(let i = 0; i < count; i++){
      stars.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 1.4 + 0.3,
        alpha: Math.random(),
        speed: Math.random() * 0.015 + 0.004,
        dir: Math.random() > 0.5 ? 1 : -1
      });
    }
  }

  function drawStars(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for(const s of stars){
      s.alpha += s.speed * s.dir;
      if(s.alpha <= 0.1 || s.alpha >= 1){ s.dir *= -1; }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(253, 241, 245, ${s.alpha})`;
      ctx.fill();
    }
    if(!prefersReducedMotion){
      requestAnimationFrame(drawStars);
    }
  }

  resizeCanvas();
  createStars();
  drawStars();

  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      resizeCanvas();
      createStars();
      if(prefersReducedMotion) drawStars();
    }, 200);
  });

  /* =====================================================
     3) CORAZONES FLOTANTES AMBIENTALES
     ===================================================== */
  const heartsContainer = document.getElementById('floating-hearts');
  const heartSymbols = ['❤','💕','💗','♡'];

  function spawnFloatingHeart(){
    if(prefersReducedMotion) return;
    const heart = document.createElement('span');
    heart.className = 'floating-heart';
    heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
    const size = Math.random() * 16 + 12;
    heart.style.left = Math.random() * 100 + 'vw';
    heart.style.fontSize = size + 'px';
    heart.style.setProperty('--drift', (Math.random() * 120 - 60) + 'px');
    const duration = Math.random() * 6 + 8;
    heart.style.animationDuration = duration + 's';
    heartsContainer.appendChild(heart);
    setTimeout(() => heart.remove(), duration * 1000 + 500);
  }

  setInterval(spawnFloatingHeart, 900);
  for(let i = 0; i < 6; i++){ setTimeout(spawnFloatingHeart, i * 300); }

  /* =====================================================
     4) CURSOR CON BRILLO (desktop)
     ===================================================== */
  const cursorGlow = document.getElementById('cursor-glow');
  window.addEventListener('mousemove', (e) => {
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
  });

  /* =====================================================
     5) BARRA DE PROGRESO DE LECTURA
     ===================================================== */
  const progressBar = document.getElementById('progress-bar');
  function updateProgressBar(){
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateProgressBar, { passive: true });

  /* =====================================================
     6) SCROLL REVEAL (IntersectionObserver)
     ===================================================== */
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, idx) => {
      if(entry.isIntersecting){
        const el = entry.target;
        const delay = Array.from(el.parentElement?.querySelectorAll('.reveal') || [])
          .indexOf(el);
        setTimeout(() => el.classList.add('in-view'), Math.min(delay, 6) * 90);
        revealObserver.unobserve(el);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* =====================================================
     7) REPRODUCTOR DE MÚSICA
     ===================================================== */
  const audio = document.getElementById('song-audio');
  const playBtn = document.getElementById('play-btn');
  const playIcon = document.getElementById('play-icon');
  const pauseIcon = document.getElementById('pause-icon');
  const progressTrack = document.getElementById('progress-track');
  const progressFill = document.getElementById('progress-fill');
  const progressThumb = document.getElementById('progress-thumb');
  const currentTimeEl = document.getElementById('current-time');
  const durationTimeEl = document.getElementById('duration-time');
  const musicCover = document.getElementById('music-cover');
  const equalizer = document.getElementById('equalizer');

  function formatTime(sec){
    if(isNaN(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  playBtn.addEventListener('click', () => {
    // Si no hay una fuente de audio cargada aún, avisamos suavemente.
    const hasSrc = audio.querySelector('source')?.getAttribute('src');
    if(!hasSrc){
      playBtn.classList.add('shake-hint');
      setTimeout(() => playBtn.classList.remove('shake-hint'), 500);
      return;
    }
    if(audio.paused){
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  });

  audio.addEventListener('play', () => {
    playIcon.style.display = 'none';
    pauseIcon.style.display = 'inline';
    musicCover.classList.add('playing');
    equalizer.classList.add('playing');
  });

  audio.addEventListener('pause', () => {
    playIcon.style.display = 'inline';
    pauseIcon.style.display = 'none';
    musicCover.classList.remove('playing');
    equalizer.classList.remove('playing');
  });

  audio.addEventListener('loadedmetadata', () => {
    durationTimeEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener('timeupdate', () => {
    const pct = (audio.currentTime / (audio.duration || 1)) * 100;
    progressFill.style.width = pct + '%';
    progressThumb.style.left = pct + '%';
    currentTimeEl.textContent = formatTime(audio.currentTime);
  });

  audio.addEventListener('ended', () => {
    playIcon.style.display = 'inline';
    pauseIcon.style.display = 'none';
    musicCover.classList.remove('playing');
    equalizer.classList.remove('playing');
  });

  function seekAudio(clientX){
    const rect = progressTrack.getBoundingClientRect();
    const pct = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    if(audio.duration){
      audio.currentTime = pct * audio.duration;
    }
  }
  progressTrack.addEventListener('click', (e) => seekAudio(e.clientX));

  /* =====================================================
     8) LA ARAÑITA QUE VIAJA A LA MONTAÑA
     ===================================================== */
  const spiderPath = document.getElementById('spider-path');
  const spider = document.getElementById('spider');
  const mountainScene = document.getElementById('mountain-scene');
  const mountainSvg = document.getElementById('mountain-svg');
  const mountainCaption = document.getElementById('mountain-caption');
  const flagGoal = document.getElementById('flag-goal');

  const captions = [
    'Sigue avanzando, pasito a pasito...',
    'Aunque sea despacio, nunca se detiene...',
    'Cada esfuerzo la acerca más a ti...',
    'Ya casi llega a la cima...',
    '¡Lo logró! Así como yo siempre llegaré a ti.'
  ];

  let spiderProgress = 0; // 0 a 1
  let spiderAnimId = null;
  let spiderArrived = false;
  const pathLength = spiderPath.getTotalLength();

  function positionSpider(progress){
    const point = spiderPath.getPointAt(progress * pathLength);
    // Convertimos coordenadas del viewBox a porcentaje relativo al contenedor
    const viewBox = mountainSvg.viewBox.baseVal;
    const xPct = (point.x / viewBox.width) * 100;
    const yPct = (point.y / viewBox.height) * 100;
    spider.style.left = xPct + '%';
    spider.style.top = yPct + '%';

    const captionIndex = Math.min(Math.floor(progress * (captions.length - 1)), captions.length - 1);
    mountainCaption.textContent = captions[captionIndex];
  }

  function updateSpiderByScroll(){
    const rect = mountainScene.getBoundingClientRect();
    const winH = window.innerHeight;
    // progreso basado en cuánto de la escena ha cruzado el viewport
    const total = rect.height + winH * 0.6;
    const traveled = winH * 0.85 - rect.top;
    let progress = traveled / total;
    progress = Math.min(Math.max(progress, 0), 1);
    spiderProgress = progress;
    positionSpider(progress);

    if(progress >= 0.98 && !spiderArrived){
      spiderArrived = true;
      celebrateArrival();
    } else if(progress < 0.98){
      spiderArrived = false;
    }
  }

  function celebrateArrival(){
    flagGoal.style.transformOrigin = 'bottom center';
    flagGoal.animate(
      [
        { transform: 'translate(430px,60px) scale(1)' },
        { transform: 'translate(430px,60px) scale(1.3)' },
        { transform: 'translate(430px,60px) scale(1)' }
      ],
      { duration: 700, easing: 'ease-out' }
    );
    const sceneRect = mountainScene.getBoundingClientRect();
    burstHeartsAt(sceneRect.left + sceneRect.width * 0.45, sceneRect.top + sceneRect.height * 0.2, 10);
  }

  positionSpider(0);
  window.addEventListener('scroll', updateSpiderByScroll, { passive: true });
  window.addEventListener('resize', () => positionSpider(spiderProgress));

  /* Estrellitas decorativas dentro del SVG de montañas */
  const starGroup = document.getElementById('star-sparkles');
  for(let i = 0; i < 40; i++){
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', Math.random() * 1000);
    c.setAttribute('cy', Math.random() * 160);
    c.setAttribute('r', Math.random() * 1.3 + 0.3);
    c.setAttribute('fill', '#fdf1f5');
    c.setAttribute('opacity', (Math.random() * 0.7 + 0.2).toFixed(2));
    if(!prefersReducedMotion){
      const dur = (Math.random() * 3 + 2).toFixed(2);
      c.innerHTML = `<animate attributeName="opacity" values="0.1;0.9;0.1" dur="${dur}s" repeatCount="indefinite"/>`;
    }
    starGroup.appendChild(c);
  }

  /* =====================================================
     9) CARTA DE AMOR (sobre que se abre)
     ===================================================== */
  const envelope = document.getElementById('envelope');
  const letterHint = document.getElementById('letter-hint');

  envelope.addEventListener('click', () => {
    const isOpen = envelope.classList.toggle('open');
    letterHint.textContent = isOpen ? 'toca de nuevo para cerrar el sobre' : 'toca el sobre para abrirlo';
    if(isOpen){
      const rect = envelope.getBoundingClientRect();
      burstHeartsAt(rect.left + rect.width / 2, rect.top, 14);
    }
  });
  envelope.addEventListener('keypress', (e) => {
    if(e.key === 'Enter' || e.key === ' '){ envelope.click(); }
  });
  envelope.setAttribute('tabindex', '0');
  envelope.setAttribute('role', 'button');
  envelope.setAttribute('aria-label', 'Abrir carta de amor');

  /* =====================================================
     10) BOTÓN FINAL: EXPLOSIÓN DE CORAZONES
     ===================================================== */
  const heartButton = document.getElementById('heart-button');
  const heartBurstContainer = document.getElementById('heart-burst');

  function burstHeartsAt(x, y, count = 16){
    if(prefersReducedMotion) return;
    for(let i = 0; i < count; i++){
      const h = document.createElement('span');
      h.className = 'burst-heart';
      h.textContent = ['❤','💕','💛','✨'][Math.floor(Math.random() * 4)];
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 220 + 80;
      h.style.setProperty('--bx', Math.cos(angle) * distance + 'px');
      h.style.setProperty('--by', Math.sin(angle) * distance + 'px');
      h.style.left = x + 'px';
      h.style.top = y + 'px';
      h.style.animationDelay = (Math.random() * 0.2) + 's';
      heartBurstContainer.appendChild(h);
      setTimeout(() => h.remove(), 2000);
    }
  }

  heartButton.addEventListener('click', (e) => {
    burstHeartsAt(e.clientX, e.clientY, 26);
  });

  /* =====================================================
     11) FECHA EN EL CIERRE
     ===================================================== */
  const closingDate = document.getElementById('closing-date');
  const today = new Date();
  const months = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
  closingDate.textContent = `Hecho con amor — ${today.getDate()} de ${months[today.getMonth()]} de ${today.getFullYear()}`;

  /* =====================================================
     12) PÉTALOS FLOTANTES EN LA PANTALLA DE ENTRADA
     ===================================================== */
  const introPetals = document.querySelector('.intro-petals');
  if(introPetals && !prefersReducedMotion){
    for(let i = 0; i < 14; i++){
      const petal = document.createElement('span');
      petal.textContent = ['✿','❀','♡'][Math.floor(Math.random() * 3)];
      petal.style.position = 'absolute';
      petal.style.left = Math.random() * 100 + '%';
      petal.style.top = '-30px';
      petal.style.fontSize = (Math.random() * 14 + 10) + 'px';
      petal.style.color = 'rgba(232,163,184,0.5)';
      petal.style.animation = `floatUp ${Math.random() * 5 + 6}s linear ${Math.random() * 4}s infinite`;
      petal.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
      introPetals.appendChild(petal);
    }
  }

});
