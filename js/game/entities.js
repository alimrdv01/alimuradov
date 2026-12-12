/* ==========================================================================
   entities.js : moving things (bug bots, the EV3 robot) and
   finding the interactable object nearest to the player.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Entities = (function () {
  "use strict";
  var T = CQ.World.T;

  /* ---------- Bug bots (Security Arena) ---------- */
  function makeBots(room) {
    return (room.bots || []).map(function (b) {
      return {
        ax: b.ax * T, ay: b.ay * T, bx: b.bx * T, by: b.by * T,
        speed: b.speed, t: 0, dir: 1,
        x: b.ax * T, y: b.ay * T, size: 22, bob: Math.random() * 6
      };
    });
  }

  function updateBots(bots, dt, active) {
    bots.forEach(function (b) {
      b.bob += dt * 6;
      if (!active) return;
      var len = Math.hypot(b.bx - b.ax, b.by - b.ay) || 1;
      b.t += (b.speed * dt / len) * b.dir;
      if (b.t >= 1) { b.t = 1; b.dir = -1; }
      if (b.t <= 0) { b.t = 0; b.dir = 1; }
      b.x = b.ax + (b.bx - b.ax) * b.t;
      b.y = b.ay + (b.by - b.ay) * b.t;
    });
  }

  function botHits(bots, player) {
    var hb = CQ.Player.hitbox(player, player.x, player.y);
    // slightly taller hitbox for the bot check so contact feels fair
    hb = { x: hb.x, y: hb.y - 10, w: hb.w, h: hb.h + 10 };
    for (var i = 0; i < bots.length; i++) {
      var b = bots[i], s = b.size - 4;
      if (CQ.Player.overlaps(hb, { x: b.x - s / 2, y: b.y - s / 2, w: s, h: s })) return true;
    }
    return false;
  }

  /* ---------- EV3 robot following the track (Project Lab) ---------- */
  function robotPos(loop, t) {
    // rounded-rectangle loop, t in [0,1)
    var x = loop.x * T, y = loop.y * T, w = loop.w * T, h = loop.h * T;
    var per = 2 * (w + h);
    var d = (t % 1) * per;
    if (d < w) return { x: x + d, y: y, a: 0 };
    d -= w;
    if (d < h) return { x: x + w, y: y + d, a: Math.PI / 2 };
    d -= h;
    if (d < w) return { x: x + w - d, y: y + h, a: Math.PI };
    d -= w;
    return { x: x, y: y + h - d, a: -Math.PI / 2 };
  }

  /* ---------- Interaction ---------- */
  var RANGE = 22;
  function distToRect(px, py, ob) {
    var dx = Math.max(ob.px - px, 0, px - (ob.px + ob.pw));
    var dy = Math.max(ob.py - py, 0, py - (ob.py + ob.ph));
    return Math.hypot(dx, dy);
  }

  function nearest(room, player, isAvailable) {
    var best = null, bestD = Infinity;
    room.objects.forEach(function (ob) {
      if (!ob.interact || !isAvailable(ob)) return;
      // use a point slightly in front of the feet in the facing direction
      var fx = player.x + (player.dir === "left" ? -6 : player.dir === "right" ? 6 : 0);
      var fy = player.y - 6 + (player.dir === "up" ? -8 : player.dir === "down" ? 4 : 0);
      var d = distToRect(fx, fy, ob);
      if (d < RANGE && d < bestD) { best = ob; bestD = d; }
    });
    return best;
  }

  return {
    makeBots: makeBots, updateBots: updateBots, botHits: botHits,
    robotPos: robotPos, nearest: nearest
  };
})();
