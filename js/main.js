/* ==========================================================================
   main.js : shared site behaviour
   - mobile navigation
   - scroll reveal
   - terminal intro (home)
   - Cyber Quest preview art (home)
   - footer year
   ========================================================================== */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Mobile navigation ---------- */
  var toggle = document.querySelector(".nav__toggle");
  var menu = document.getElementById("nav-menu");
  if (toggle && menu) {
    var setOpen = function (open) {
      document.body.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setOpen(!document.body.classList.contains("nav-open"));
    });
    menu.addEventListener("click", function (e) {
      if (e.target === menu || e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Terminal intro (home) ---------- */
  var term = document.querySelector("[data-terminal]");
  if (term) {
    var lines = [
      { cmd: "whoami", out: "ali_muradov" },
      { cmd: "cat status.txt", out: "first-year IT student · ADA University" },
      { cmd: "ls ./interests", out: "cybersecurity/  artificial-intelligence/  emerging-tech/" }
    ];
    var body = term.querySelector(".terminal__body");
    var skipBtn = term.querySelector(".terminal__skip");
    var timer = null;
    var finished = false;

    var lineHTML = function (cmd, out) {
      return '<p class="terminal__line"><span class="p">ali@ada:~$</span> <span class="o">' + cmd + "</span></p>" +
        (out !== null ? '<p class="terminal__line">' + out + "</p>" : "");
    };
    var renderAll = function () {
      finished = true;
      clearTimeout(timer);
      body.innerHTML = lines.map(function (l) { return lineHTML(l.cmd, l.out); }).join("") +
        '<p class="terminal__line"><span class="p">ali@ada:~$</span> <span class="cursor"></span></p>';
      if (skipBtn) skipBtn.hidden = true;
    };

    if (reduceMotion) {
      renderAll();
    } else {
      var li = 0, ci = 0, done = "";
      var step = function () {
        if (finished) return;
        if (li >= lines.length) { renderAll(); return; }
        var l = lines[li];
        if (ci <= l.cmd.length) {
          body.innerHTML = done + '<p class="terminal__line"><span class="p">ali@ada:~$</span> <span class="o">' +
            l.cmd.slice(0, ci) + '</span><span class="cursor"></span></p>';
          ci++;
          timer = setTimeout(step, 55 + Math.random() * 45);
        } else {
          done += lineHTML(l.cmd, l.out);
          body.innerHTML = done;
          li++; ci = 0;
          timer = setTimeout(step, 420);
        }
      };
      timer = setTimeout(step, 600);
    }
    if (skipBtn) skipBtn.addEventListener("click", renderAll);
  }

  /* ---------- Cyber Quest preview art (home teaser) ---------- */
  var art = document.getElementById("teaser-canvas");
  if (art && art.getContext) {
    var c = art.getContext("2d");
    var T = 16, W = 20, H = 12;
    art.width = W * T; art.height = H * T;
    var frame = 0;

    var drawPreview = function () {
      c.fillStyle = "#070a10"; c.fillRect(0, 0, art.width, art.height);
      // floor
      for (var y = 2; y < H - 1; y++) {
        for (var x = 1; x < W - 1; x++) {
          c.fillStyle = (x + y) % 2 ? "#0f1724" : "#111b29";
          c.fillRect(x * T, y * T, T, T);
          c.fillStyle = "#0b111b"; c.fillRect(x * T, y * T, T, 1); c.fillRect(x * T, y * T, 1, T);
        }
      }
      // walls
      c.fillStyle = "#1a2536"; c.fillRect(0, 0, art.width, 2 * T);
      c.fillStyle = "#223047"; c.fillRect(0, 2 * T - 4, art.width, 4);
      c.fillStyle = "#141d2b"; c.fillRect(0, 0, T, art.height); c.fillRect(art.width - T, 0, T, art.height); c.fillRect(0, art.height - T, art.width, T);
      // network cables (red -> cyan pulse)
      var pulse = (frame % 120) / 120;
      c.fillStyle = "#0d3b4a"; c.fillRect(3 * T, 7 * T + 7, 14 * T, 2); c.fillRect(10 * T - 1, 3 * T, 2, 7 * T);
      c.fillStyle = "#00d4ff"; c.fillRect(3 * T + pulse * 14 * T, 7 * T + 6, 6, 4);
      c.fillStyle = "#ef4444"; c.fillRect(10 * T - 2, 3 * T + pulse * 4 * T, 4, 5);
      // core node
      c.fillStyle = "rgba(0,212,255,0.18)"; c.beginPath(); c.arc(10 * T, 7.5 * T, 20 + Math.sin(frame / 15) * 3, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#0b2a38"; c.fillRect(9 * T, 6.5 * T, 2 * T, 2 * T);
      c.fillStyle = "#00d4ff"; c.fillRect(9.5 * T, 7 * T, T, T);
      // server racks
      for (var r = 0; r < 3; r++) {
        var rx = (14 + r * 1.6) * T, ry = 2.2 * T;
        c.fillStyle = "#1e293b"; c.fillRect(rx, ry, T * 1.3, T * 2.4);
        for (var l = 0; l < 4; l++) {
          c.fillStyle = (frame / 10 + l + r) % 3 < 1 ? "#22c55e" : "#0f3d22";
          c.fillRect(rx + 3, ry + 5 + l * 8, 3, 2);
        }
      }
      // terminal
      c.fillStyle = "#1e293b"; c.fillRect(3 * T, 2.4 * T, T * 1.6, T * 1.4);
      c.fillStyle = frame % 60 < 30 ? "#00d4ff" : "#0891b2"; c.fillRect(3 * T + 3, 2.4 * T + 3, T * 1.6 - 6, T * 0.8);
      // bug bot
      var bx = (4 + Math.sin(frame / 40) * 2.5) * T, by = 9.5 * T;
      c.fillStyle = "#f59e0b"; c.fillRect(bx, by, 12, 10);
      c.fillStyle = "#7c2d12"; c.fillRect(bx + 2, by + 3, 3, 3); c.fillRect(bx + 7, by + 3, 3, 3);
      // player
      var px = 12 * T, py = 9 * T + (Math.floor(frame / 12) % 2);
      c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(px + 1, py + 19, 12, 3);
      c.fillStyle = "#1f160f"; c.fillRect(px + 2, py, 10, 4);
      c.fillStyle = "#e0b48f"; c.fillRect(px + 3, py + 3, 8, 6);
      c.fillStyle = "#1f160f"; c.fillRect(px + 2, py + 2, 2, 4);
      c.fillStyle = "#1b2440"; c.fillRect(px + 1, py + 9, 12, 7);
      c.fillStyle = "#2b2b33"; c.fillRect(px + 3, py + 16, 3, 4); c.fillRect(px + 8, py + 16, 3, 4);
      // prompt
      c.fillStyle = "rgba(8,11,18,0.85)"; c.fillRect(px - 2, py - 16, 18, 12);
      c.strokeStyle = "#00d4ff"; c.strokeRect(px - 1.5, py - 15.5, 17, 11);
      c.fillStyle = "#00d4ff"; c.font = "bold 9px monospace"; c.fillText("E", px + 4, py - 7);
    };

    var visible = true;
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(art);
    }
    var loop = function () {
      if (visible) { frame++; drawPreview(); }
      if (!reduceMotion) requestAnimationFrame(loop);
    };
    drawPreview();
    loop();
  }
})();
