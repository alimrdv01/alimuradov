/* ==========================================================================
   about.js : About page interactions
   - certificate category tabs
   - side-index scroll spy
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Certificate tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab[data-filter]"));
  var certs = document.querySelectorAll(".cert[data-cat]");

  function selectTab(tab) {
    var filter = tab.getAttribute("data-filter");
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
    });
    certs.forEach(function (card) {
      card.hidden = !(filter === "all" || card.getAttribute("data-cat") === filter);
    });
  }

  tabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener("click", function () { selectTab(tab); });
    tab.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var next = tabs[(i + dir + tabs.length) % tabs.length];
      next.focus();
      selectTab(next);
    });
  });

  /* ---------- Scroll spy for the side index ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".side-index a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if (!sections.length) return;

  var current = null;
  function setActive(id) {
    if (id === current) return;
    current = id;
    links.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("is-active", on);
      if (on) {
        a.setAttribute("aria-current", "true");
        // keep the active chip visible on the horizontal (mobile) index
        var bar = a.closest(".side-index");
        if (bar && bar.scrollWidth > bar.clientWidth) {
          bar.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" });
        }
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    var y = window.scrollY + window.innerHeight * 0.3;
    var active = sections[0].id;
    sections.forEach(function (s) { if (s.offsetTop <= y) active = s.id; });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) active = sections[sections.length - 1].id;
    setActive(active);
  }

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) {
      requestAnimationFrame(function () { onScroll(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });
  onScroll();
})();
