/* ==========================================================================
   audio.js : tiny synthesized sound effects (Web Audio API, no audio files)
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Audio = (function () {
  "use strict";
  var ctx = null;
  var master = null;
  var muted = localStorage.getItem("cyberquest.muted") === "1";

  function ensure() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    return ctx;
  }

  function tone(freq, dur, opts) {
    if (muted || !ensure()) return;
    opts = opts || {};
    var t0 = ctx.currentTime + (opts.delay || 0);
    var osc = ctx.createOscillator();
    var g = ctx.createGain();
    osc.type = opts.type || "square";
    osc.frequency.setValueAtTime(freq, t0);
    if (opts.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq + opts.slide), t0 + dur);
    var vol = opts.vol == null ? 0.12 : opts.vol;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  }

  function noise(dur, vol, delay) {
    if (muted || !ensure()) return;
    var t0 = ctx.currentTime + (delay || 0);
    var len = Math.floor(ctx.sampleRate * dur);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource();
    var filt = ctx.createBiquadFilter();
    filt.type = "bandpass"; filt.frequency.value = 900;
    var g = ctx.createGain();
    g.gain.value = vol || 0.08;
    src.buffer = buf;
    src.connect(filt); filt.connect(g); g.connect(master);
    src.start(t0);
  }

  var sfx = {
    blip: function () { tone(880, 0.06, { vol: 0.06 }); },
    open: function () { tone(520, 0.07, { vol: 0.08 }); tone(780, 0.09, { vol: 0.08, delay: 0.06 }); },
    close: function () { tone(600, 0.06, { vol: 0.06, slide: -200 }); },
    good: function () { [660, 880, 1100].forEach(function (f, i) { tone(f, 0.12, { vol: 0.08, delay: i * 0.08, type: "triangle" }); }); },
    bad: function () { tone(180, 0.22, { vol: 0.1, type: "sawtooth", slide: -60 }); },
    hit: function () { noise(0.25, 0.12); tone(140, 0.25, { vol: 0.1, type: "sawtooth", slide: -80 }); },
    door: function () { noise(0.18, 0.05); tone(300, 0.15, { vol: 0.05, type: "sine", slide: 300 }); },
    secure: function () {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.18, { vol: 0.09, delay: i * 0.1, type: "triangle" }); });
      tone(1318, 0.4, { vol: 0.07, delay: 0.42, type: "sine" });
    },
    locked: function () { tone(220, 0.1, { vol: 0.08 }); tone(196, 0.14, { vol: 0.08, delay: 0.1 }); },
    toggle: function () { tone(1200, 0.03, { vol: 0.05 }); },
    complete: function () {
      [392, 523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, 0.25, { vol: 0.08, delay: i * 0.12, type: "triangle" }); });
    }
  };

  return {
    unlock: ensure,
    play: function (name) { if (sfx[name]) sfx[name](); },
    isMuted: function () { return muted; },
    setMuted: function (m) {
      muted = !!m;
      localStorage.setItem("cyberquest.muted", muted ? "1" : "0");
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    toggle: function () { this.setMuted(!muted); return muted; }
  };
})();
