/* ==========================================================================
   game.js : Cyber Quest main controller
   States: title → play ⇄ (dialog | paused) → complete
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Game = (function () {
  "use strict";
  var World = CQ.World, UI = CQ.UI, Input = CQ.Input, Audio = CQ.Audio;
  var SAVE_KEY = "cyberquest.save.v1";

  var G = {
    state: "title",
    room: null,
    player: null,
    bots: [],
    nearest: null,
    touch: false,
    progress: null,
    stats: { mistakes: 0, hits: 0 },
    transitioning: false
  };

  function freshProgress() {
    return {
      room: "hub", x: 15 * World.T, y: 13 * World.T, dir: "up",
      visited: { hub: true },
      briefed: false,
      read: {}, racks: {}, stations: {}, circuit: false, challenges: {},
      seen: {},
      nodes: { edu: false, vault: false, lab: false, arena: false },
      elapsed: 0, completed: false, mistakes: 0, hits: 0
    };
  }

  /* ---------- progress helpers (used by renderer / UI / interactions) ---------- */
  G.securedCount = function () {
    var n = G.progress.nodes;
    return (n.edu ? 1 : 0) + (n.vault ? 1 : 0) + (n.lab ? 1 : 0) + (n.arena ? 1 : 0);
  };
  G.coreOpen = function () { return G.securedCount() === 4; };
  G.botsActive = function () { return !G.progress.nodes.arena; };

  G.isDone = function (o) {
    var p = G.progress;
    switch (o.interact) {
      case "sys": return p.briefed;
      case "netmap": return true;
      case "corelock": return false;
      case "edu1": case "edu2": case "edu3": return !!p.read[o.interact];
      case "rack": return !!p.racks[o.id];
      case "trophy": return !!p.seen[o.id];
      case "langs": return !!p.seen.langs;
      case "project": return !!p.stations[o.id];
      case "circuit": return p.circuit;
      case "phish": case "pass": case "link": return !!p.challenges[o.interact];
      case "final": return false;
    }
    return false;
  };
  G.isAvailable = function (o) {
    if (o.interact === "corelock") return !G.coreOpen();
    return true;
  };
  function isSolid(o) {
    if (o.type === "forcefield") return !G.coreOpen();
    return o.solid;
  }

  G.markRead = function (id) { G.progress.read[id] = true; checkSectors(); };
  G.rebootRack = function (id) { G.progress.racks[id] = true; checkSectors(); };
  G.visitStation = function (id) {
    if (!G.progress.stations[id]) {
      G.progress.stations[id] = true;
      var n = Object.keys(G.progress.stations).length;
      if (n === 3) setTimeout(function () { UI.toast("All stations inspected. The power circuit panel is now unlocked.", "good", 3400); }, 300);
    }
    G.save();
  };
  G.solveCircuit = function () { G.progress.circuit = true; checkSectors(); };
  G.solveChallenge = function (id) { G.progress.challenges[id] = true; checkSectors(); };

  var SECTOR_RULES = {
    edu: function (p) { return p.read.edu1 && p.read.edu2 && p.read.edu3; },
    vault: function (p) { return p.racks.security && p.racks.web && p.racks.ai && p.racks.data; },
    lab: function (p) { return p.circuit; },
    arena: function (p) { return p.challenges.phish && p.challenges.pass && p.challenges.link; }
  };
  var SECTOR_NAMES = { edu: "Education Lab", vault: "Certificate Vault", lab: "Project Lab", arena: "Security Arena" };
  var TOOL_NAMES = { edu: "Student ID badge", vault: "Credential scanner", lab: "Circuit probe", arena: "Firewall token" };

  function checkSectors() {
    var p = G.progress;
    Object.keys(SECTOR_RULES).forEach(function (k) {
      if (!p.nodes[k] && SECTOR_RULES[k](p)) {
        p.nodes[k] = true;
        Audio.play("secure");
        var n = G.securedCount();
        UI.toast("✓ " + SECTOR_NAMES[k] + " secured · Integrity " + n * 25 + "% · +" + TOOL_NAMES[k], "good", 3600);
        if (k === "arena") CQ.Renderer.clearCache();
        if (n === 4) setTimeout(function () { UI.toast("Integrity 100%! The Core door is open. Head north from the Hub.", "good", 4200); }, 3800);
      }
    });
    G.save();
    UI.update(G);
  }

  /* ---------- objective text ---------- */
  G.objective = function () {
    var p = G.progress, r = G.room.id;
    if (!p.briefed) return "Read the mission briefing at the SYS-01 terminal.";
    if (G.coreOpen()) return r === "core" ? "Access the Analyst Profile terminal." : "Integrity 100%. Enter the Core through the north door of the Hub.";
    if (r === "edu" && !p.nodes.edu) {
      var n = ["edu1", "edu2", "edu3"].filter(function (k) { return p.read[k]; }).length;
      return "Sync the academic records: read the terminals (" + n + "/3).";
    }
    if (r === "vault" && !p.nodes.vault) {
      var rk = Object.keys(p.racks).length;
      return "Reboot the server racks (" + rk + "/4).";
    }
    if (r === "lab" && !p.nodes.lab) {
      var st = Object.keys(p.stations).length;
      return st < 3 ? "Inspect the project stations (" + st + "/3)." : "Repair the power circuit panel.";
    }
    if (r === "arena" && !p.nodes.arena) {
      var c = Object.keys(p.challenges).length;
      return "Clear the security challenges (" + c + "/3). Avoid the bug bots!";
    }
    var order = ["edu", "vault", "lab", "arena"].filter(function (k) { return !p.nodes[k]; });
    var dirs = { edu: "west door", vault: "east door", lab: "south-west door", arena: "south-east door" };
    return "Restore all sectors (" + G.securedCount() + "/4). Next: " + SECTOR_NAMES[order[0]] + " (" + dirs[order[0]] + " of the Hub).";
  };

  /* ---------- save / load ---------- */
  G.save = function () {
    if (!G.progress || !G.player) return;
    G.progress.room = G.room.id;
    G.progress.x = G.player.x; G.progress.y = G.player.y; G.progress.dir = G.player.dir;
    G.progress.mistakes = G.stats.mistakes; G.progress.hits = G.stats.hits;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.progress)); } catch (e) { /* storage may be unavailable */ }
    UI.update(G); // keep the mission panel in sync with every saved change
  };
  function loadSave() {
    try {
      var s = JSON.parse(localStorage.getItem(SAVE_KEY));
      if (s && s.nodes && !s.completed && World.rooms[s.room]) return s;
    } catch (e) { /* ignore corrupt save */ }
    return null;
  }

  /* ---------- rooms ---------- */
  function enterRoom(id, x, y, dir) {
    G.room = World.rooms[id];
    G.player = CQ.Player.create(x, y, dir);
    G.bots = CQ.Entities.makeBots(G.room);
    G.progress.visited[id] = true;
    UI.roomTitle(G.room);
    UI.update(G);
  }

  function goThrough(door) {
    if (G.transitioning) return;
    G.transitioning = true;
    Audio.play("door");
    UI.fade(true);
    setTimeout(function () {
      var target = World.rooms[door.to];
      var a = World.arrival(target, door.toDoor);
      enterRoom(door.to, a.x, a.y, a.dir);
      G.save();
      UI.fade(false);
      G.transitioning = false;
    }, 230);
  }

  /* ---------- flow ---------- */
  function start(progress) {
    G.progress = progress;
    G.stats = { mistakes: progress.mistakes || 0, hits: progress.hits || 0 };
    CQ.Renderer.clearCache();
    enterRoom(progress.room, progress.x, progress.y, progress.dir);
    G.state = "play";
    UI.showScreen(null);
    Input.clear();
    Audio.unlock();
    if (!progress.briefed) setTimeout(function () { if (G.state === "play" && !UI.dialogOpen()) CQ.Interactions.briefing(G); }, 700);
  }

  function newGame() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    start(freshProgress());
  }

  function pause() {
    if (G.state !== "play") return;
    G.state = "paused";
    UI.showScreen("pause");
    G.save();
  }
  function resume() {
    if (G.state !== "paused" && G.state !== "help") return;
    G.state = "play";
    UI.showScreen(null);
    Input.clear();
    document.getElementById("stage").focus({ preventScroll: true });
  }

  G.complete = function () {
    if (G.state === "complete") return;
    G.progress.completed = true;
    G.save();
    G.state = "complete";
    Audio.play("complete");
    var secs = Math.round(G.progress.elapsed);
    var mm = Math.floor(secs / 60), ss = secs % 60;
    UI.setStats(
      "<div>Time <b>" + mm + ":" + (ss < 10 ? "0" : "") + ss + "</b></div>" +
      "<div>Sectors <b>4/4</b></div>" +
      "<div>Challenges <b>4/4</b></div>" +
      "<div>Wrong answers <b>" + G.stats.mistakes + "</b></div>" +
      "<div>Bug bot hits <b>" + G.stats.hits + "</b></div>"
    );
    UI.showScreen("complete");
  };

  /* ---------- main loop ---------- */
  var last = 0, saveTimer = 0, t = 0;
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    update(dt);
    if (G.room) CQ.Renderer.draw(G, t);
    else drawAttract(t);
    requestAnimationFrame(frame);
  }

  function update(dt) {
    t += dt;
    var actions = Input.drain();
    actions.forEach(function (a) {
      if (a === "mute") { Audio.toggle(); UI.updateMute(); return; }
      if (UI.dialogOpen()) { UI.dialogAction(a); return; }
      if (a === "pause") {
        if (G.state === "play") pause();
        else if (G.state === "paused" || G.state === "help") resume();
        return;
      }
      if (a === "interact" && G.state === "play" && G.nearest && !G.transitioning) {
        Audio.unlock();
        CQ.Interactions.open(G.nearest, G);
      }
    });

    if (G.state === "play" && G.room) {
      var active = !UI.dialogOpen() && !G.transitioning;
      if (active) {
        G.progress.elapsed += dt;
        CQ.Player.update(G.player, dt, Input.axis(), G.room, isSolid);
        var door = World.doorAt(G.room, G.player.x, G.player.y);
        if (door) goThrough(door);
        CQ.Entities.updateBots(G.bots, dt, G.botsActive());
        if (G.botsActive() && G.player.flash <= 0 && CQ.Entities.botHits(G.bots, G.player)) {
          G.stats.hits++;
          Audio.play("hit");
          UI.toast("A bug bot caught you! Back to the entrance.", "warn", 2200);
          var a = World.arrival(G.room, G.room.doors[0].id);
          G.player.x = a.x; G.player.y = a.y; G.player.dir = a.dir;
          G.player.flash = 1.2;
        }
        G.nearest = CQ.Entities.nearest(G.room, G.player, G.isAvailable);
        saveTimer += dt;
        if (saveTimer > 5) { saveTimer = 0; G.save(); }
      } else {
        CQ.Entities.updateBots(G.bots, dt, false);
      }
    }
  }

  /* Title-screen background: the hub with the player idling */
  function drawAttract(time) {
    if (!G.progress) {
      G.progress = freshProgress();
      G.room = World.rooms.hub;
      G.player = CQ.Player.create(15 * World.T, 13 * World.T, "up");
      G.bots = [];
      G._attract = true;
    }
    CQ.Renderer.draw(G, time);
  }

  /* ---------- boot ---------- */
  function boot() {
    var canvas = document.getElementById("game");
    if (!canvas || !canvas.getContext) return;
    var stage = document.getElementById("stage");
    stage.setAttribute("tabindex", "-1");

    CQ.Renderer.init(canvas);
    UI.init();
    Input.setup();

    // touch devices get the on-screen controls
    var touchUI = document.getElementById("touch");
    function enableTouch() {
      if (G.touch) return;
      G.touch = true;
      touchUI.hidden = false;
    }
    if (window.matchMedia("(pointer: coarse)").matches) enableTouch();
    window.addEventListener("touchstart", enableTouch, { passive: true, once: true });

    var saved = loadSave();
    var btnContinue = document.getElementById("btn-continue");
    if (saved) btnContinue.hidden = false;

    btnContinue.addEventListener("click", function () { var s = loadSave(); if (s) start(s); else newGame(); });
    document.getElementById("btn-new").addEventListener("click", newGame);
    document.getElementById("btn-help").addEventListener("click", function () { G.state = "help-title"; UI.showScreen("help"); });
    document.getElementById("btn-help-close").addEventListener("click", function () {
      if (G.state === "help-title") { G.state = "title"; UI.showScreen("title"); }
      else { G.state = "paused"; UI.showScreen("pause"); }
    });
    document.getElementById("btn-resume").addEventListener("click", resume);
    document.getElementById("btn-pause-help").addEventListener("click", function () { G.state = "help"; UI.showScreen("help"); });
    document.getElementById("btn-restart").addEventListener("click", function () {
      if (window.confirm("Restart the mission? Your current progress will be lost.")) newGame();
    });
    document.getElementById("btn-again").addEventListener("click", newGame);
    document.getElementById("btn-pause").addEventListener("click", function () { Input.push("pause"); });

    function toggleMute() { Audio.toggle(); UI.updateMute(); }
    document.getElementById("btn-mute").addEventListener("click", toggleMute);
    document.getElementById("btn-pause-mute").addEventListener("click", toggleMute);

    var btnFull = document.getElementById("btn-full");
    if (stage.requestFullscreen || stage.webkitRequestFullscreen) {
      btnFull.addEventListener("click", function () {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
          (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        } else {
          (stage.requestFullscreen || stage.webkitRequestFullscreen).call(stage);
        }
      });
    } else {
      btnFull.hidden = true;
    }

    // pause automatically when the tab is hidden
    document.addEventListener("visibilitychange", function () { if (document.hidden && G.state === "play") pause(); });
    window.addEventListener("beforeunload", function () { if (G.state === "play") G.save(); });

    UI.showScreen("title");
    requestAnimationFrame(function (now) { last = now; frame(now); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  // small hook used by the automated smoke test (tests/smoke.html)
  G._debug = {
    start: start, newGame: newGame, freshProgress: freshProgress, enterRoom: enterRoom, checkSectors: checkSectors, isSolid: isSolid,
    tick: function (dt) { update(dt); CQ.Renderer.draw(G, t); }
  };
  return G;
})();
