const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const {brand, phone, street, city, directions, embed} = SITE;

$('address').textContent = street + ', ' + city;
$('#map-link').href = $('#directions').href = directions;
$('iframe').src = embed;
$('#call').href = 'tel:+' + phone;

const schema = document.createElement('script');
schema.type = 'application/ld+json';
schema.textContent = JSON.stringify({
  '@context':'https://schema.org', '@type':'EventVenue', name:brand, alternateName:'Jashn Lawn',
  telephone:'+' + phone, hasMap:directions,
  address:{'@type':'PostalAddress',streetAddress:street,addressLocality:'Lucknow',addressRegion:'Uttar Pradesh',postalCode:'226010',addressCountry:'IN'}
});
document.head.append(schema);

if (ASSETS.logo) all('.brand').forEach(link => {
  const logo = new Image();
  logo.alt = brand;
  logo.onload = () => link.replaceChildren(logo);
  logo.src = ASSETS.logo;
});
const header = $('header'), menu = $('#menu'), drawer = $('#drawer');
menu.onclick = () => {
  drawer.showModal();
  menu.setAttribute('aria-expanded','true');
  $('.sheet-content').scrollTop = 0;
};
drawer.onclose = () => menu.setAttribute('aria-expanded',String(drawer.open));
drawer.onclick = event => {
  if (event.target === drawer || event.target.closest('button, a')) drawer.close();
};
const video = $('video'), motion = $('#motion');
video.poster = ASSETS.poster;
video.muted = true;
let paused = false;
let failed = false;
function syncVideo() {
  if (failed) return;
  if (reduced.matches || paused || document.hidden || $('.hero').getBoundingClientRect().bottom <= 0) {
    video.pause();
    return;
  }
  if (!video.hasAttribute('src')) video.src = matchMedia('(max-aspect-ratio: 3/4)').matches ? ASSETS.portraitVideo : ASSETS.video;
  video.play().catch(() => motion.textContent = 'Play background video');
}
video.onerror = () => {
  failed = true;
  motion.hidden = true;
  video.removeAttribute('src');
  video.load();
};
motion.onclick = () => {
  paused = !video.paused;
  syncVideo();
};
video.onplaying = () => motion.textContent = 'Pause background video';
video.onpause = () => motion.textContent = 'Play background video';
function preference() {
  motion.hidden = failed || reduced.matches;
  syncVideo();
}
preference();
reduced.addEventListener('change',preference);
document.addEventListener('visibilitychange',syncVideo);
new IntersectionObserver(syncVideo).observe($('.hero'));
new IntersectionObserver(([entry]) => header.classList.toggle('solid', !entry.isIntersecting)).observe($('#header-trigger'));

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    reveal.unobserve(entry.target);
  }
},{threshold:.08});
all('.reveal').forEach(el => reveal.observe(el));
all('[data-art]').forEach(img => img.src = ASSETS.editorial[img.dataset.art]);

const photos = Object.values(ASSETS.gallery);
const dialog = $('#gallery');
function display(img, photo) {
  img.alt = photo.alt;
  img.src = photo.src;
  img.style.filter = photo.grade;
}
display($('#hall'), ASSETS.gallery.hall);
let current = 0;
function show(n) {
  current = (n + photos.length) % photos.length;
  const photo = photos[current];
  display($('#gallery img'),photo);
  $('#gallery img').style.maxWidth = Math.min(850,photo.width * 2) + 'px';
  $('#gallery figcaption').textContent = photo.title;
}
$('.photo').onclick = () => {
  show(photos.indexOf(ASSETS.gallery.hall));
  dialog.showModal();
};
$('#prev').onclick = () => show(current - 1);
$('#next').onclick = () => show(current + 1);
dialog.onkeydown = e => {
  if (e.key === 'ArrowLeft') show(current - 1);
  if (e.key === 'ArrowRight') show(current + 1);
};
let start;
dialog.ontouchstart = e => start = e.touches[0].clientX;
dialog.ontouchend = e => {
  const delta = start - e.changedTouches[0].clientX;
  if (Math.abs(delta) > 55) show(current + Math.sign(delta));
};
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
