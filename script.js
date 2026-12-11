/* NexoRecarga · script.js */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* Header, barra de progreso y botón subir */
  var header = $(".site-header");
  var progress = $(".scroll-progress");
  var toTop = $(".to-top");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle("scrolled", y > 20);
    if (toTop) toTop.classList.toggle("show", y > 600);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? y / max : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });

  /* Menú móvil */
  var toggle = $(".nav-toggle");
  function closeNav() { document.body.classList.remove("nav-open"); if (toggle) { toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Abrir menú"); } }
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    });
    $$(".nav a").forEach(function (a) { a.addEventListener("click", closeNav); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeNav(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 920) closeNav(); });
  }

  /* Enlace activo según la página */
  var page = location.pathname.split("/").pop() || "index.html";
  $$(".nav a").forEach(function (a) {
    if (a.getAttribute("href") === page) a.classList.add("active");
  });

  /* Aparición al hacer scroll */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* Inclinación suave de tarjetas (solo puntero fino) */
  if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    $$("[data-tilt]").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(900px) rotateX(" + (-y * 6) + "deg) rotateY(" + (x * 6) + "deg) translateY(-8px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* Slider / carrusel */
  $$("[data-slider]").forEach(function (slider) {
    var slides = $$(".slide", slider);
    var dotsWrap = $(".slider-dots", slider);
    var bar = $(".slider-progress span", slider);
    var DUR = parseInt(slider.getAttribute("data-interval"), 10) || 6000;
    var i = 0, timer = null;
    if (!slides.length) return;
    slider.style.setProperty("--dur", DUR + "ms");

    slides.forEach(function (s, k) {
      var img = $("img", s);
      if (img) {
        var fail = function () { s.classList.add("no-img"); };
        img.addEventListener("error", fail);
        if (img.complete && img.naturalWidth === 0) fail();
      }
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", "Ver imagen " + (k + 1) + " de " + slides.length);
      b.addEventListener("click", function () { go(k); });
      dotsWrap.appendChild(b);
    });
    var dots = $$("button", dotsWrap);

    function restartBar() {
      if (!bar) return;
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
    }
    function start() { stop(); timer = setInterval(function () { go(i + 1); }, DUR); }
    function stop() { if (timer) clearInterval(timer); timer = null; }
    function go(n) {
      slides[i].classList.remove("is-active");
      slides[i].setAttribute("aria-hidden", "true");
      dots[i].classList.remove("is-active");
      i = (n + slides.length) % slides.length;
      slides[i].classList.add("is-active");
      slides[i].setAttribute("aria-hidden", "false");
      dots[i].classList.add("is-active");
      restartBar();
      if (!slider.classList.contains("paused")) start();
    }

    var prev = $(".slider-btn.prev", slider), next = $(".slider-btn.next", slider);
    if (prev) prev.addEventListener("click", function () { go(i - 1); });
    if (next) next.addEventListener("click", function () { go(i + 1); });

    slider.addEventListener("mouseenter", function () { slider.classList.add("paused"); stop(); });
    slider.addEventListener("mouseleave", function () { slider.classList.remove("paused"); restartBar(); start(); });
    slider.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") go(i - 1);
      if (e.key === "ArrowRight") go(i + 1);
    });

    var startX = null;
    slider.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) go(dx < 0 ? i + 1 : i - 1);
      startX = null;
    });

    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else if (!slider.classList.contains("paused")) start(); });

    slides.forEach(function (s) { s.classList.remove("is-active"); s.setAttribute("aria-hidden", "true"); });
    i = 0;
    slides[0].classList.add("is-active");
    slides[0].setAttribute("aria-hidden", "false");
    dots[0].classList.add("is-active");
    restartBar();
    start();
  });

  /* Índice de páginas legales: resaltar sección visible */
  var tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var map = {};
    tocLinks.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var tio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          tocLinks.forEach(function (a) { a.classList.remove("current"); });
          map[en.target.id].classList.add("current");
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) tio.observe(el); });
  }

  /* Año actual */
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
