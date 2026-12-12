/* ==========================================================================
   player.js : movement, collision, animation and drawing of Ali's avatar
   Position (x, y) is the centre of the character's feet.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Player = (function () {
  "use strict";
  var SPEED = 165;
  var HB = { w: 18, h: 10 }; // feet hitbox

  function create(x, y, dir) {
    return { x: x, y: y, dir: dir || "down", moving: false, anim: 0, flash: 0 };
  }

  function hitbox(p, x, y) {
    return { x: x - HB.w / 2, y: y - HB.h, w: HB.w, h: HB.h };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  /* Is the rectangle blocked by walls or solid objects? */
  function blocked(room, r, isSolid) {
    var T = CQ.World.T;
    var c0 = Math.floor(r.x / T), c1 = Math.floor((r.x + r.w - 0.01) / T);
    var r0 = Math.floor(r.y / T), r1 = Math.floor((r.y + r.h - 0.01) / T);
    for (var row = r0; row <= r1; row++) {
      for (var col = c0; col <= c1; col++) {
        if (row < 0 || row >= CQ.World.ROWS || col < 0 || col >= CQ.World.COLS) continue;
        if (room.grid[row][col]) return true;
      }
    }
    for (var i = 0; i < room.objects.length; i++) {
      var ob = room.objects[i];
      if (!isSolid(ob)) continue;
      // objects block only their lower part so the player can stand "in front" of tall things
      var box = { x: ob.px + 2, y: ob.py + 4, w: ob.pw - 4, h: ob.ph - 4 };
      if (overlaps(r, box)) return true;
    }
    return false;
  }

  function update(p, dt, axis, room, isSolid) {
    var len = Math.hypot(axis.x, axis.y);
    var ax = axis.x, ay = axis.y;
    if (len > 1) { ax /= len; ay /= len; }
    p.moving = len > 0.05;
    if (p.moving) {
      if (Math.abs(ax) > Math.abs(ay)) p.dir = ax > 0 ? "right" : "left";
      else p.dir = ay > 0 ? "down" : "up";
      p.anim += dt * 9 * Math.min(1, len);

      // move each axis separately so the player slides along walls
      var nx = p.x + ax * SPEED * dt;
      if (!blocked(room, hitbox(p, nx, p.y), isSolid)) p.x = nx;
      var ny = p.y + ay * SPEED * dt;
      if (!blocked(room, hitbox(p, p.x, ny), isSolid)) p.y = ny;

      p.x = Math.max(4, Math.min(CQ.World.W - 4, p.x));
      p.y = Math.max(HB.h + 2, Math.min(CQ.World.H - 2, p.y));
    } else {
      p.anim = 0;
    }
    if (p.flash > 0) p.flash -= dt;
  }

  /* ---------- Drawing (2px "pixels") ---------- */
  var C = {
    hair: "#1f160f", hairHi: "#3a2a1d", skin: "#e2b590", skinSh: "#c8956f",
    sweater: "#1c2647", sweaterSh: "#141b35", sweaterHi: "#2a3766",
    pants: "#22252e", shoes: "#0d0f14", eye: "#0b0f17", logo: "#e2e8f0"
  };

  function draw(ctx, p, t) {
    if (p.flash > 0 && Math.floor(p.flash * 12) % 2 === 0) return; // hit blink
    var S = 2;
    var x = Math.round(p.x) - 7 * S;      // sprite is 14 px wide (x2)
    var y = Math.round(p.y) - 22 * S;     // and 22 px tall (x2)
    var step = p.moving ? Math.floor(p.anim) % 4 : 0;
    var bob = p.moving && (step === 1 || step === 3) ? -S : 0;
    var px = function (cx, cy, w, h, col) { ctx.fillStyle = col; ctx.fillRect(x + cx * S, y + cy * S + bob, w * S, h * S); };

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.beginPath(); ctx.ellipse(p.x, p.y - 1, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();

    var legL = 0, legR = 0;
    if (p.moving) { legL = step === 1 ? -1 : step === 3 ? 1 : 0; legR = -legL; }

    if (p.dir === "down" || p.dir === "up") {
      // legs
      px(4, 17 + Math.min(0, legL), 2, 4 - Math.abs(legL), C.pants); px(4, 21 + Math.min(0, legL) - Math.abs(legL), 2, 1, C.shoes);
      px(8, 17 + Math.min(0, legR), 2, 4 - Math.abs(legR), C.pants); px(8, 21 + Math.min(0, legR) - Math.abs(legR), 2, 1, C.shoes);
      // body
      px(2, 10, 10, 8, C.sweater); px(2, 10, 1, 7, C.sweaterSh); px(11, 10, 1, 7, C.sweaterSh);
      // arms swing
      px(1, 11 + legL, 1, 5, C.sweaterSh); px(12, 11 + legR, 1, 5, C.sweaterSh);
      px(1, 16 + legL, 1, 1, C.skin); px(12, 16 + legR, 1, 1, C.skin);
      if (p.dir === "down") {
        px(5, 10, 4, 1, C.sweaterHi);           // collar
        px(9, 12, 1, 1, C.logo);                // tiny chest logo
        // head
        px(3, 2, 8, 8, C.skin); px(3, 8, 8, 1, C.skinSh);
        px(2, 1, 10, 3, C.hair); px(2, 3, 1, 4, C.hair); px(11, 3, 1, 4, C.hair);
        px(3, 1, 4, 1, C.hairHi);
        px(4, 5, 1, 2, C.eye); px(9, 5, 1, 2, C.eye);
        px(6, 8, 2, 1, C.skinSh);
      } else {
        px(3, 2, 8, 8, C.hair); px(2, 1, 10, 3, C.hair); px(3, 1, 5, 1, C.hairHi);
        px(3, 9, 8, 1, C.skinSh);
      }
    } else {
      var f = p.dir === "right" ? 1 : -1;
      var mx = function (cx, w) { return f === 1 ? cx : 14 - cx - w; };
      // legs (side view)
      px(mx(5, 2), 17, 2, 4, C.pants); px(mx(5 + legL, 3), 21, 3, 1, C.shoes);
      px(mx(7, 2), 17, 2, 4, C.pants); px(mx(7 + legR, 3), 21, 3, 1, C.shoes);
      // body
      px(mx(4, 7), 10, 7, 8, C.sweater); px(mx(4, 1), 10, 1, 7, C.sweaterSh);
      // arm
      px(mx(7 + legR, 2), 11, 2, 5, C.sweaterSh); px(mx(7 + legR, 2), 16, 2, 1, C.skin);
      // head
      px(mx(4, 7), 2, 7, 8, C.skin); px(mx(4, 7), 8, 7, 1, C.skinSh);
      px(mx(3, 8), 1, 8, 3, C.hair); px(mx(3, 3), 3, 3, 5, C.hair); px(mx(4, 4), 1, 4, 1, C.hairHi);
      px(mx(9, 1), 5, 1, 2, C.eye);
      px(mx(11, 1), 6, 1, 1, C.skinSh);
    }
  }

  return { create: create, update: update, draw: draw, hitbox: hitbox, overlaps: overlaps };
})();
