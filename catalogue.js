/* Venue catalogue page. Content comes from config-extra.js (SITE.catalogue) and file paths from assets-config.js. */
(function () {
  "use strict";
  var S = window.SITE, C = S && S.catalogue, $ = function (q, r) { return (r || document).querySelector(q); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };
  if (!S || !C || !C.groups) { $("#cSections").innerHTML = "<p class='cempty'>Catalogue not configured.</p>"; return; }
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var wa = function (m) { return "https://wa.me/" + String(S.whatsapp).replace(/\D/g, "") + "?text=" + encodeURIComponent(m); };
  var tel = "tel:" + (S.contact.phone || "").replace(/[^\d+]/g, ""), hello = "Hello " + S.brand + ", I would like to enquire about an event.";
  var gridVisibleCount = function (g) { return g.photos.length; };
  var total = C.groups.reduce(function (n, g) { return n + gridVisibleCount(g); }, 0);

  // ---- header / heading ----
  $("#cLogo").innerHTML = '<img class="brand-banner" src="' + esc(S.logo.banner) + '" alt="' + esc(S.brand) + '" width="1280" height="181" fetchpriority="high">';
  $("#cCta").href = wa(hello); $("#cBack").lastElementChild.previousElementSibling.textContent = C.backLabel || "Back to home";
  $("#cEyebrow").textContent = S.brand; $("#cTitle").textContent = C.title || "Explore Our Venue"; $("#cIntro").textContent = C.intro || "";
  document.title = (C.title || "Explore Our Venue") + " | " + S.brand;

  var hh = function () { document.documentElement.style.setProperty("--chh", $("#chdr").offsetHeight + "px"); }; hh(); addEventListener("resize", hh);

  // ---- filter + sections ----
  $("#cFilter").innerHTML = '<div class="cf-in"><button type="button" data-f="all" aria-pressed="true">All <em>' + total + '</em></button>' +
    C.groups.map(function (g) { return '<button type="button" data-f="' + esc(g.id) + '" aria-pressed="false">' + esc(g.name) + " <em>" + gridVisibleCount(g) + "</em></button>"; }).join("") + "</div>";
  var venueSummary = function (g) {
    var d = (S.details || []).find(function (d) { return d.id === g.id; });
    if (!d || !d.accommodation) return "";
    var v = S.venues[(S.details || []).indexOf(d)];
    return '<div class="catalogue-details"><p>' + esc(d.desc || v.text) + '</p><dl>' + d.fields.map(function (f) { return '<div><dt>' + esc(f[0]) + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl><div class="accommodation">' + d.accommodation.map(function (a) { return '<div class="accommodation-item"><h4>' + esc(a.title) + '</h4>' + (a.text ? '<p>' + esc(a.text) + '</p>' : '') + '</div>'; }).join('') + '</div></div>';
  };
  var k = 0;
  $("#cSections").innerHTML = C.groups.map(function (g, gi) {
    return '<section class="cgrp" id="' + esc(g.id) + '" data-g="' + esc(g.id) + '"><div class="cgrp-h"><small>' + String(gi + 1).padStart(2, "0") + "</small><h2>" + esc(g.name) + "</h2><span>" + gridVisibleCount(g) + ' photographs</span></div>' + venueSummary(g) + '<div class="cgrid">' +
      g.photos.map(function (p, i) {
        var alt = p.alt || g.name + " \u2013 photo " + String(i + 1).padStart(2, "0");
        return '<button type="button" class="ct' + (i >= gridVisibleCount(g) ? ' is-last-row' : '') + '" style="--i:' + (i % 3) + '" data-alt="' + esc(alt) + '" data-src="' + esc(p.src) + '" aria-label="View larger: ' + esc(alt) + '"><figure class="ph" data-ph="' + esc(p.src) + '"><img src="' + esc(p.src) + '" alt="' + esc(alt) + '" width="' + p.width + '" height="' + p.height + '" loading="lazy" decoding="async" onerror="this.remove()"></figure><span class="ct-n">' + String(i + 1).padStart(2, "0") + "</span></button>";
      }).join("") + "</div></section>";
  }).join("");

  var secs = [].slice.call(document.querySelectorAll(".cgrp")), fbs = [].slice.call(document.querySelectorAll("[data-f]"));
  var io = "IntersectionObserver" in window && !still ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -4% 0px" }) : null;
  var observe = function () { [].slice.call(document.querySelectorAll(".cgrp:not([hidden]) .ct:not(.is-last-row):not(.in)")).forEach(function (t) { io ? io.observe(t) : t.classList.add("in"); }); };
  var apply = function (f, scroll) {
    if (!secs.some(function (s) { return s.dataset.g === f; })) f = "all";
    secs.forEach(function (s) { var show = f === "all" || s.dataset.g === f; s.hidden = !show; });
    fbs.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === f); });
    history.replaceState(null, "", f === "all" ? location.pathname + location.search : "#" + f); observe();
    if (scroll) { var t = $("#cSections").getBoundingClientRect().top + scrollY - (document.querySelector(".chdr").offsetHeight + document.querySelector(".cfilter").offsetHeight); if (scrollY > t) scrollTo({ top: Math.max(0, t), behavior: still ? "auto" : "smooth" }); }
  };
  $("#cFilter").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (b) apply(b.dataset.f, true); });
  addEventListener("hashchange", function () { apply(location.hash.slice(1) || "all", true); });
  apply(location.hash.slice(1) || "all", false);

  // ---- lightbox (prev/next, swipe, Esc, close button, focus trap) ----
  var lb = document.createElement("div"); lb.className = "clb"; lb.hidden = true; lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML = '<button type="button" class="clb-x" aria-label="Close">&times;</button><button type="button" class="clb-p" aria-label="Previous photo">&lsaquo;</button><figure><img alt=""><figcaption></figcaption></figure><button type="button" class="clb-n" aria-label="Next photo">&rsaquo;</button>';
  document.body.appendChild(lb);
  var img = $("img", lb), cap = $("figcaption", lb), list = [], idx = 0, from = null, tx = null;
  var visible = function () { return [].slice.call(document.querySelectorAll(".cgrp:not([hidden]) .ct:not(.is-last-row)")); };
  var show = function (n) {
    idx = (n + list.length) % list.length; var t = list[idx]; lb.classList.add("sw");
    img.onload = function () { lb.classList.remove("sw"); }; img.onerror = function () { lb.classList.remove("sw"); };
    img.src = t.dataset.src; img.alt = t.dataset.alt; cap.textContent = t.dataset.alt + "  \u00b7  " + (idx + 1) + " / " + list.length;
    lb.classList.toggle("single", list.length < 2); var nx = new Image(); nx.src = list[(idx + 1) % list.length].dataset.src;
  };
  var open = function (t) { list = visible(); from = t; lb.hidden = false; document.body.classList.add("clb-open"); show(list.indexOf(t)); requestAnimationFrame(function () { lb.classList.add("on"); }); $(".clb-x", lb).focus(); };
  var close = function () { if (lb.hidden) return; lb.classList.remove("on"); document.body.classList.remove("clb-open"); setTimeout(function () { lb.hidden = true; }, 300); if (from) from.focus({ preventScroll: true }); };
  $("#cSections").addEventListener("click", function (e) { var t = e.target.closest(".ct"); if (t) open(t); });
  $(".clb-x", lb).onclick = close; $(".clb-p", lb).onclick = function () { show(idx - 1); }; $(".clb-n", lb).onclick = function () { show(idx + 1); };
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target.tagName === "FIGURE") close(); });
  lb.addEventListener("pointerdown", function (e) { tx = e.clientX; });
  lb.addEventListener("pointerup", function (e) { if (tx === null) return; var d = e.clientX - tx; tx = null; if (Math.abs(d) > 50) show(idx + (d < 0 ? 1 : -1)); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") show(idx + 1); else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "Tab") { var f = [].slice.call(lb.querySelectorAll("button")).filter(function (b) { return b.offsetParent; }), n = f.indexOf(document.activeElement); e.preventDefault(); f[(n + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
  });

  // ---- footer + mobile contact bar ----
  var c = S.contact, L = S.location || {}, addr = L.streetAddress && !/\[|\]/.test(L.streetAddress) ? L.streetAddress : c.address, https = function (u) { return /^https:\/\//.test(u || ""); };
  $("#footer").innerHTML = '<div class="f-grid"><div><h3>' + esc(S.brand) + "</h3>" + (addr && !/\[|\]/.test(addr) ? "<p>" + esc(addr) + "</p>" : "") + "</div>" +
    '<div><h4>Explore</h4><a href="index.html">Back to home</a><a href="index.html#location">Location</a>' + C.groups.map(function (g) { return '<a href="#' + esc(g.id) + '" data-f="' + esc(g.id) + '">' + esc(g.name) + "</a>"; }).join("") + "</div>" +
    '<div><h4>Contact</h4><a href="' + tel + '">' + esc(c.phone) + "</a>" + '<a href="' + wa(hello) + '" target="_blank" rel="noopener">WhatsApp</a>' +
    (https(c.facebook) ? '<a href="' + esc(c.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : "") + '</div></div><p class="copy">\u00a9 ' + new Date().getFullYear() + " " + esc(S.brand) + ". Lucknow, Uttar Pradesh.</p>";
  document.body.insertAdjacentHTML("beforeend", '<div class="wa-bar"><a href="' + tel + '">Call now</a><a href="' + wa(hello) + '" target="_blank" rel="noopener">WhatsApp</a></div>');
  document.addEventListener("click", function (e) { var b = e.target.closest("#footer [data-f]"); if (b) { e.preventDefault(); apply(b.dataset.f, true); } });
})();
