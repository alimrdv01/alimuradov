/* ==========================================================================
   input.js : keyboard + touch joystick
   Movement is read every frame; actions (interact/pause/mute) are queued
   as one-shot presses so a single key press never triggers twice.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Input = (function () {
  "use strict";
  var keys = {};
  var queue = [];
  var joy = { x: 0, y: 0, active: false };
  var enabled = true;

  var MOVE = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down",
    ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right"
  };
  var ACTION = { KeyE: "interact", Space: "interact", Enter: "interact", Escape: "pause", KeyP: "pause", KeyM: "mute" };

  function typingTarget(e) {
    var t = e.target;
    return t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
  }

  window.addEventListener("keydown", function (e) {
    if (typingTarget(e)) return;
    var dialogOpen = CQ.UI && CQ.UI.dialogOpen && CQ.UI.dialogOpen();
    var overlayOpen = CQ.Game && CQ.Game.state !== "play";
    if (MOVE[e.code]) {
      keys[MOVE[e.code]] = true;
      if (!dialogOpen) e.preventDefault();
    }
    if (ACTION[e.code]) {
      // Let Space/Enter activate focused buttons inside dialogs and menus
      var onButton = document.activeElement && /^(BUTTON|A)$/.test(document.activeElement.tagName);
      if ((e.code === "Space" || e.code === "Enter") && (dialogOpen || overlayOpen) && onButton) return;
      if (e.code === "Space" && !dialogOpen) e.preventDefault();
      if (!e.repeat) queue.push(ACTION[e.code]);
    }
  });
  window.addEventListener("keyup", function (e) {
    if (MOVE[e.code]) keys[MOVE[e.code]] = false;
  });
  window.addEventListener("blur", function () { keys = {}; joy.x = joy.y = 0; });

  /* ---------- Touch joystick ---------- */
  function setupTouch() {
    var pad = document.getElementById("joystick");
    var knob = document.getElementById("joystick-knob");
    var aBtn = document.getElementById("touch-a");
    var pBtn = document.getElementById("touch-pause");
    if (!pad) return;
    var pid = null;

    function move(e) {
      var r = pad.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var max = r.width / 2 - 14;
      var d = Math.hypot(dx, dy);
      if (d > max) { dx = dx / d * max; dy = dy / d * max; }
      knob.style.transform = "translate(" + dx + "px," + dy + "px)";
      var nx = dx / max, ny = dy / max;
      var mag = Math.hypot(nx, ny);
      if (mag < 0.18) { joy.x = joy.y = 0; } else { joy.x = nx; joy.y = ny; }
    }
    function end() {
      pid = null; joy.active = false; joy.x = joy.y = 0;
      knob.style.transform = "";
    }
    pad.addEventListener("pointerdown", function (e) {
      pid = e.pointerId; joy.active = true;
      pad.setPointerCapture(pid);
      CQ.Audio.unlock();
      move(e); e.preventDefault();
    });
    pad.addEventListener("pointermove", function (e) { if (e.pointerId === pid) move(e); });
    pad.addEventListener("pointerup", end);
    pad.addEventListener("pointercancel", end);

    aBtn.addEventListener("pointerdown", function (e) { e.preventDefault(); CQ.Audio.unlock(); queue.push("interact"); });
    pBtn.addEventListener("click", function () { queue.push("pause"); });
  }

  return {
    setup: setupTouch,
    axis: function () {
      if (!enabled) return { x: 0, y: 0 };
      var x = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      var y = (keys.down ? 1 : 0) - (keys.up ? 1 : 0);
      if (joy.x || joy.y) { x = joy.x; y = joy.y; }
      return { x: x, y: y };
    },
    /** Returns and clears queued one-shot actions. */
    drain: function () { var q = queue; queue = []; return q; },
    clear: function () { queue = []; keys = {}; joy.x = joy.y = 0; },
    setEnabled: function (v) { enabled = v; },
    push: function (a) { queue.push(a); }
  };
})();
