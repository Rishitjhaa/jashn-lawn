(function () {
  "use strict";
  const S = window.SITE, $ = (selector, root = document) => root.querySelector(selector);
  const gallery = ASSETS.gallery;
  const C = {
    title: "Explore Our Venue",
    intro: "Photographs of Jashn Lawns in Khargapur, Lucknow.",
    groups: [
      {id:"lawn", name:"The Lawn", desc:"From the entrance to the open-air seating and evening lights.", photos:[gallery.gateway,gallery.dining,gallery.walkway,gallery.welcome,gallery.towers,gallery.car]},
      {id:"indoor", name:"Stage & Décor", desc:"The indoor stage, floral backdrops and details from family celebrations.", photos:[gallery.hall,gallery.stage,gallery.flowers,gallery.aisle,gallery.ganesh,gallery.swing,gallery.carriage]}
    ]
  };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (m) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]; }); };
  if (!S || !C || !C.groups) { $("#cSections").innerHTML = "<p class='cempty'>Catalogue not configured.</p>"; return; }
  var still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var gridVisibleCount = function (g) { return g.photos.length; };
  var total = C.groups.reduce(function (n, g) { return n + gridVisibleCount(g); }, 0);

  // ---- header / heading ----
  $("#cEyebrow").textContent = S.brand; $("#cTitle").textContent = C.title || "Explore Our Venue"; $("#cIntro").textContent = C.intro || "";
  document.title = (C.title || "Explore Our Venue") + " | " + S.brand;

  var hh = function () { document.documentElement.style.setProperty("--chh", $("#chdr").offsetHeight + "px"); }; hh(); addEventListener("resize", hh);

  // ---- filter + sections ----
  $("#cFilter").innerHTML = '<div class="cf-in"><button type="button" data-f="all" aria-pressed="true">All <em>' + total + '</em></button>' +
    C.groups.map(function (g) { return '<button type="button" data-f="' + esc(g.id) + '" aria-pressed="false">' + esc(g.name) + " <em>" + gridVisibleCount(g) + "</em></button>"; }).join("") + "</div>";
  const venueSummary = g => "<p class=\"summary\">" + esc(g.desc) + "</p>";
  $("#cSections").innerHTML = C.groups.map(function (g, gi) {
    return '<section class="cgrp" id="' + esc(g.id) + '" data-g="' + esc(g.id) + '"><div class="cgrp-h"><small>' + String(gi + 1).padStart(2, "0") + "</small><h2>" + esc(g.name) + "</h2><span>" + gridVisibleCount(g) + ' photographs</span></div>' + venueSummary(g) + '<div class="cgrid">' +
      g.photos.map(function (p, i) {
        var alt = p.alt || g.name + " \u2013 photo " + String(i + 1).padStart(2, "0");
        return '<button type="button" class="ct" style="--i:' + (i % 3) + '" data-alt="' + esc(alt) + '" data-src="' + esc(p.src) + '" aria-label="View larger: ' + esc(alt) + '"><figure class="ph" data-ph="' + esc(p.src) + '"><img src="' + esc(p.src) + '" alt="' + esc(alt) + '" width="' + p.width + '" height="' + p.height + '" loading="lazy" decoding="async" onerror="this.remove()"></figure><span class="ct-n">' + String(i + 1).padStart(2, "0") + "</span></button>";
      }).join("") + "</div></section>";
  }).join("");

  document.querySelectorAll(".ct img").forEach(img => {img.style.filter = Object.values(gallery).find(p => p.src === img.getAttribute("src")).grade;});
  var secs = [].slice.call(document.querySelectorAll(".cgrp")), fbs = [].slice.call(document.querySelectorAll("[data-f]"));
  var io = "IntersectionObserver" in window && !still ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: "0px 0px -4% 0px" }) : null;
  var observe = function () { [].slice.call(document.querySelectorAll(".cgrp:not([hidden]) .ct:not(.in)")).forEach(function (t) { io ? io.observe(t) : t.classList.add("in"); }); };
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
  var visible = function () { return [].slice.call(document.querySelectorAll(".cgrp:not([hidden]) .ct")); };
  var show = function (n) {
    idx = (n + list.length) % list.length; var t = list[idx]; lb.classList.add("sw");
    img.onload = function () { lb.classList.remove("sw"); }; img.onerror = function () { lb.classList.remove("sw"); };
    img.style.filter = t.querySelector("img").style.filter; img.src = t.dataset.src; img.alt = t.dataset.alt; cap.textContent = t.dataset.alt + "  \u00b7  " + (idx + 1) + " / " + list.length;
    lb.classList.toggle("single", list.length < 2); var nx = new Image(); nx.src = list[(idx + 1) % list.length].dataset.src;
  };
  let closeTimer;
  var open = function (t) { clearTimeout(closeTimer); list = visible(); from = t; lb.hidden = false; document.body.classList.add("clb-open"); show(list.indexOf(t)); requestAnimationFrame(function () { lb.classList.add("on"); }); $(".clb-x", lb).focus(); };
  var close = function () { if (lb.hidden) return; lb.classList.remove("on"); document.body.classList.remove("clb-open"); closeTimer = setTimeout(function () { lb.hidden = true; }, still ? 0 : 300); if (from) from.focus({ preventScroll: true }); };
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

})();
