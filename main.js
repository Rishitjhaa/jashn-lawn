(() => {
const S = window.SITE, $ = s => document.querySelector(s);
const wa = msg => `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(msg)}`;
// figure with named placeholder: if the image is missing, the file path is shown instead
const fig = (src, alt, cls = "", z = "") => `<figure class="ph ${cls}" data-ph="${src}"${z ? ` data-zoom="${z}" tabindex="0" role="button" aria-label="View larger: ${alt}"` : ""}><img src="${src}" alt="${alt}" loading="lazy" onerror="this.remove()"></figure>`;
const head = (t) => `<div class="head reveal"><h2>${t}</h2></div>`;

$("#navL").innerHTML = S.nav.map(n => `<li><a href="${n[1]}">${n[0]}</a></li>`).join("");
$("#hdrCta").href = wa(`Hello ${S.brand}, I would like to enquire about an event.`);
const tel = "tel:" + (S.contact.phone || "").replace(/[^\d+]/g, "");
const lg = $("#logo");
lg.innerHTML = `<img class="brand-banner" src="${S.logo.banner}" alt="${S.brand}" width="1280" height="181" fetchpriority="high">`;

$("#hero").innerHTML = `<div class="hero-bg ph" data-ph="${S.hero.img}"><img src="${S.hero.img}" alt="" fetchpriority="high" onerror="this.remove()"></div>
 <div class="hero-in"><h1>${S.hero.title}</h1><p>${S.hero.sub}</p>
 <div class="btns"><a class="btn" href="${tel}">Call now</a><a class="btn ghost" href="${wa(`Hello ${S.brand}, I would like to enquire about an event.`)}" target="_blank" rel="noopener">WhatsApp</a><a class="btn ghost" href="venue-catalogue.html">Explore</a></div></div>`;

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
$('#hero').insertAdjacentHTML('beforeend','<button class="pause" aria-label="Pause background video" hidden></button>');
mountHero($('.hero-bg'));
function mountHero(scene) {
  const pause = $('.pause');

  const video = document.createElement('video');
  video.autoplay = video.muted = video.loop = video.playsInline = true;
  video.setAttribute('aria-hidden','true');
  video.poster = ASSETS.poster;
  let manualPause = false;
  function updateButton() {
    pause.hidden = reduced.matches || !video.isConnected;
    pause.setAttribute('aria-label', video.paused ? 'Play background video' : 'Pause background video');
    pause.classList.toggle('paused', video.paused);
  }
  function fallback() {
    video.remove();
    pause.hidden = true;
  }
  function play() {
    video.play().catch(error => {
      if (error.name === 'NotAllowedError') updateButton();
      else if (error.name !== 'AbortError') fallback();
    });
  }
  video.onerror = fallback;
  video.onplaying = () => {
    video.classList.add('ready');
    updateButton();
  };
  video.onpause = updateButton;
  pause.onclick = () => {
    manualPause = !video.paused;
    if (manualPause) video.pause();
    else play();
  };
  function syncMotion() {
    if (reduced.matches) {
      video.pause();
      fallback();
      return;
    }
    manualPause = false;
    scene.append(video);
    video.src = ASSETS.video;
    play();
  }
  reduced.addEventListener('change', syncMotion);
  syncMotion();
  new IntersectionObserver(([entry]) => {
    if (manualPause || !video.isConnected) return;
    if (entry.isIntersecting) play();
    else video.pause();
  }).observe(scene);
}

$("#intro").innerHTML = `<small>${S.intro.eyebrow}</small><h2>${S.intro.title}</h2>${S.intro.text.split(/\n\n/).map(p => `<p>${p}</p>`).join("")}`;

const still0 = matchMedia("(prefers-reduced-motion:reduce)").matches;
const catHref = i => "venue-catalogue.html" + (S.catalogue && S.catalogue.groups && S.catalogue.groups[i] ? "#" + S.catalogue.groups[i].id : "");
const vcap = v => `<div class="vcap"><h3>${v.name}</h3><p>${v.text}</p><a class="link" href="${catHref(S.venues.indexOf(v))}">Explore venue</a></div>`;
const [V1, V2] = S.venues;
$("#venue").innerHTML = head("The Venue") + (still0
  ? `<div class="venues">` + S.venues.map((v, i) => `<article class="vcard reveal mask" id="venue-${i}">${fig(v.img, v.name, "", "venue")}<h3>${v.name}</h3><p>${v.text}</p><a class="link" href="${catHref(i)}">Explore venue</a></article>`).join("") + `</div>`
  : `<div class="vstage" id="vstage"><div class="vpin">
      <div class="vl vB">${fig(V2.img, V2.name, "", "venue")}${vcap(V2)}</div><div class="vbar"></div>
      <div class="vl vA">${fig(V1.img, V1.name, "", "venue")}${vcap(V1)}</div>
      <a class="vlab l" href="#venue" data-venue="0"><b>${V1.name}</b><span>${V1.text}</span></a><a class="vlab r" href="#venue" data-venue="1"><b>${V2.name}</b><span>${V2.text}</span></a></div></div>`);

const CN = S.celebrate.length;
$("#celebrate").className = "stackSec";
$("#celebrate").innerHTML = `<div class="stack" id="stack" style="--n:${CN}"><div class="stack-pin"><div class="cap"><h2>Celebrate Beautifully</h2><small id="capN"></small><h3 id="capT"></h3></div><div class="cards">${S.celebrate.map((c, i) => `<div class="card" style="z-index:${CN - i}">${fig(c[1], c[0], "", "celebrate")}</div>`).join("")}</div></div></div>`;

const st = S.statement;
$("#statement").innerHTML = `<blockquote>${st.quote}</blockquote><p>${st.text}</p><div class="stats">` +
  st.stats.map(s => `<div><b>${s[0]}</b><span>${s[1]}</span></div>`).join("") + `</div>`;

const gl = []; while (gl.length < 12) S.gallery.forEach(g => gl.length < 12 && gl.push(g));
$("#gallery").innerHTML = `<div class="ring reveal" id="ring" tabindex="0" role="group" aria-label="Photo gallery. Drag or use arrow keys to rotate."><div class="ring-c"><h2>Gallery</h2><p>Drag to explore</p></div>` +
  gl.map((g, i) => `<div class="rt"${i >= S.gallery.length ? ' aria-hidden="true"' : ""}>${fig(g[0], i >= S.gallery.length ? "" : g[1], "", "gallery")}</div>`).join("") + `</div>`;

// ---- Venue details + Location + structured data (optional: driven by config-extra.js) ----
const isPh = v => !v || /\[|\]|XXX/i.test(v), esc = t => String(t).replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[m]);
const showPh = S.showPlaceholders !== false, ph = t => `<span class="todo" title="Placeholder – add the real information in config-extra.js">${esc(t)}</span>`;
const val = (v, fb) => !isPh(v) ? esc(v) : showPh ? ph(v || fb) : "";
if (S.details) {
  $("#venue").insertAdjacentHTML("beforeend", `<div class="vdetails">` + S.details.map((d, i) => {
    const v = S.venues[i] || {}, nm = v.name || d.id, fac = (d.facilities || []).filter(f => !isPh(f));
    const rows = (d.fields || []).map(f => { const x = val(f[1], "[To be confirmed]"); return x ? `<div><dt>${esc(f[0])}</dt><dd>${x}</dd></div>` : ""; }).join("");
    const accommodation = (d.accommodation || []).map(a => `<div class="accommodation-item"><h4>${esc(a.title)}</h4>${a.text ? `<p>${esc(a.text)}</p>` : ""}</div>`).join("");
    const fl = accommodation ? `<div class="accommodation">${accommodation}</div>` : fac.length ? `<ul>${fac.map(f => `<li>${esc(f)}</li>`).join("")}</ul>` : showPh ? `<p class="vd-f">${ph("[Facilities to be confirmed]")}</p>` : "";
    return `<article class="vd reveal" id="${esc(d.id)}"><small>${esc(d.label)}</small><h3>${esc(nm)}</h3><p>${esc(d.desc || v.text || "")}</p>${rows ? `<dl>${rows}</dl>` : ""}${fl}<a class="link" href="${catHref(i)}">Explore ${esc(nm)}</a></article>`;
  }).join("") + `</div>`);
}
const L = S.location, ct = S.contact || {};
if (L && $("#location")) {
  const emb = /^https:\/\/www\.google\.com\/maps\/embed/.test(L.embedUrl || "");
  if (L.embedUrl && !emb) console.warn("config-extra.js: embedUrl must start with https://www.google.com/maps/embed – map not shown.");
  const dir = /^https:\/\//.test(L.directionsUrl || "") ? L.directionsUrl : "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(L.mapQuery || S.brand + ", Lucknow, Uttar Pradesh");
  const addr = !isPh(L.streetAddress) ? esc(L.streetAddress) : !isPh(ct.address) ? esc(ct.address) : showPh ? ph(L.streetAddress || ct.address || "[Address to be confirmed]") : "Lucknow, Uttar Pradesh";
  const tel = (ct.phone || "").replace(/[^\d+]/g, ""), hrs = val(L.hours, "[Visiting hours to be confirmed]");
  const map = emb ? `<iframe src="${esc(L.embedUrl)}" title="Map: location of ${esc(S.brand)}" loading="eager" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
    : showPh ? `<div class="map-ph"><b>Map placeholder</b><span>Add the Google Maps embed link (embedUrl) in config-extra.js</span></div>` : "";
  $("#location").innerHTML = `<div class="head reveal"><h2>${esc(L.title)}</h2></div><div class="loc${map ? "" : " no-map"}"><div class="loc-i reveal"><p>${esc(L.intro)}</p><dl><div><dt>Address</dt><dd>${addr}</dd></div>` +
    (ct.phone ? `<div><dt>Phone</dt><dd>${tel.replace(/\D/g, "").length >= 10 ? `<a href="tel:${esc(tel)}">${esc(ct.phone)}</a>` : esc(ct.phone)}</dd></div>` : "") +
    (hrs ? `<div><dt>Hours</dt><dd>${hrs}</dd></div>` : "") + `</dl><a class="btn dark" href="${esc(dir)}" target="_blank" rel="noopener">Get directions</a></div>` + (map ? `<div class="map reveal">${map}</div>` : "") + `</div>`;
}
if (S.seo) {   // structured data from verified fields only (no hours, ratings, prices or guessed coordinates)
  const sd = { "@context": "https://schema.org", "@type": "EventVenue", name: S.brand, address: { "@type": "PostalAddress", addressLocality: "Lucknow", addressRegion: "Uttar Pradesh", addressCountry: "IN" } };
  const md = document.querySelector('meta[name="description"]'); if (md) sd.description = md.content;
  if (!isPh(ct.phone)) sd.telephone = ct.phone;
  if (L && !isPh(L.streetAddress)) sd.address.streetAddress = L.streetAddress;
  if (L && typeof L.lat === "number" && typeof L.lng === "number") sd.geo = { "@type": "GeoCoordinates", latitude: L.lat, longitude: L.lng };
  if (S.seo.siteUrl) sd.url = S.seo.siteUrl;
  if (Array.isArray(S.seo.sameAs) && S.seo.sameAs.length) sd.sameAs = S.seo.sameAs;
  const js = document.createElement("script"); js.type = "application/ld+json"; js.textContent = JSON.stringify(sd).replace(/</g, "\\u003c"); document.head.append(js);
}

// ---- Client reviews: genuine reviews from config-extra.js (otherwise labelled placeholders). Staggered entrance; click a card to expand/collapse (one open at a time). ----
const R = S.reviews, rvReal = ((R && R.items) || []).filter(x => x && !isPh(x.text)), rvPh = !rvReal.length, rvOn = !!R && (!rvPh || showPh);
if (rvOn) {
  const phText = "[Genuine client review to be supplied. Add the reviewer's exact wording in config-extra.js (reviews.items). Longer reviews are shortened here and open in full when the card is clicked.]";
  const cards = rvPh ? [0, 1, 2].map(() => ({ name: "[Guest name]", event: "[Event type]", text: phText, ph: 1 })) : rvReal;
  $("#reviews").innerHTML = head(esc(R.title || "What Our Guests Say")) + `<div class="rv"><div class="rv-track" aria-label="Client reviews">` +
    cards.map((x, k) => `<figure class="rv-c${x.ph ? " is-ph" : ""}" style="--i:${k}">${!x.ph && x.rating >= 1 && x.rating <= 5 ? `<div class="rv-s" role="img" aria-label="${x.rating} out of 5 stars">${"★".repeat(Math.round(x.rating))}</div>` : ""}<div class="rv-q"><blockquote>${x.ph ? ph(x.text) : esc(x.text)}</blockquote></div><figcaption><b>${x.ph ? ph(x.name) : esc(x.name || "")}</b>${x.event ? `<span>${x.ph ? ph(x.event) : esc(x.event)}</span>` : ""}</figcaption><i class="rv-more" aria-hidden="true">Read more</i></figure>`).join("") +
    `</div>${cards.length > 1 ? `<div class="rv-nav"><button type="button" aria-label="Previous review" data-rv="-1">&lsaquo;</button><button type="button" aria-label="Next review" data-rv="1">&rsaquo;</button></div>` : ""}</div>` +
    (/^https:\/\//.test(R.googleUrl || "") ? `<p class="rv-g"><a class="link" href="${esc(R.googleUrl)}" target="_blank" rel="noopener">Read more reviews on Google</a></p>` : "");
  const cs = [...document.querySelectorAll(".rv-c")], still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fit = c => {                                   // collapsed = 4 lines; cards whose text already fits are not expandable
    const q = c.querySelector(".rv-q"), bq = q.firstElementChild, lh = parseFloat(getComputedStyle(bq).lineHeight) || 30, max = Math.round(lh * 4);
    const long = bq.scrollHeight > max + 2; c.classList.toggle("xp", long); if (long) { c.setAttribute("tabindex", "0"); c.setAttribute("role", "button"); } else { c.removeAttribute("tabindex"); c.removeAttribute("role"); }
    q.style.maxHeight = long && !c.classList.contains("open") ? max + "px" : bq.scrollHeight + "px";
    if (long) c.setAttribute("aria-expanded", c.classList.contains("open")); else c.removeAttribute("aria-expanded");
  };
  const toggle = c => { if (!c.classList.contains("xp")) return; const was = c.classList.contains("open"); cs.forEach(o => { o.classList.remove("open"); fit(o); }); if (!was) { c.classList.add("open"); fit(c); } };
  cs.forEach(c => { c.addEventListener("click", () => toggle(c)); c.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && c.classList.contains("xp")) { e.preventDefault(); toggle(c); } }); });
  fit && cs.forEach(fit); let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => cs.forEach(fit), 150); });
  document.fonts && document.fonts.ready.then(() => cs.forEach(fit));
  if (still || !("IntersectionObserver" in window)) cs.forEach(c => c.classList.add("in", "rest"));
  else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add("in"); setTimeout(() => e.target.classList.add("rest"), 1400 + (+e.target.style.getPropertyValue("--i") || 0) * 140); } }), { threshold: .25 }); cs.forEach(c => io.observe(c)); }
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-rv]"); if (!b) return; const t = $(".rv-track"); t.scrollBy({ left: +b.dataset.rv * (t.firstElementChild.getBoundingClientRect().width + 20), behavior: "smooth" }); });
} else $("#reviews").remove();

const c = S.contact, addrF = L && !isPh(L.streetAddress) ? L.streetAddress : c.address, https = u => /^https:\/\//.test(u || "");
$("#footer").innerHTML = `<div class="f-grid"><div><img class="f-logo brand-banner" src="${S.logo.banner}" alt="${esc(S.brand)}" width="1280" height="181">${addrF && !isPh(addrF) ? `<p>${esc(addrF)}</p>` : ""}</div>
 <div><h4>Explore</h4>${S.nav.map(n => `<a href="${n[1]}">${n[0]}</a>`).join("")}${rvOn ? `<a href="#reviews">Reviews</a>` : ""}</div>
 <div><h4>Venues</h4>${S.venues.map((v, i) => `<a href="#venue" data-venue="${i}">${v.name}</a>`).join("")}</div>
 <div><h4>Contact</h4><a href="${tel}">${esc(c.phone)}</a><a href="${wa(`Hello ${S.brand}, I would like to enquire about an event.`)}" target="_blank" rel="noopener">WhatsApp</a>${https(c.facebook) ? `<a href="${esc(c.facebook)}" target="_blank" rel="noopener">Facebook</a>` : ""}</div></div>
 <p class="copy">© ${new Date().getFullYear()} ${esc(S.brand)}. Lucknow, Uttar Pradesh.</p>`;

const hdr = $("#hdr"), burger = $("#burger");
// Keep anchors and sticky captions clear of the complete responsive banner.
const measureHeader = () => document.documentElement.style.setProperty("--header-height", hdr.offsetHeight + "px");
new ResizeObserver(measureHeader).observe(hdr); measureHeader();
function visitLocation() {
  const locationPanel = $('#location');
  locationPanel.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
  locationPanel.focus({preventScroll:true});
  locationPanel.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
document.addEventListener('click', e => {
  if (!e.target.closest('a[href="#location"]') || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (location.hash !== '#location') history.pushState(null,'','#location');
  visitLocation();
});
if (location.hash === '#location') requestAnimationFrame(visitLocation);
const onScroll = () => hdr.classList.toggle("solid", scrollY > 60);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
burger.onclick = () => { const o = hdr.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
$("#navL").addEventListener("click", () => { hdr.classList.remove("open"); burger.setAttribute("aria-expanded", false); });

const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => io.observe(el));

// ---- Contact bar (mobile): Call + WhatsApp, hidden while the hero (with its own buttons) is on screen ----
document.body.insertAdjacentHTML("beforeend", `<div class="wa-bar"><a href="${tel}">Call now</a><a href="${wa(`Hello ${S.brand}, I would like to enquire about an event.`)}" target="_blank" rel="noopener">WhatsApp</a></div>`);
new IntersectionObserver(es => document.body.classList.toggle("at-hero", es[0].isIntersecting), { threshold: .35 }).observe($("#hero"));

// ---- Motion: split text ----
const h1 = $(".hero h1");
h1.innerHTML = h1.textContent.trim().split(" ").map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" ");
const bq = $("#statement blockquote"), words = bq.textContent.trim().split(" ");
bq.setAttribute("aria-label", words.join(" ")); bq.style.setProperty("--n", words.length);
bq.innerHTML = words.map((w, i) => `<span class="sw" aria-hidden="true" style="--i:${i}">${w}</span>`).join(" ");

// ---- Motion: one rAF-batched scroll engine (reads first, then writes; transforms/opacity only) ----
if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const hero = $("#hero"), stack = $("#stack"), gs = [...document.querySelectorAll(".g")],
        cards = [...document.querySelectorAll(".card")], capN = $("#capN"), capT = $("#capT"), n = cards.length;
  const vs = $("#vstage"), vA = $(".vA"), vB = $(".vB"), bar = $(".vbar"), labs = [...document.querySelectorAll(".vlab")], cA = vA.querySelector(".vcap"), cB = vB.querySelector(".vcap");
  const ez = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, lp = (a, b, t) => (a + (b - a) * t) | 0;
  const stage = (r, vh) => {
    const t = cl(-r.top / (r.height - vh)), a = ez(cl(t / .3)), b = cl((t - .3) / .4), q = ez(cl((t - .7) / .3)), x = (a * 46).toFixed(2), y = ((1 - q) * 100).toFixed(2);
    vA.style.clipPath = `inset(0 ${x}% 0 ${x}%)`; vA.style.visibility = t >= .3 ? "hidden" : "visible";
    cA.style.opacity = (1 - cl(a * 2.5)).toFixed(2); cA.style.pointerEvents = a < .4 ? "auto" : "none";
    bar.style.opacity = t >= .3 ? (1 - cl((t - .62) / .1)).toFixed(2) : 0;
    bar.style.transform = `translate(-50%,-50%) rotate(${(ez(b) * 80).toFixed(1)}deg) scale(${(1 - ez(cl(b * 1.6)) * .93).toFixed(3)},${(1 - ez(cl((b - .45) / .55)) * .97).toFixed(3)})`;
    bar.style.background = `rgb(${lp(36, 197, b)},${lp(36, 161, b)},${lp(36, 107, b)})`;
    const lo = (cl((t - .2) / .1) * (1 - cl((t - .7) / .1))).toFixed(2); labs.forEach(l => { l.style.opacity = lo; l.style.pointerEvents = +lo > .5 ? "auto" : "none"; });
    vB.style.clipPath = `inset(${y}% ${y}% 0 0)`; vB.style.setProperty("--q", q.toFixed(3));
    cB.style.opacity = cl((q - .7) / .3).toFixed(2); cB.style.pointerEvents = q > .7 ? "auto" : "none";
  };
  const speeds = [-90, 70, -50, 80, -70, 60]; let last = -1, busy = false;
  const run = () => {
    busy = false; const vh = innerHeight, m = innerWidth < 900;
    const rh = hero.getBoundingClientRect(), rs = stack.getBoundingClientRect(),
          rb = bq.getBoundingClientRect(), rg = gs.map(g => g.getBoundingClientRect()), rv = vs.getBoundingClientRect(), hv = vs.firstElementChild.offsetHeight, hs = stack.firstElementChild.offsetHeight;
    hero.style.setProperty("--hp", cl(-rh.top / rh.height).toFixed(3)); stage(rv, hv);
    const P = cl(-rs.top / (rs.height - hs)) * (n - 1);
    cards.forEach((c, i) => {
      const t = i < n - 1 ? cl(P - i) : 0, d = cl(i - P, 0, 3);
      c.style.opacity = t > 0 ? (1 - t * .9).toFixed(2) : 1;
      c.style.transform = t > 0 ? `translate3d(0,${(-t * 118).toFixed(1)}%,0) rotate(${(-t * 9).toFixed(1)}deg)` : `translate3d(0,${(d * 3).toFixed(1)}%,0) scale(${(1 - d * .05).toFixed(3)})`;
    });
    const idx = Math.round(P);
    if (idx !== last) { last = idx; capN.textContent = `0${idx + 1} / 0${n}`; capT.textContent = S.celebrate[idx][0];
      capT.classList.remove("flip"); void capT.offsetWidth; capT.classList.add("flip"); }
    bq.style.setProperty("--p", cl((vh * .9 - rb.top) / (vh * .6)).toFixed(3));
    gs.forEach((g, i) => g.style.setProperty("--py", ((cl((vh - rg[i].top) / (vh + rg[i].height)) - .5) * speeds[i % 6] * (m ? .4 : 1)).toFixed(1) + "px"));
  };
  const req = () => { if (!busy) { busy = true; requestAnimationFrame(run); } };
  addEventListener("scroll", req, { passive: true }); addEventListener("resize", req); run();
}

let ringMoved = false, paused = false, resumeRing = () => {};
// ---- Gallery: rotating image ring (drag / swipe / arrows, drifts with scroll) ----
{
  const ring = $("#ring"), tiles = [...ring.querySelectorAll(".rt")], N = tiles.length, still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let rot = 0, vel = 0, drag = false, lx = 0, ly = scrollY, vis = false, raf = 0;
  const draw = () => {
    raf = 0; if (paused) return; const w = ring.clientWidth, h = ring.clientHeight, rx = w * .38, ry = h * .34;
    if (!drag) { rot += vel; vel *= .94; if (!still) { rot += .0012 + (scrollY - ly) * .0012; } }
    ly = scrollY;
    tiles.forEach((t, i) => {
      const a = i / N * Math.PI * 2 + rot, z = (Math.sin(a) + 1) / 2;
      t.style.transform = `translate3d(${(Math.cos(a) * rx).toFixed(1)}px,${(Math.sin(a) * ry).toFixed(1)}px,0) translate(-50%,-50%) rotate(${(Math.cos(a) * 10 + ((i % 3) - 1) * 5).toFixed(1)}deg) scale(${(.62 + .38 * z).toFixed(3)})`;
      t.style.opacity = (.3 + .7 * z).toFixed(2); t.style.zIndex = Math.round(z * 100);
    });
    if (vis) raf = requestAnimationFrame(draw);
  };
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis && !paused) { ly = scrollY; if (!raf) raf = requestAnimationFrame(draw); } }, { rootMargin: "100px" }).observe(ring);
  resumeRing = () => { ly = scrollY; if (vis && !raf) raf = requestAnimationFrame(draw); };
  let down = false, sx = 0;
  ring.addEventListener("pointerdown", e => { down = true; sx = lx = e.clientX; ringMoved = false; });
  ring.addEventListener("pointermove", e => { if (!down) return; if (!drag) { if (Math.abs(e.clientX - sx) < 6) return; drag = true; ringMoved = true; lx = e.clientX; ring.setPointerCapture(e.pointerId); ring.classList.add("grab"); return; } const d = (e.clientX - lx) * .006; lx = e.clientX; rot += d; vel = d; });
  const end = () => { down = false; drag = false; ring.classList.remove("grab"); };
  ring.addEventListener("pointerup", end); ring.addEventListener("pointercancel", end);
  ring.addEventListener("keydown", e => { if (e.key === "ArrowRight") vel = .05; if (e.key === "ArrowLeft") vel = -.05; });
  draw();
}

// ---- Statement: typing text + count-up numbers (final values restored exactly) ----
{
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches, p = $("#statement > p");
  const once = (el, fn, th) => { const io = new IntersectionObserver(es => { if (es[0].isIntersecting) { io.disconnect(); fn(); } }, { threshold: th }); io.observe(el); };
  const prep = (el, ms, delay) => {                       // returns a starter; text keeps its full layout space (no jumping)
    const full = el.textContent.trim(); if (!full) return () => {};
    el.setAttribute("aria-label", full);
    el.innerHTML = `<span aria-hidden="true"><span class="ty"></span><i class="caret"></i><span class="gh">${full}</span></span>`;
    const ty = el.querySelector(".ty"), gh = el.querySelector(".gh");
    return () => setTimeout(() => { let k = 0; const step = () => { k++; ty.textContent = full.slice(0, k); gh.textContent = full.slice(k);
      if (k < full.length) setTimeout(step, /[.,]/.test(full[k - 1]) ? ms * 9 : ms); else el.classList.add("done"); }; step(); }, delay);
  };
  if (!still) once(p, prep(p, 24, 0), .7);
  document.querySelectorAll("#statement .stats > div").forEach((d, n) => {
    const b = d.querySelector("b"), label = d.querySelector(":scope > span"), txt = b.textContent.trim();
    const m = txt.match(/^(\D*)([\d,.]+)(.*)$/);
    b.setAttribute("aria-label", txt);
    if (still || !m) return;
    const pre = m[1], num = m[2], suf = m[3], target = parseFloat(num.replace(/,/g, "")), dec = (num.split(".")[1] || "").length, comma = num.includes(",");
    const fmt = v => pre + v.toLocaleString("en-US", { useGrouping: comma, minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    b.innerHTML = `<span class="gh" aria-hidden="true">${txt}</span><span class="cnt" aria-hidden="true">${fmt(0)}</span>`;
    const c = b.querySelector(".cnt"), typeLabel = prep(label, 45, 300 + n * 120);
    once(d, () => {
      typeLabel();
      const t0 = performance.now(), D = 2000 + n * 150;
      const f = now => { const x = Math.min(1, (now - t0) / D); c.textContent = x < 1 ? fmt(target * (1 - Math.pow(1 - x, 2))) : txt; if (x < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    }, .7);
  });
}

// ---- Venue navigation ----
{
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches, go = y => scrollTo({ top: Math.max(0, y), behavior: still ? "auto" : "smooth" });
  const toVenue = i => {
    const vs = $("#vstage");
    if (vs) { const r = vs.getBoundingClientRect(), top = r.top + scrollY; go(+i ? top + r.height - vs.firstElementChild.offsetHeight - 2 : top); }   // Lawn = scene start, Indoor stage = scene end
    else { const el = $("#venue-" + i); if (el) go(el.getBoundingClientRect().top + scrollY - 90); }
  };
  document.addEventListener("click", e => {
    const v = e.target.closest("a[data-venue]"); if (v) { e.preventDefault(); toVenue(v.dataset.venue); }
  });
}

// ---- Lightbox: click any venue / celebration / gallery image ----
{
  const lb = document.createElement("div"); lb.className = "lb"; lb.hidden = true;
  lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Image viewer");
  lb.innerHTML = `<button class="lb-x" aria-label="Close">&times;</button><button class="lb-p" aria-label="Previous image">&lsaquo;</button><button class="lb-n" aria-label="Next image">&rsaquo;</button><figure><img alt=""><figcaption></figcaption></figure>`;
  document.body.append(lb);
  const im = lb.querySelector("img"), cap = lb.querySelector("figcaption"), btns = [...lb.querySelectorAll("button")];
  let list = [], i = 0, from = null, tx = 0;
  const show = k => { i = (k + list.length) % list.length; im.src = list[i].getAttribute("src"); im.alt = cap.textContent = list[i].alt; };
  const open = el => {
    const img = el.querySelector("img"); if (!img) return;
    const src = x => x.getAttribute("src");
    list = [...document.querySelectorAll(`.ph[data-zoom="${el.dataset.zoom}"] img`)].filter((x, k, a) => a.findIndex(y => src(y) === src(x)) === k);
    from = el; paused = true; lb.hidden = false; document.body.classList.add("lb-open"); show(list.findIndex(x => src(x) === src(img)));
    lb.classList.toggle("single", list.length < 2); requestAnimationFrame(() => lb.classList.add("on")); btns[0].focus();
  };
  const close = () => { paused = false; resumeRing(); lb.classList.remove("on"); document.body.classList.remove("lb-open"); setTimeout(() => lb.hidden = true, 350); if (from) from.focus({ preventScroll: true }); };
  document.addEventListener("click", e => { const el = e.target.closest(".ph[data-zoom]"); if (el && !ringMoved) open(el); ringMoved = false; });
  document.addEventListener("keydown", e => {
    if (lb.hidden) { if (e.key === "Enter" && e.target.matches?.(".ph[data-zoom]")) open(e.target); return; }
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1);
    else if (e.key === "Tab") { const k = btns.indexOf(document.activeElement); e.preventDefault(); btns[(k + (e.shiftKey ? -1 : 1) + 3) % 3].focus(); }
  });
  btns[0].onclick = close; btns[1].onclick = () => show(i - 1); btns[2].onclick = () => show(i + 1);
  lb.addEventListener("click", e => { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
  lb.addEventListener("pointerdown", e => tx = e.clientX);
  lb.addEventListener("pointerup", e => { const d = e.clientX - tx; if (Math.abs(d) > 60) show(i + (d < 0 ? 1 : -1)); });
}
})();
