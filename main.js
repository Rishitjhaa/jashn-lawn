const $ = selector => document.querySelector(selector);
const all = selector => document.querySelectorAll(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const {brand, phone, displayPhone, street, city, directions, embed} = SITE;

all('[data-chat]').forEach(link => {
  const enquiry = link.dataset.chat || 'I would like to enquire about hosting an event at your venue.';
  link.href = 'https://wa.me/' + phone + '?text=' + encodeURIComponent('Hello ' + brand + ', ' + enquiry);
  link.target = '_blank';
  link.rel = 'noopener';
});
$('address').textContent = street + ', ' + city;
$('#directions').href = directions;
$('iframe').src = embed;
$('#phone').href = 'tel:+' + phone;
$('#phone').textContent = displayPhone;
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
const header = $('header'), menu = $('#menu');
function toggle(open) {
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
menu.onclick = () => toggle(!header.classList.contains('open'));
document.addEventListener('click', event => {
  if (event.target !== menu) toggle(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && header.classList.contains('open')) {
    toggle(false);
    menu.focus();
  }
});
header.onfocusout = e => { if (!header.contains(e.relatedTarget)) toggle(false); };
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
  if (!video.hasAttribute('src')) video.src = ASSETS.video;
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
let ticking = false;
function scrollFrame() {
  const y = window.scrollY;
  header.classList.toggle('solid',y > 48);
  if (y < innerHeight * 1.3) video.style.setProperty('--shift',Math.round(y * .09) + 'px');
  ticking = false;
}
scrollFrame();
addEventListener('scroll', () => {
  if (!ticking) requestAnimationFrame(scrollFrame);
  ticking = true;
},{passive:true});

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) {
    entry.target.classList.add('visible');
    reveal.unobserve(entry.target);
  }
},{threshold:.08});
all('.reveal').forEach(el => reveal.observe(el));
all('[data-art]').forEach(img => img.src = ASSETS.editorial[img.dataset.art]);

const photos = Object.values(ASSETS.gallery);
const dialog = $('dialog');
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
  display($('dialog img'),photo);
  $('dialog img').style.maxWidth = Math.min(850,photo.width * 2) + 'px';
  $('dialog figcaption').textContent = photo.title;
}
$('.photo').onclick = $('#photos').onclick = () => {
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
