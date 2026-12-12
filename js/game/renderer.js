/* ==========================================================================
   renderer.js : draws rooms, objects, characters and effects on the canvas.
   All art is drawn in code (no image files).
   - Static parts of each room (floor, walls, decals) are cached off-screen.
   - Objects, bots, robot and player are depth-sorted every frame.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Renderer = (function () {
  "use strict";
  var W = CQ.World.W, H = CQ.World.H, T = CQ.World.T;
  var ctx, cache = {}, vignette, dark, darkCtx;
  var FONT = "bold 10px 'JetBrains Mono', Consolas, monospace";

  var THEMES = {
    hub:   { a: "#0f1724", b: "#111a28", grout: "#0a101a", wall: "#18233a", wallTop: "#22314d", side: "#0c1320", trim: "#00d4ff", light: "0,212,255" },
    edu:   { a: "#161b26", b: "#181e2a", grout: "#10141c", wall: "#1f2636", wallTop: "#2b3448", side: "#10151f", trim: "#7aa2ff", light: "122,162,255" },
    vault: { a: "#0d1420", b: "#0f1726", grout: "#090f18", wall: "#141f33", wallTop: "#1c2a44", side: "#0a111d", trim: "#2563eb", light: "37,99,235" },
    lab:   { a: "#0f181d", b: "#111b21", grout: "#0a1115", wall: "#16252b", wallTop: "#1f333b", side: "#0b1418", trim: "#14b8a6", light: "20,184,166" },
    arena: { a: "#170f15", b: "#1b1119", grout: "#10090e", wall: "#271521", wallTop: "#35192b", side: "#12090f", trim: "#ef4444", light: "239,68,68" },
    arenaSafe: { a: "#0f1520", b: "#111827", grout: "#0a0f17", wall: "#1a2236", wallTop: "#243049", side: "#0b111c", trim: "#00d4ff", light: "0,212,255" },
    core:  { a: "#08131f", b: "#0a1726", grout: "#060e18", wall: "#0f2236", wallTop: "#15304b", side: "#081420", trim: "#00d4ff", light: "0,212,255" }
  };

  /* ---------- helpers ---------- */
  function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function glow(c, x, y, r, rgb, a) {
    var g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function text(c, s, x, y, col, align, font) {
    c.font = font || FONT; c.fillStyle = col; c.textAlign = align || "left"; c.textBaseline = "middle"; c.fillText(s, x, y);
  }
  function themeOf(room, G) {
    if (room.id === "arena" && G.progress.nodes.arena) return THEMES.arenaSafe;
    return THEMES[room.theme];
  }

  /* ---------- init ---------- */
  function init(canvas) {
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    vignette = document.createElement("canvas"); vignette.width = W; vignette.height = H;
    var v = vignette.getContext("2d");
    var g = v.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.62);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,0.55)");
    v.fillStyle = g; v.fillRect(0, 0, W, H);
    dark = document.createElement("canvas"); dark.width = W; dark.height = H;
    darkCtx = dark.getContext("2d");
  }

  /* ---------- static room layer ---------- */
  function buildStatic(room, G) {
    var th = themeOf(room, G);
    var cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    var rand = rng(room.id.length * 997 + 13);

    // floor
    for (var r = 0; r < CQ.World.ROWS; r++) {
      for (var col = 0; col < CQ.World.COLS; col++) {
        var x = col * T, y = r * T;
        R(c, x, y, T, T, (r + col) % 2 ? th.a : th.b);
        R(c, x, y, T, 1, th.grout); R(c, x, y, 1, T, th.grout);
        var k = rand();
        if (k < 0.06) { R(c, x + 6, y + 6, T - 12, 2, th.grout); R(c, x + 6, y + 12, T - 12, 2, th.grout); R(c, x + 6, y + 18, T - 12, 2, th.grout); }
        else if (k < 0.1) { R(c, x + 14, y + 14, 4, 4, th.grout); }
      }
    }

    // room-specific floor decals
    if (room.id === "hub") {
      c.strokeStyle = "rgba(0,212,255,0.08)"; c.lineWidth = 2;
      c.beginPath(); c.ellipse(15 * T, 8.5 * T, 6 * T, 4.2 * T, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(15 * T, 8.5 * T, 4.2 * T, 2.9 * T, 0, 0, Math.PI * 2); c.stroke();
      // cable trenches
      c.lineCap = "square";
      Object.keys(room.cables).forEach(function (key) {
        var pts = room.cables[key];
        c.strokeStyle = "#060a12"; c.lineWidth = 10;
        c.beginPath(); c.moveTo(pts[0][0] * T, pts[0][1] * T);
        for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * T, pts[i][1] * T);
        c.stroke();
      });
    }
    if (room.id === "lab") {
      var tr = room.objects.filter(function (o) { return o.type === "track"; })[0];
      R(c, tr.px, tr.py, tr.pw, tr.ph, "#d5dde8");
      R(c, tr.px, tr.py, tr.pw, 2, "#f1f5f9"); R(c, tr.px, tr.py + tr.ph - 3, tr.pw, 3, "#94a3b8");
      var L = room.trackLoop;
      c.strokeStyle = "#0b0b0f"; c.lineWidth = 8; c.lineJoin = "round";
      c.strokeRect(L.x * T, L.y * T, L.w * T, L.h * T);
      text(c, "EV3 TEST TRACK", tr.px + tr.pw / 2, tr.py + tr.ph - 14, "#475569", "center");
    }
    if (room.id === "arena") {
      (room.bots || []).forEach(function (b) {
        var x1 = Math.min(b.ax, b.bx) * T, x2 = Math.max(b.ax, b.bx) * T, y1 = Math.min(b.ay, b.by) * T, y2 = Math.max(b.ay, b.by) * T;
        c.fillStyle = "rgba(" + th.light + ",0.07)";
        c.fillRect(x1 - 16, y1 - 16, x2 - x1 + 32, y2 - y1 + 32);
        c.fillStyle = "rgba(" + th.light + ",0.18)";
        for (var sx = x1 - 16; sx < x2 + 16; sx += 16) { c.fillRect(sx, y1 - 16, 8, 2); c.fillRect(sx, y2 + 14, 8, 2); }
      });
    }
    if (room.id === "core") {
      c.strokeStyle = "rgba(0,212,255,0.12)"; c.lineWidth = 2;
      for (var i = 1; i <= 3; i++) { c.beginPath(); c.arc(15 * T, 6 * T, (2 + i * 1.6) * T, 0, Math.PI * 2); c.stroke(); }
    }

    // walls
    var grid = room.grid;
    for (var cc = 0; cc < CQ.World.COLS; cc++) {
      if (grid[0][cc]) {
        R(c, cc * T, 0, T, T, th.wallTop);
        R(c, cc * T, T, T, T, th.wall);
        R(c, cc * T, 4, T, 2, "rgba(255,255,255,0.05)");
        if (cc % 3 === 0) R(c, cc * T, T + 4, 2, T - 8, "rgba(0,0,0,0.25)");
        R(c, cc * T, 2 * T - 4, T, 4, "rgba(0,0,0,0.35)");
        c.fillStyle = th.trim; c.globalAlpha = 0.5; c.fillRect(cc * T, 2 * T - 6, T, 2); c.globalAlpha = 1;
      }
      if (grid[CQ.World.ROWS - 1][cc]) {
        R(c, cc * T, H - T, T, T, th.side);
        R(c, cc * T, H - T, T, 3, "rgba(255,255,255,0.06)");
      }
    }
    for (var rr = 2; rr < CQ.World.ROWS - 1; rr++) {
      if (grid[rr][0]) { R(c, 0, rr * T, T, T, th.side); R(c, T - 3, rr * T, 3, T, "rgba(255,255,255,0.06)"); }
      if (grid[rr][CQ.World.COLS - 1]) { R(c, W - T, rr * T, T, T, th.side); R(c, W - T, rr * T, 3, T, "rgba(255,255,255,0.06)"); }
    }

    // doors
    room.doors.forEach(function (d) {
      c.fillStyle = th.trim;
      if (d.side === "N") {
        var g = c.createLinearGradient(0, 0, 0, 2 * T);
        g.addColorStop(0, "#020306"); g.addColorStop(1, th.a);
        c.fillStyle = g; c.fillRect(d.at * T, 0, 2 * T, 2 * T);
        R(c, d.at * T - 4, 0, 4, 2 * T, th.trim); R(c, (d.at + 2) * T, 0, 4, 2 * T, th.trim);
      } else if (d.side === "S") {
        R(c, d.at * T, H - T, 2 * T, T, "#05070c");
        R(c, d.at * T - 4, H - T, 4, T, th.trim); R(c, (d.at + 2) * T, H - T, 4, T, th.trim);
        for (var s = 0; s < 3; s++) R(c, d.at * T + 20, H - T + 6 + s * 8, 24, 2, "rgba(" + th.light + ",0.35)");
      } else {
        var xx = d.side === "W" ? 0 : W - T;
        R(c, xx, d.at * T, T, 2 * T, "#05070c");
        R(c, xx, d.at * T - 4, T, 4, th.trim); R(c, xx, (d.at + 2) * T, T, 4, th.trim);
        for (var s2 = 0; s2 < 3; s2++) R(c, xx + 6 + s2 * 8, d.at * T + 20, 2, 24, "rgba(" + th.light + ",0.35)");
      }
      // labels on the hub floor
      if (d.label && room.id === "hub" && d.side !== "N") {
        var lx, ly, al = "center";
        if (d.side === "W") { lx = T + 8; ly = d.at * T - 10; al = "left"; }
        else if (d.side === "E") { lx = W - T - 8; ly = d.at * T - 10; al = "right"; }
        else { lx = (d.at + 1) * T; ly = H - T - 44; }
        text(c, d.label + (d.side === "S" ? " ↓" : d.side === "W" ? " ←" : " →"), lx, ly, "rgba(148,163,184,0.75)", al);
      }
    });
    return cv;
  }

  function staticLayer(room, G) {
    var key = room.id + (room.id === "arena" && G.progress.nodes.arena ? "-safe" : "");
    if (!cache[key]) cache[key] = buildStatic(room, G);
    return cache[key];
  }

  /* ---------- object drawers ---------- */
  var D = {};

  D.terminal = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw;
    var done = G.isDone(o);
    var red = o.red && !done;
    R(c, x + 2, y + 10, w - 4, 22, "#1b2535"); R(c, x + 2, y + 10, w - 4, 3, "#33415a"); R(c, x + 2, y + 28, w - 4, 4, "#0d131d");
    R(c, x + 14, y + 15, w - 28, 4, "#3b4760");
    R(c, x + w / 2 - 3, y - 2, 6, 12, "#2c3850");
    R(c, x + 6, y - 28, w - 12, 28, "#0a0f18"); R(c, x + 6, y - 28, w - 12, 2, "#475569");
    var scr = done ? "#06281a" : red ? "#2a0a0e" : "#062534";
    var ln = done ? "#22c55e" : red ? "#f87171" : "#22d3ee";
    R(c, x + 9, y - 25, w - 18, 21, scr);
    for (var i = 0; i < 3; i++) {
      var lw = (w - 26) * (0.4 + 0.5 * Math.abs(Math.sin(t * 0.8 + i * 1.7 + o.px)));
      R(c, x + 12, y - 22 + i * 6, lw, 2, ln);
    }
    if (Math.floor(t * 2) % 2) R(c, x + 12, y - 22 + 3 * 6 - 1, 4, 3, ln);
  };

  D.netcore = function (c, o, G, t) {
    var cx = o.px + o.pw / 2, cy = o.py + o.ph / 2 + 4;
    var n = G.securedCount();
    R(c, cx - 56, cy - 26, 112, 52, "#0c1422");
    c.fillStyle = "#132034"; c.beginPath(); c.ellipse(cx, cy, 58, 32, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a3a55"; c.lineWidth = 2; c.stroke();
    // four node segments
    var keys = ["edu", "vault", "lab", "arena"];
    for (var i = 0; i < 4; i++) {
      var on = G.progress.nodes[keys[i]];
      c.strokeStyle = on ? "#00d4ff" : (Math.sin(t * 5 + i) > 0 ? "#ef4444" : "#7f1d1d");
      c.lineWidth = 5;
      c.beginPath(); c.ellipse(cx, cy, 46, 24, 0, i * Math.PI / 2 + 0.15 + t * 0.4, (i + 1) * Math.PI / 2 - 0.15 + t * 0.4); c.stroke();
    }
    // hologram
    var hy = cy - 30 + Math.sin(t * 2) * 3;
    glow(c, cx, hy, 34, n === 4 ? "0,212,255" : "239,68,68", 0.25);
    c.fillStyle = n === 4 ? "#7dd3fc" : "#fca5a5";
    c.beginPath(); c.moveTo(cx, hy - 14); c.lineTo(cx + 10, hy); c.lineTo(cx, hy + 14); c.lineTo(cx - 10, hy); c.closePath(); c.fill();
    text(c, n * 25 + "%", cx, cy + 2, n === 4 ? "#00d4ff" : "#e2e8f0", "center");
  };

  D.forcefield = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw, h = o.ph;
    if (G.coreOpen()) {
      glow(c, x + w / 2, y + h, 50, "0,212,255", 0.35);
      for (var j = 0; j < 4; j++) R(c, x + 16, y + 10 + j * 12 + ((t * 30) % 12), w - 32, 2, "rgba(0,212,255,0.5)");
      return;
    }
    glow(c, x + w / 2, y + h - 6, 46, "239,68,68", 0.3);
    for (var i = 0; i < 8; i++) {
      var a = 0.35 + 0.35 * Math.sin(t * 8 + i * 1.3);
      R(c, x + 4 + i * 7.5, y, 3, h, "rgba(239,68,68," + a.toFixed(2) + ")");
    }
    R(c, x + w / 2 - 9, y + h - 34, 18, 14, "#111827"); R(c, x + w / 2 - 6, y + h - 42, 12, 10, "#475569"); R(c, x + w / 2 - 3, y + h - 39, 6, 7, "#111827");
    R(c, x + w / 2 - 2, y + h - 30, 4, 5, "#ef4444");
  };

  D.wallscreen = function (c, o, G, t) {
    var x = o.px + 6, y = o.py + 8, w = o.pw - 12, h = o.ph - 18;
    R(c, x - 3, y - 3, w + 6, h + 6, "#0a0f18"); R(c, x, y, w, h, "#071622");
    text(c, "SYSTEM INTEGRITY", x + 8, y + 10, "#7dd3fc", "left");
    var keys = ["edu", "vault", "lab", "arena"], names = ["EDU", "CERT", "LAB", "SEC"];
    for (var i = 0; i < 4; i++) {
      var on = G.progress.nodes[keys[i]];
      R(c, x + 8 + i * 36, y + 22, 30, 10, on ? "#00d4ff" : (Math.sin(t * 4 + i) > 0 ? "#b91c1c" : "#7f1d1d"));
      text(c, names[i], x + 23 + i * 36, y + 40, on ? "#7dd3fc" : "#64748b", "center", "bold 8px monospace");
    }
  };

  D.plant = function (c, o) {
    var x = o.px, y = o.py;
    R(c, x + 8, y + 16, 16, 14, "#2b3546"); R(c, x + 6, y + 14, 20, 4, "#3a475c");
    R(c, x + 10, y - 2, 6, 16, "#15803d"); R(c, x + 16, y - 6, 7, 20, "#16a34a"); R(c, x + 5, y + 2, 7, 12, "#166534"); R(c, x + 19, y + 3, 7, 10, "#14532d");
  };

  D.bench = function (c, o) {
    var x = o.px, y = o.py, w = o.pw;
    R(c, x + 4, y + 8, w - 8, 10, "#243045"); R(c, x + 4, y + 8, w - 8, 3, "#33425c");
    R(c, x + 8, y + 18, 4, 10, "#151c29"); R(c, x + w - 12, y + 18, 4, 10, "#151c29");
  };

  D.banner = function (c, o) {
    var x = o.px + 12, y = o.py + 6, w = o.pw - 24, h = 52;
    R(c, x - 2, y - 2, w + 4, 3, "#94a3b8");
    var sw = w / 3;
    R(c, x, y, sw, h, "#1e3a8a"); R(c, x + sw, y, sw, h, "#e5e7eb"); R(c, x + 2 * sw, y, w - 2 * sw, h, "#7a1f35");
    R(c, x, y + h, w, 3, "rgba(0,0,0,0.3)");
  };

  D.blackboard = function (c, o) {
    var x = o.px + 4, y = o.py + 6, w = o.pw - 8, h = 50;
    R(c, x - 4, y - 4, w + 8, h + 8, "#4a3b2c"); R(c, x, y, w, h, "#10261f");
    c.globalAlpha = 0.85;
    text(c, "SITE 1101 · Team 60", x + 10, y + 12, "#d1fae5", "left");
    text(c, "NOT  AND  OR  NOR", x + 10, y + 28, "#a7f3d0", "left");
    c.strokeStyle = "#d1fae5"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(x + w - 90, y + 14); c.lineTo(x + w - 70, y + 14); c.lineTo(x + w - 60, y + 24); c.lineTo(x + w - 70, y + 34); c.lineTo(x + w - 90, y + 34); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(x + w - 60, y + 24); c.lineTo(x + w - 40, y + 24); c.stroke();
    text(c, "A·B", x + w - 82, y + 42, "#d1fae5", "left", "9px monospace");
    c.globalAlpha = 1;
    R(c, x, y + h, w, 4, "#5b4a38");
  };

  D.podium = function (c, o) {
    var x = o.px, y = o.py, w = o.pw;
    R(c, x + 4, y - 10, w - 8, 8, "#f1f5f9"); R(c, x + 4, y - 2, w - 8, 2, "#94a3b8");
    R(c, x + 8, y, w - 16, 28, "#e2e8f0"); R(c, x + 8, y + 22, w - 16, 6, "#cbd5e1");
    c.fillStyle = "#7a1f35"; c.beginPath(); c.arc(x + w / 2, y + 12, 5, 0, Math.PI * 2); c.fill();
  };

  D.desk = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw;
    R(c, x, y + 6, w, 16, "#283449"); R(c, x, y + 6, w, 3, "#3a4862"); R(c, x, y + 22, w, 8, "#1a2232");
    for (var i = 0; i < o.w; i++) {
      var lx = x + 8 + i * T;
      R(c, lx, y + 2, 16, 10, "#94a3b8"); R(c, lx + 2, y + 3, 12, 7, (Math.sin(t + i + o.py) > 0.7) ? "#38bdf8" : "#1e293b");
    }
  };

  D.bookshelf = function (c, o) {
    var x = o.px, y = o.py - 26, w = o.pw, h = o.ph + 26;
    R(c, x, y, w, h, "#2a2f3b"); R(c, x, y, w, 3, "#3b4252");
    var rand = rng(o.px + o.py);
    var cols = ["#475569", "#7a1f35", "#1e3a8a", "#0e7490", "#a16207", "#334155"];
    for (var s = 0; s < 3; s++) {
      var sy = y + 5 + s * 15;
      R(c, x + 2, sy + 12, w - 4, 2, "#151922");
      for (var bx = x + 4; bx < x + w - 6; bx += 5) R(c, bx, sy + 2 + Math.floor(rand() * 3), 4, 10, cols[Math.floor(rand() * cols.length)]);
    }
  };

  D.rack = function (c, o, G, t) {
    var x = o.px + 4, y = o.py - 18, w = o.pw - 8, h = o.ph + 18;
    var state = o.decor ? "decor" : (G.progress.racks[o.id] ? "on" : "off");
    R(c, x, y, w, h, "#0f1623"); R(c, x, y, w, 3, "#3a4862"); R(c, x, y, 2, h, "#263247"); R(c, x + w - 2, y, 2, h, "#070b12");
    for (var r = 0; r < 7; r++) {
      var ry = y + 8 + r * 9;
      R(c, x + 5, ry, w - 10, 6, "#1a2333");
      for (var l = 0; l < 3; l++) {
        var col;
        if (state === "on") col = Math.sin(t * 6 + r * 2 + l) > -0.3 ? "#22c55e" : "#14532d";
        else if (state === "off") col = Math.sin(t * 7 + r + l * 2) > 0.2 ? "#ef4444" : "#450a0a";
        else col = Math.sin(t * 3 + r * 1.3 + l + o.px) > 0.4 ? "#38bdf8" : "#0c4a6e";
        R(c, x + 8 + l * 6, ry + 2, 3, 2, col);
      }
      R(c, x + w - 18, ry + 2, 10, 2, "#2c3850");
    }
    if (!o.decor) {
      var lab = { security: "SEC", web: "WEB", ai: "AI", data: "DATA" }[o.id];
      R(c, x + 4, y + h - 12, w - 8, 10, state === "on" ? "#064e3b" : "#3b0a0f");
      text(c, lab, x + w / 2, y + h - 7, state === "on" ? "#4ade80" : "#fca5a5", "center", "bold 8px monospace");
      glow(c, x + w / 2, y + h + 4, 30, state === "on" ? "34,197,94" : "239,68,68", 0.16);
    }
  };

  D.pedestal = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw;
    R(c, x + 10, y + 2, w - 20, 26, "#1f2937"); R(c, x + 6, y, w - 12, 5, "#3b4a60"); R(c, x + 6, y + 26, w - 12, 4, "#111827");
    var cx = x + w / 2, by = y - 4 + Math.sin(t * 2 + o.px) * 2;
    if (o.id === "poliqon") {
      glow(c, cx, by - 12, 26, "205,127,50", 0.3);
      R(c, cx - 8, by - 22, 16, 12, "#cd7f32"); R(c, cx - 12, by - 20, 4, 6, "#a8652a"); R(c, cx + 8, by - 20, 4, 6, "#a8652a");
      R(c, cx - 3, by - 10, 6, 5, "#a8652a"); R(c, cx - 7, by - 5, 14, 4, "#7c4a1e");
      text(c, "3", cx, by - 16, "#3b1f08", "center", "bold 9px monospace");
    } else {
      glow(c, cx, by - 12, 26, "0,212,255", 0.3);
      R(c, cx - 10, by - 22, 20, 13, "#0e3a4a"); R(c, cx - 8, by - 20, 16, 9, "#22d3ee");
      R(c, cx - 12, by - 9, 24, 3, "#64748b");
      text(c, "</>", cx, by - 15, "#083344", "center", "bold 8px monospace");
    }
  };

  D.console = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw;
    R(c, x + 2, y + 8, w - 4, 22, "#1b2535"); R(c, x + 2, y + 8, w - 4, 3, "#33415a");
    ["AZ", "TR", "EN"].forEach(function (s, i) {
      var sx = x + 6 + i * 30;
      R(c, sx, y - 16, 26, 20, "#0a0f18"); R(c, sx + 2, y - 14, 22, 16, "#082f49");
      text(c, s, sx + 13, y - 6, "#7dd3fc", "center", "bold 9px monospace");
    });
  };

  D.shelf = function (c, o) {
    var x = o.px, y = o.py - 8, w = o.pw;
    R(c, x, y, w, 38, "#1c2433"); R(c, x, y, w, 3, "#2f3b52");
    for (var bx = x + 4; bx < x + w - 14; bx += 18) { R(c, bx, y + 6, 14, 12, "#334155"); R(c, bx, y + 22, 14, 12, "#2b3546"); R(c, bx + 4, y + 10, 6, 2, "#64748b"); }
  };

  D.workbench = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw, h = o.ph;
    R(c, x, y + 8, w, h - 16, "#2a3442"); R(c, x, y + 8, w, 3, "#3c4a5e"); R(c, x + 4, y + h - 8, 6, 8, "#151c27"); R(c, x + w - 10, y + h - 8, 6, 8, "#151c27");
    R(c, x + 10, y + 16, 50, 26, "#e2e8f0");
    for (var i = 0; i < 9; i++) for (var j = 0; j < 4; j++) R(c, x + 13 + i * 5, y + 19 + j * 6, 2, 2, "#94a3b8");
    var phase = Math.floor(t * 1.2) % 4;
    var ledA = phase & 1, ledB = phase >> 1;
    [["#ef4444", !ledA], ["#22c55e", ledA && ledB], ["#facc15", ledA || ledB]].forEach(function (L, i) {
      var lx = x + 70, ly = y + 16 + i * 9;
      R(c, lx, ly, 6, 6, L[1] ? L[0] : "#334155");
      if (L[1]) glow(c, lx + 3, ly + 3, 10, L[0] === "#ef4444" ? "239,68,68" : L[0] === "#22c55e" ? "34,197,94" : "250,204,21", 0.5);
    });
    R(c, x + 20, y + 44, 30, 6, "#475569");
  };

  D.screenstation = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw, h = o.ph;
    R(c, x + w / 2 - 3, y + 10, 6, h - 14, "#334155"); R(c, x + w / 2 - 18, y + h - 6, 36, 5, "#1f2937");
    R(c, x + 4, y - 22, w - 8, 40, "#0a0f18"); R(c, x + 7, y - 19, w - 14, 34, "#f8fafc");
    var cols = ["#4f46e5", "#16a34a", "#f59e0b", "#0ea5e9", "#db2777"];
    for (var i = 0; i < 4; i++) R(c, x + 12 + (i % 2) * 6, y - 14 + i * 7, 30 + ((i * 13) % 20), 5, cols[(i + Math.floor(t)) % cols.length]);
    R(c, x + w - 26, y - 14, 14, 14, "#0f172a"); R(c, x + w - 23, y - 11, 3, 3, "#ef4444"); R(c, x + w - 18, y - 6, 3, 3, "#ef4444");
  };

  D.robotstation = function (c, o, G, t) {
    var x = o.px, y = o.py, w = o.pw, h = o.ph;
    R(c, x, y + 8, w, h - 16, "#2a3442"); R(c, x, y + 8, w, 3, "#3c4a5e"); R(c, x + 4, y + h - 8, 6, 8, "#151c27"); R(c, x + w - 10, y + h - 8, 6, 8, "#151c27");
    R(c, x + 8, y - 8, 44, 28, "#0a0f18"); R(c, x + 10, y - 6, 40, 22, "#0b1726");
    for (var i = 0; i < 4; i++) R(c, x + 13 + (i % 2) * 5, y - 3 + i * 5, 14 + ((i * 7 + Math.floor(t * 2)) % 16), 2, i % 2 ? "#facc15" : "#7dd3fc");
    R(c, x + 4, y + 20, 52, 5, "#475569");
    R(c, x + 64, y + 14, 22, 28, "#e5e7eb"); R(c, x + 68, y + 18, 14, 9, "#a3e635"); R(c, x + 68, y + 31, 14, 6, "#9ca3af");
  };

  D.robot = function (c, r) {
    c.save(); c.translate(r.x, r.y); c.rotate(r.a);
    R(c, -11, -10, 22, 4, "#111"); R(c, -11, 6, 22, 4, "#111");
    R(c, -9, -7, 18, 14, "#e5e7eb"); R(c, -5, -4, 8, 8, "#9ca3af");
    R(c, 9, -2, 3, 4, "#ef4444");
    c.restore();
    glow(c, r.x + Math.cos(r.a) * 12, r.y + Math.sin(r.a) * 12, 8, "239,68,68", 0.5);
  };

  D.powerpanel = function (c, o, G, t) {
    var x = o.px + 4, y = o.py - 14, w = o.pw - 8, h = o.ph + 14;
    var on = G.progress.circuit;
    R(c, x, y, w, h, "#1c2533"); R(c, x, y, w, 3, "#3a475c"); R(c, x + 4, y + 6, w - 8, h - 18, "#141c28");
    for (var i = 0; i < 4; i++) {
      R(c, x + 12 + i * 22, y + 14, 10, 18, "#0b111b");
      R(c, x + 14 + i * 22, y + (on ? 16 : 24), 6, 6, on ? "#22c55e" : "#64748b");
    }
    var lamp = on ? "#22c55e" : (Math.sin(t * 6) > 0 ? "#ef4444" : "#7f1d1d");
    c.fillStyle = lamp; c.beginPath(); c.arc(x + w - 14, y + 22, 7, 0, Math.PI * 2); c.fill();
    glow(c, x + w - 14, y + 22, 22, on ? "34,197,94" : "239,68,68", 0.35);
    if (!on) for (var s = 0; s < w - 8; s += 12) { R(c, x + 4 + s, y + h - 10, 6, 6, "#f59e0b"); R(c, x + 10 + s, y + h - 10, 6, 6, "#111"); }
    else R(c, x + 4, y + h - 10, w - 8, 6, "#14532d");
  };

  D.crate = function (c, o) {
    var x = o.px + 3, y = o.py, w = o.pw - 6;
    R(c, x, y + 2, w, 28, "#2b3443"); R(c, x, y + 2, w, 3, "#3b4659");
    c.strokeStyle = "#1c2330"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 2, y + 6); c.lineTo(x + w - 2, y + 28); c.moveTo(x + w - 2, y + 6); c.lineTo(x + 2, y + 28); c.stroke();
  };

  D.pillar = function (c, o, G, t) {
    var x = o.px + 6, y = o.py - 30, w = o.pw - 12, h = o.ph + 30;
    var safe = G.progress.nodes.arena;
    R(c, x, y, w, h, "#1a1320"); R(c, x, y, w, 4, "#3a2638");
    for (var i = 0; i < 4; i++) {
      var a = 0.5 + 0.4 * Math.sin(t * 4 + i + o.px);
      R(c, x + 6, y + 8 + i * 12, w - 12, 3, safe ? "rgba(0,212,255," + a.toFixed(2) + ")" : "rgba(239,68,68," + a.toFixed(2) + ")");
    }
    glow(c, x + w / 2, y + h, 30, safe ? "0,212,255" : "239,68,68", 0.18);
  };

  D.reactor = function (c, o, G, t) {
    var cx = o.px + o.pw / 2, cy = o.py + o.ph / 2;
    glow(c, cx, cy, 120, "0,212,255", 0.25 + 0.08 * Math.sin(t * 2));
    c.fillStyle = "#0b1b2b"; c.beginPath(); c.arc(cx, cy, 60, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1e3a5f"; c.lineWidth = 6; c.stroke();
    c.lineWidth = 4;
    for (var i = 0; i < 6; i++) {
      c.strokeStyle = i % 2 ? "#00d4ff" : "#2563eb";
      c.beginPath(); c.arc(cx, cy, 48, t * 1.2 + i * Math.PI / 3, t * 1.2 + i * Math.PI / 3 + 0.7); c.stroke();
    }
    for (var j = 0; j < 4; j++) {
      c.strokeStyle = "rgba(125,211,252,0.7)";
      c.beginPath(); c.arc(cx, cy, 34, -t * 2 + j * Math.PI / 2, -t * 2 + j * Math.PI / 2 + 0.9); c.stroke();
    }
    var g = c.createRadialGradient(cx, cy, 0, cx, cy, 24);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.4, "#7dd3fc"); g.addColorStop(1, "rgba(0,212,255,0)");
    c.fillStyle = g; c.beginPath(); c.arc(cx, cy, 24 + Math.sin(t * 4) * 2, 0, Math.PI * 2); c.fill();
  };

  D.panel = function (c, o, G, t) {
    var x = o.px + 6, y = o.py + 10, w = o.pw - 12, h = o.ph - 22;
    R(c, x - 3, y - 3, w + 6, h + 6, "#081420"); R(c, x, y, w, h, "#06202f");
    for (var i = 0; i < 5; i++) {
      var bh = 6 + Math.abs(Math.sin(t * 2 + i + o.px)) * (h - 14);
      R(c, x + 8 + i * 20, y + h - 4 - bh, 12, bh, i % 2 ? "#2563eb" : "#00d4ff");
    }
  };

  D.pylon = function (c, o, G, t) {
    var cx = o.px + 16, y = o.py;
    R(c, cx - 6, y + 14, 12, 16, "#0f2236"); R(c, cx - 3, y - 6, 6, 22, "#15304b");
    glow(c, cx, y - 6, 22, "0,212,255", 0.4 + 0.2 * Math.sin(t * 3 + o.px));
    R(c, cx - 3, y - 9, 6, 6, "#7dd3fc");
  };

  D.bot = function (c, b, active, t) {
    var bob = active ? Math.sin(b.bob) * 2 : 0;
    var x = b.x, y = b.y;
    c.fillStyle = "rgba(0,0,0,0.4)"; c.beginPath(); c.ellipse(x, y + 12, 10, 4, 0, 0, Math.PI * 2); c.fill();
    var by = y - 6 + bob + (active ? 0 : 8);
    if (active) glow(c, x, by, 26, "245,158,11", 0.25);
    R(c, x - 11, by - 9, 22, 18, active ? "#f59e0b" : "#475569");
    R(c, x - 11, by - 9, 22, 4, active ? "#fbbf24" : "#64748b");
    R(c, x - 8, by - 2, 16, 6, active ? "#451a03" : "#1e293b");
    if (active) { R(c, x - 6 + Math.sin(t * 3 + b.bob) * 4, by - 1, 4, 4, "#ef4444"); glow(c, x, by + 1, 10, "239,68,68", 0.6); }
    R(c, x - 9, by - 13, 2, 4, "#94a3b8"); R(c, x + 7, by - 13, 2, 4, "#94a3b8");
    R(c, x - 13, by + 2, 3, 5, active ? "#b45309" : "#334155"); R(c, x + 10, by + 2, 3, 5, active ? "#b45309" : "#334155");
  };

  // wall-mounted objects are drawn before everything else
  var WALL = { wallscreen: 1, banner: 1, blackboard: 1, panel: 1, track: 1, forcefield: 1 };

  /* ---------- hub cables (dynamic colour) ---------- */
  function drawCables(c, room, G, t) {
    c.lineCap = "square";
    Object.keys(room.cables).forEach(function (key) {
      var pts = room.cables[key];
      var on = key === "core" ? G.securedCount() === 4 : G.progress.nodes[key];
      var col = on ? "#00d4ff" : key === "core" ? "#334155" : "#b91c1c";
      c.strokeStyle = col; c.lineWidth = 3;
      c.beginPath(); c.moveTo(pts[0][0] * T, pts[0][1] * T);
      for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * T, pts[i][1] * T);
      c.stroke();
      // travelling pulse
      var segs = [], total = 0;
      for (var s = 1; s < pts.length; s++) { var L = Math.hypot(pts[s][0] - pts[s - 1][0], pts[s][1] - pts[s - 1][1]) * T; segs.push(L); total += L; }
      var d = ((on ? t * 140 : t * 60) + key.length * 50) % total;
      if (on) d = total - d; // secured: data flows toward the core
      for (var k = 0; k < segs.length; k++) {
        if (d <= segs[k]) {
          var f = d / segs[k];
          var px = (pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f) * T, py = (pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f) * T;
          if (on || Math.sin(t * 10) > 0) {
            R(c, px - 3, py - 3, 6, 6, on ? "#e0f7ff" : "#fca5a5");
            glow(c, px, py, 12, on ? "0,212,255" : "239,68,68", 0.6);
          }
          break;
        }
        d -= segs[k];
      }
      // node light at the sector end
      var e = pts[pts.length - 1];
      if (key !== "core") glow(c, e[0] * T, e[1] * T, 24, on ? "0,212,255" : "239,68,68", 0.35 + 0.15 * Math.sin(t * 4));
    });
  }

  /* ---------- prompt bubble ---------- */
  function drawPrompt(c, ob, touch) {
    var label = (touch ? "[A] " : "[E] ") + ob.label;
    c.font = FONT;
    var tw = c.measureText(label).width + 16;
    var x = Math.max(4, Math.min(W - tw - 4, ob.px + ob.pw / 2 - tw / 2));
    var y = Math.max(4, ob.py - 62);
    R(c, x, y, tw, 20, "rgba(6,10,17,0.92)");
    c.strokeStyle = "#00d4ff"; c.lineWidth = 1; c.strokeRect(x + 0.5, y + 0.5, tw - 1, 19);
    text(c, label, x + 8, y + 10.5, "#e2f8ff", "left");
  }

  /* ---------- main draw ---------- */
  function draw(G, t) {
    var room = G.room, c = ctx;
    c.drawImage(staticLayer(room, G), 0, 0);

    // light pools under interactive objects
    room.objects.forEach(function (o) {
      if (o.interact && o.type !== "forcefield") glow(c, o.px + o.pw / 2, o.py + o.ph, 46, themeOf(room, G).light, 0.1);
    });

    if (room.id === "hub") drawCables(c, room, G, t);

    room.objects.forEach(function (o) { if (WALL[o.type] && D[o.type]) D[o.type](c, o, G, t); });

    // depth-sorted drawables
    var list = [];
    room.objects.forEach(function (o) { if (!WALL[o.type] && D[o.type]) list.push({ y: o.py + o.ph, f: function () { D[o.type](c, o, G, t); } }); });
    G.bots.forEach(function (b) { list.push({ y: b.y + 11, f: function () { D.bot(c, b, G.botsActive(), t); } }); });
    if (room.trackLoop) {
      var rp = CQ.Entities.robotPos(room.trackLoop, t * 0.05);
      list.push({ y: rp.y + 6, f: function () { D.robot(c, rp); } });
    }
    list.push({ y: G.player.y, f: function () { CQ.Player.draw(c, G.player, t); } });
    list.sort(function (a, b) { return a.y - b.y; });
    list.forEach(function (d) { d.f(); });

    // markers above unfinished interactables
    room.objects.forEach(function (o) {
      if (!o.interact || !G.isAvailable(o) || G.isDone(o) || o === G.nearest) return;
      if (o.type === "forcefield") return;
      var mx = o.px + o.pw / 2, my = o.py - 40 + Math.sin(t * 3 + o.px) * 3;
      c.fillStyle = o.red ? "#f87171" : "#00d4ff";
      c.beginPath(); c.moveTo(mx, my - 6); c.lineTo(mx + 5, my); c.lineTo(mx, my + 6); c.lineTo(mx - 5, my); c.closePath(); c.fill();
    });

    // Project Lab power failure: darkness with a light around the player
    if (room.id === "lab" && !G.progress.circuit) {
      darkCtx.globalCompositeOperation = "source-over";
      darkCtx.clearRect(0, 0, W, H);
      darkCtx.fillStyle = "rgba(2,4,8,0.78)"; darkCtx.fillRect(0, 0, W, H);
      darkCtx.globalCompositeOperation = "destination-out";
      var holes = [[G.player.x, G.player.y - 18, 150]];
      room.objects.forEach(function (o) { if (o.interact) holes.push([o.px + o.pw / 2, o.py + o.ph / 2 - 10, 70]); });
      holes.forEach(function (hl) {
        var g = darkCtx.createRadialGradient(hl[0], hl[1], 0, hl[0], hl[1], hl[2]);
        g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.6, "rgba(0,0,0,0.6)"); g.addColorStop(1, "rgba(0,0,0,0)");
        darkCtx.fillStyle = g; darkCtx.fillRect(hl[0] - hl[2], hl[1] - hl[2], hl[2] * 2, hl[2] * 2);
      });
      c.drawImage(dark, 0, 0);
    }
    if (room.id === "arena" && !G.progress.nodes.arena) {
      c.fillStyle = "rgba(239,68,68," + (0.04 + 0.03 * Math.sin(t * 2)).toFixed(3) + ")";
      c.fillRect(0, 0, W, H);
    }

    c.drawImage(vignette, 0, 0);
    if (G.nearest && G.state === "play") drawPrompt(c, G.nearest, G.touch);
  }

  return { init: init, draw: draw, clearCache: function () { cache = {}; } };
})();
