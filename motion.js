(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const hero = document.querySelector('.hero');
  if (hero) {
    let pending = false;
    function paintHero() {
      pending = false;
      if (reduced.matches) {
        hero.style.removeProperty('transform');
        hero.style.removeProperty('--shade');
        return;
      }
      const t = Math.max(0,Math.min(1,scrollY / hero.offsetHeight));
      const depth = 1-Math.pow(1-t,2);
      hero.style.transform = t ? 'scale('+(1-.14*depth)+')' : '';
      hero.style.setProperty('--shade',depth*.66);
    }
    function queueHero() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(paintHero);
    }
    new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) window.addEventListener('scroll',queueHero,{passive:true});
      else window.removeEventListener('scroll',queueHero);
      queueHero();
    }).observe(hero.parentElement);
    window.addEventListener('resize',queueHero);
    reduced.addEventListener('change',queueHero);
    paintHero();
  }

  const panels = new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      panels.unobserve(target);
      if (!reduced.matches) target.classList.add(target.matches('img')?'fold-in':'folio-in');
    }
  },{threshold:.08});
  document.querySelectorAll('article.landscape img, .chapter, .invitation, #location, footer, .cgrp-h, .ct img')
    .forEach(el=>panels.observe(el));

  // Use the browser's actual line breaks, including italic runs and explicit breaks.
  function liftLines(block) {
    const original = [...block.childNodes];
    const copy = block.cloneNode(true);
    const walker = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const tokens = node.data.split(/(\s+)/).map(text => {
        if (!text.trim()) return text;
        const mask = document.createElement('span');
        const word = document.createElement('span');
        mask.className = 'rise-mask';
        word.className = 'rise-word';
        word.textContent = text;
        mask.append(word);
        return mask;
      });
      node.replaceWith(...tokens);
    }
    block.replaceChildren(...copy.childNodes);
    const masks = [...block.querySelectorAll('.rise-mask')];
    const tops = masks.map(el => el.getBoundingClientRect().top);
    let line = 0;
    masks.forEach((mask, i) => {
      if (i && tops[i] - tops[i-1] > 4) line++;
      mask.style.setProperty('--delay', Math.min(line * 95, 380) + 'ms');
    });
    // Restore the original inline layout once the last line has landed.
    setTimeout(() => block.replaceChildren(...original), 750 + Math.min(line * 95, 380));
  }

  const lines = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      lines.unobserve(entry.target);
      if (!reduced.matches) liftLines(entry.target);
    }
  }, {threshold: .12});
  document.querySelectorAll('main h1, main h2, .editorial p, #traditions p, .invitation p')
    .forEach(block => lines.observe(block));

  const story = document.querySelector('.stage-story');
  if (story) setupStage(story);

  function setupStage(root) {
    const pin = root.querySelector('.welcome');
    const curtain = root.querySelector('.stage-curtain');
    const layers = [...root.querySelectorAll('.stage-frames img, .stage-thought')];
    const end = root.querySelector('.stage-end');
    const credit = root.querySelector('small');
    const enoughRoom = matchMedia('(min-height: 510px)');
    let active = false, frame = 0, previous = -1;

    // Overlap the expanding frames, leaving time to read at both ends.
    const interval = (t, start, finish) => Math.max(0, Math.min(1, (t - start) / (finish - start)));
    function drawStage() {
      frame = 0;
      const box = root.getBoundingClientRect();
      const bar = parseFloat(getComputedStyle(pin).top);
      const t = interval(bar - box.top, 0, box.height - pin.offsetHeight);
      if (previous === t) return;
      previous = t;
      curtain.style.transform = 'scaleX(' + interval(t, .015, .27) + ')';
      layers.forEach((layer, i) => {
        const start = .20 + i * .10;
        const amount = interval(t, start, start + .24);
        layer.style.transform = 'scale(' + amount + ')';
      });
      const wipe = interval(t, .84, .97);
      end.style.clipPath = 'inset(0 ' + (50 * (1 - wipe)) + '%)';
      credit.style.opacity = 1 - interval(t, .6, .76);
    }
    function schedule() {
      if (active && !frame) frame = requestAnimationFrame(drawStage);
    }
    function configure() {
      active = enoughRoom.matches && !reduced.matches;
      root.classList.toggle('is-staged', active);
      cancelAnimationFrame(frame);
      previous = -1;
      frame = 0;
      if (active) {
        drawStage();
        window.addEventListener('scroll', schedule, {passive:true});
      } else {
        window.removeEventListener('scroll', schedule);
        end.style.removeProperty('clip-path');
        credit.style.removeProperty('opacity');
        layers.forEach(layer => layer.style.removeProperty('transform'));
      }
    }
    reduced.addEventListener('change', configure);
    enoughRoom.addEventListener('change', configure);
    window.addEventListener('resize', schedule);
    new ResizeObserver(schedule).observe(document.querySelector('main'));
    configure();
  }

  const strip = document.querySelector('.steps');
  if (!strip) return;
  const touch = matchMedia('(pointer:coarse)');
  const tiles = ['table','garden','wedding','bouquet','ceremony','lights','mehndi'].map(name=>{
    const img = new Image();
    img.alt = document.querySelector('[data-art="'+name+'"][alt]:not([alt=""])').alt;
    img.loading = 'lazy';
    img.draggable = false;
    img.src = ASSETS.editorial[name];
    strip.append(img);
    return img;
  });
  let phase = .3, drag, frame;
  function draw() {
    frame = 0;
    const box = strip.getBoundingClientRect();
    const width = box.width;
    if (!width) return;
    const count = width <= 700 ? 4 : 6;
    const progress = touch.matches || reduced.matches ? 0 :
      Math.max(0, Math.min(1,(innerHeight-box.top)/(innerHeight+box.height)));
    const offset = phase + progress * tiles.length;
    const edge = t => Math.expm1(.28*t)*width/Math.expm1(.28*count);
    tiles.forEach((tile,i)=>{
      const t = (i+1-offset+tiles.length*2)%tiles.length-1;
      const x = edge(t), size = edge(t+1)-x;
      tile.style.transform = 'translate3d('+x+'px,0,0) scale('+((size+.7)/(width*.32))+')';
      tile.tabIndex = x+size>12 && x<width-12 ? 0 : -1;
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function move(delta) {
    phase = ((phase+delta)%tiles.length+tiles.length)%tiles.length;
    schedule();
  }
  new ResizeObserver(schedule).observe(strip);
  let visible = false;
  function syncScroll() {
    if (visible && !touch.matches && !reduced.matches) {
      window.addEventListener('scroll',schedule,{passive:true});
    } else window.removeEventListener('scroll',schedule);
    schedule();
  }
  reduced.addEventListener('change',syncScroll);
  touch.addEventListener('change',syncScroll);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    syncScroll();
  }).observe(strip);
  document.querySelector('#step-next').onclick = ()=>move(1);
  strip.onpointerdown = e=>{
    if (!e.isPrimary || e.button!==0) return;
    drag = {id:e.pointerId,start:e.clientX,last:e.clientX,sliding:false};
    e.target.setPointerCapture(e.pointerId);
  };
  strip.onpointermove = e=>{
    if (drag?.id!==e.pointerId) return;
    if (!drag.sliding && Math.abs(drag.start-e.clientX)<6) return;
    drag.sliding = true;
    move((drag.last-e.clientX)*(strip.clientWidth<=700?4:6)/strip.clientWidth);
    drag.last = e.clientX;
  };
  strip.addEventListener('click',e=>{
    if (e.detail && drag?.sliding) e.stopPropagation();
  });
  strip.onpointercancel = ()=>drag=null;
  draw();
})();
