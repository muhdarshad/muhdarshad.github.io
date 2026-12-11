(function () {
  var d = document, root = d.documentElement;
  root.classList.add("js");
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nav = d.getElementById("nav");

  // Staggered children get the reveal class with an increasing delay.
  d.querySelectorAll("[data-stagger]").forEach(function (g) {
    [].forEach.call(g.children, function (c, i) {
      c.classList.add("rv");
      c.style.setProperty("--d", (i * 0.09).toFixed(2) + "s");
    });
  });

  // Reveal on scroll.
  var rvs = d.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) {
    rvs.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    rvs.forEach(function (el) { io.observe(el); });
  }

  // Number counters.
  function count(el) {
    var to = parseFloat(el.getAttribute("data-to")), suf = el.getAttribute("data-suf") || "";
    if (reduce) { el.textContent = to + suf; return; }
    var t0 = null, dur = 1400;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var nums = d.querySelectorAll(".num");
  if ("IntersectionObserver" in window && !reduce) {
    var io2 = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { count(e.target); io2.unobserve(e.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { n.textContent = "0" + (n.getAttribute("data-suf") || ""); io2.observe(n); });
  }

  // Scroll driven effects: nav, image parallax and zoom, timeline drawing.
  var shots = [].slice.call(d.querySelectorAll(".shot img"));
  var tl = d.getElementById("tl"), tlLine = tl && tl.querySelector(".tl-line");
  var jobs = tl ? [].slice.call(tl.querySelectorAll(".job")) : [];
  var secs = [].slice.call(d.querySelectorAll("main section[id]"));
  var navLinks = [].slice.call(d.querySelectorAll(".links a"));
  var ticking = false;
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function frame() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY || window.pageYOffset;
    nav.classList.toggle("solid", y > 40);
    if (!reduce) {
      shots.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        var p = clamp((vh - r.top) / (vh + r.height));
        img.style.setProperty("--py", ((0.5 - p) * 16).toFixed(1) + "px");
        img.style.setProperty("--sc", (1.08 + p * 0.05).toFixed(3));
      });
    }
    if (tl) {
      var tr = tl.getBoundingClientRect();
      tlLine.style.setProperty("--p", reduce ? 1 : clamp((vh * 0.65 - tr.top) / tr.height).toFixed(3));
      jobs.forEach(function (j) { j.classList.toggle("on", reduce || j.getBoundingClientRect().top < vh * 0.65); });
    }
    var cur = "";
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < vh * 0.4) cur = s.id; });
    navLinks.forEach(function (a) { a.classList.toggle("act", a.getAttribute("href") === "#" + cur); });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  frame();

  // Mobile menu.
  var burger = d.getElementById("burger"), links = d.getElementById("links");
  burger.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });
  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") { links.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  });

  // Lightbox for project images.
  var lb = d.getElementById("lb");
  d.querySelectorAll(".shot").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = lb.querySelector("img");
      img.src = b.getAttribute("data-full");
      img.alt = b.querySelector("img").alt;
      if (lb.showModal) lb.showModal(); else lb.setAttribute("open", "");
    });
  });
  lb.addEventListener("click", function () { lb.close ? lb.close() : lb.removeAttribute("open"); });
})();
