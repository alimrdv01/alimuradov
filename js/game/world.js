/* ==========================================================================
   world.js : room layouts, doors, objects and collision map
   Every room is one screen: 30 x 17 tiles of 32px (960 x 544).
   Rows 0-1 are the back wall, row 16 the front wall, cols 0 / 29 side walls.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.World = (function () {
  "use strict";
  var T = 32, COLS = 30, ROWS = 17, W = COLS * T, H = ROWS * T;

  /* Object helper: o(type, x, y, w, h, extra) — positions in tiles */
  function o(type, x, y, w, h, extra) {
    var obj = { type: type, x: x, y: y, w: w || 1, h: h || 1, solid: true };
    if (extra) for (var k in extra) obj[k] = extra[k];
    return obj;
  }

  var rooms = {
    hub: {
      name: "Central Hub", sub: "SECTOR 00 · NETWORK CORE ACCESS", theme: "hub",
      doors: [
        { id: "w", side: "W", at: 7, to: "edu", toDoor: "e", label: "EDUCATION LAB" },
        { id: "e", side: "E", at: 7, to: "vault", toDoor: "w", label: "CERT VAULT" },
        { id: "sw", side: "S", at: 6, to: "lab", toDoor: "n", label: "PROJECT LAB" },
        { id: "se", side: "S", at: 22, to: "arena", toDoor: "n", label: "SECURITY ARENA" },
        { id: "n", side: "N", at: 14, to: "core", toDoor: "s", label: "CORE", locked: true }
      ],
      objects: [
        o("terminal", 11, 2, 2, 1, { id: "sys", interact: "sys", label: "SYS-01 Briefing" }),
        o("netcore", 13, 7, 4, 3, { id: "netmap", interact: "netmap", label: "Network Map" }),
        o("forcefield", 14, 0, 2, 2, { id: "corelock", interact: "corelock", label: "Core Door" }),
        o("wallscreen", 18, 0, 5, 2, { solid: false }),
        o("plant", 2, 2), o("plant", 27, 2), o("plant", 2, 14), o("plant", 27, 14),
        o("bench", 3, 11, 3, 1), o("bench", 24, 11, 3, 1)
      ],
      // network cables from the core console to each sector door (tile centres)
      cables: {
        edu: [[13, 8.5], [0.5, 8.5]],
        vault: [[17, 8.5], [29.5, 8.5]],
        lab: [[14, 10], [14, 13], [7, 13], [7, 16.5]],
        arena: [[16, 10], [16, 13], [23, 13], [23, 16.5]],
        core: [[15, 7], [15, 0.5]]
      }
    },

    edu: {
      name: "Education Lab", sub: "SECTOR 01", theme: "edu", node: "edu",
      doors: [{ id: "e", side: "E", at: 7, to: "hub", toDoor: "w" }],
      objects: [
        o("banner", 19, 0, 2, 2, { solid: false }),
        o("blackboard", 10, 0, 8, 2, { solid: false }),
        o("podium", 13, 2, 2, 1),
        o("desk", 4, 6, 4, 1), o("desk", 10, 6, 4, 1),
        o("desk", 4, 9, 4, 1), o("desk", 10, 9, 4, 1),
        o("desk", 4, 12, 4, 1), o("desk", 10, 12, 4, 1),
        o("bookshelf", 22, 2, 3, 1), o("bookshelf", 26, 2, 2, 1),
        o("terminal", 18, 4, 2, 1, { id: "edu1", interact: "edu1", label: "Academic Records" }),
        o("terminal", 24, 10, 2, 1, { id: "edu2", interact: "edu2", label: "Exam Results" }),
        o("terminal", 18, 13, 2, 1, { id: "edu3", interact: "edu3", label: "Personal File" }),
        o("plant", 27, 14)
      ]
    },

    vault: {
      name: "Certificate Vault", sub: "SECTOR 02", theme: "vault", node: "vault",
      doors: [{ id: "w", side: "W", at: 7, to: "hub", toDoor: "e" }],
      objects: [
        o("rack", 10, 2, 2, 2, { id: "security", interact: "rack", label: "Rack · Cybersecurity" }),
        o("rack", 14, 2, 2, 2, { id: "web", interact: "rack", label: "Rack · Web Dev" }),
        o("rack", 18, 2, 2, 2, { id: "ai", interact: "rack", label: "Rack · AI" }),
        o("rack", 22, 2, 2, 2, { id: "data", interact: "rack", label: "Rack · Data & Business" }),
        o("rack", 26, 2, 2, 2, { decor: true }),
        o("pedestal", 8, 10, 2, 1, { id: "poliqon", interact: "trophy", label: "Trophy · Poliqon" }),
        o("pedestal", 13, 10, 2, 1, { id: "neurobridge", interact: "trophy", label: "Badge · NeuroBridge.SI" }),
        o("console", 22, 10, 3, 1, { id: "langs", interact: "langs", label: "Language Console" }),
        o("shelf", 3, 14, 3, 1), o("shelf", 18, 14, 4, 1), o("shelf", 24, 14, 3, 1)
      ]
    },

    lab: {
      name: "Project Lab", sub: "SECTOR 03", theme: "lab", node: "lab",
      doors: [{ id: "n", side: "N", at: 14, to: "hub", toDoor: "sw" }],
      objects: [
        o("workbench", 4, 6, 3, 2, { id: "p1", interact: "project", label: "P/01 · Logic Gates" }),
        o("screenstation", 4, 11, 3, 2, { id: "p2", interact: "project", label: "P/02 · Hour of AI" }),
        o("robotstation", 21, 3, 3, 2, { id: "p3", interact: "project", label: "P/03 · EV3 Robot" }),
        o("powerpanel", 12, 13, 4, 2, { id: "circuit", interact: "circuit", label: "Power Circuit" }),
        o("track", 18, 7, 10, 7, { solid: false }),
        o("plant", 27, 2), o("crate", 2, 14), o("crate", 3, 14)
      ],
      // the EV3 robot loops around this rectangle (inside the track mat)
      trackLoop: { x: 19, y: 8, w: 8, h: 5 }
    },

    arena: {
      name: "Security Arena", sub: "SECTOR 04", theme: "arena", node: "arena",
      doors: [{ id: "n", side: "N", at: 14, to: "hub", toDoor: "se" }],
      objects: [
        o("pillar", 5, 8, 2, 1), o("pillar", 14, 8, 2, 1), o("pillar", 23, 8, 2, 1),
        o("terminal", 3, 13, 2, 1, { id: "phish", interact: "phish", label: "Challenge · Phishing Inbox", red: true }),
        o("terminal", 14, 14, 2, 1, { id: "pass", interact: "pass", label: "Challenge · Password Forge", red: true }),
        o("terminal", 25, 13, 2, 1, { id: "link", interact: "link", label: "Challenge · Suspicious Link", red: true })
      ],
      bots: [
        { ax: 2, ay: 6, bx: 27, by: 6, speed: 95 },
        { ax: 27, ay: 10.6, bx: 2, by: 10.6, speed: 115 },
        { ax: 9.5, ay: 11.5, bx: 9.5, by: 15, speed: 70 },
        { ax: 20.5, ay: 15, bx: 20.5, by: 11.5, speed: 70 }
      ]
    },

    core: {
      name: "The Core", sub: "SECTOR 05 · FINAL", theme: "core",
      doors: [{ id: "s", side: "S", at: 14, to: "hub", toDoor: "n" }],
      objects: [
        o("reactor", 13, 4, 4, 4),
        o("panel", 8, 0, 4, 2, { solid: false }), o("panel", 18, 0, 4, 2, { solid: false }),
        o("pylon", 6, 6, 1, 1), o("pylon", 23, 6, 1, 1), o("pylon", 6, 11, 1, 1), o("pylon", 23, 11, 1, 1),
        o("terminal", 14, 11, 2, 1, { id: "final", interact: "final", label: "Analyst Profile" })
      ]
    }
  };

  /* ---------- Build collision grids ---------- */
  Object.keys(rooms).forEach(function (id) {
    var room = rooms[id];
    room.id = id;
    var grid = [];
    for (var r = 0; r < ROWS; r++) {
      grid[r] = [];
      for (var c = 0; c < COLS; c++) {
        grid[r][c] = (r <= 1 || r === ROWS - 1 || c === 0 || c === COLS - 1) ? 1 : 0;
      }
    }
    room.doors.forEach(function (d) {
      for (var i = 0; i < 2; i++) {
        if (d.side === "W") grid[d.at + i][0] = 0;
        if (d.side === "E") grid[d.at + i][COLS - 1] = 0;
        if (d.side === "N") { grid[0][d.at + i] = 0; grid[1][d.at + i] = 0; }
        if (d.side === "S") grid[ROWS - 1][d.at + i] = 0;
      }
    });
    room.grid = grid;
    room.objects.forEach(function (ob) {
      ob.px = ob.x * T; ob.py = ob.y * T; ob.pw = ob.w * T; ob.ph = ob.h * T;
    });
  });

  /* Point where the player appears when entering a room through door `doorId` */
  function arrival(room, doorId) {
    var d = room.doors.filter(function (x) { return x.id === doorId; })[0];
    if (!d) return { x: W / 2, y: H / 2, dir: "down" };
    var mid = (d.at + 1) * T;
    if (d.side === "W") return { x: T + 24, y: mid + 6, dir: "right" };
    if (d.side === "E") return { x: W - T - 24, y: mid + 6, dir: "left" };
    if (d.side === "N") return { x: mid, y: 2 * T + 26, dir: "down" };
    return { x: mid, y: H - T - 16, dir: "up" };
  }

  /* Door the player is currently walking through, if any */
  function doorAt(room, x, y) {
    for (var i = 0; i < room.doors.length; i++) {
      var d = room.doors[i];
      var lo = d.at * T, hi = (d.at + 2) * T;
      if (d.side === "W" && x < 14 && y > lo && y < hi + 8) return d;
      if (d.side === "E" && x > W - 14 && y > lo && y < hi + 8) return d;
      if (d.side === "N" && y < 44 && x > lo && x < hi) return d;
      if (d.side === "S" && y > H - 10 && x > lo && x < hi) return d;
    }
    return null;
  }

  return { T: T, COLS: COLS, ROWS: ROWS, W: W, H: H, rooms: rooms, arrival: arrival, doorAt: doorAt };
})();
