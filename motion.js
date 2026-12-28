(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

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

  const strip = document.querySelector('.steps');
  if (!strip) return;
  const toggle = document.querySelector('#steps-pause');
  const names = ['table', 'garden', 'wedding', 'bouquet', 'ceremony', 'lights', 'mehndi'];
  const tiles = names.map(name => {
    const img = new Image();
    img.alt = '';
    img.loading = 'lazy';
    img.decoding = 'async';
    img.draggable = false;
    img.src = ASSETS.editorial[name];
    strip.append(img);
    return img;
  });

  let width, count, unit;
  let phase = .3, last = 0, frame = 0, speed = 0;
  let visible = false, paused = false, drag = null;
  // Project equally spaced steps onto a widening scale. Shared edges keep
  // adjacent photos touching, even as each changes size during a drag.
  function draw() {
    const edge = t => Math.expm1(.28 * t) * unit;
    tiles.forEach((tile, i) => {
      const t = (i + 1 - phase + tiles.length) % tiles.length - 1;
      const x = edge(t);
      const size = edge(t + 1) - x;
      tile.style.transform = 'translate3d(' + x + 'px,0,0) scale(' + ((size + .7) / (width * .32)) + ')';
    });
  }
  function resize() {
    width = strip.clientWidth;
    count = width <= 700 ? 4 : 6;
    unit = width / Math.expm1(.28 * count);
    draw();
  }
  resize();
  new ResizeObserver(resize).observe(strip);

  function advance(amount) {
    phase = ((phase + amount) % tiles.length + tiles.length) % tiles.length;
    draw();
  }
  function tick(time) {
    const dt = last ? Math.min(time - last, 50) : 0;
    last = time;
    speed += (.00032 - speed) * (1 - Math.exp(-dt / 260));
    advance(dt * speed);
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    toggle.hidden = reduced.matches;
    if (visible && !paused && !drag && !document.hidden && !reduced.matches) {
      frame = requestAnimationFrame(tick);
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(strip);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  toggle.onclick = () => {
    paused = !paused;
    toggle.textContent = paused ? 'Resume motion' : 'Pause motion';
    sync();
  };
  strip.onpointerdown = e => {
    if (reduced.matches || !e.isPrimary || e.button !== 0) return;
    strip.setPointerCapture(e.pointerId);
    drag = {id:e.pointerId, x:e.clientX, time:e.timeStamp};
    speed = 0;
    sync();
  };
  strip.onpointermove = e => {
    if (drag?.id !== e.pointerId || reduced.matches) return;
    const shift = (drag.x - e.clientX) * count / width;
    speed = Math.max(-.003, Math.min(.003, shift / Math.max(e.timeStamp - drag.time, 8)));
    drag.x = e.clientX;
    drag.time = e.timeStamp;
    advance(shift);
  };
  strip.onlostpointercapture = e => {
    if (drag?.id !== e.pointerId) return;
    if (e.timeStamp - drag.time > 100) speed = 0;
    drag = null;
    sync();
  };
})();