/* ==========================================================================
   ui.js : HUD (mission panel, minimap, integrity, toolkit), toasts,
   room titles, overlay screens and the dialog window.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.UI = (function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = {};
  var toastTimer = null, titleTimer = null;
  var dialog = { open: false, onClose: null, onInteract: null, lastFocus: null, closable: true };

  var TOOLS = [
    { key: "edu", icon: "🪪", name: "Student ID badge" },
    { key: "vault", icon: "📡", name: "Credential scanner" },
    { key: "lab", icon: "🔌", name: "Circuit probe" },
    { key: "arena", icon: "🛡", name: "Firewall token" }
  ];
  var SECTORS = [
    { key: "edu", name: "Education Lab" },
    { key: "vault", name: "Certificate Vault" },
    { key: "lab", name: "Project Lab" },
    { key: "arena", name: "Security Arena" }
  ];

  function init() {
    ["hud", "mission-text", "mission-list", "minimap", "integrity-fill", "integrity-val", "toolkit", "toast",
      "room-title", "room-title-name", "room-title-sub", "fade", "btn-mute", "btn-pause-mute",
      "dialog-backdrop", "dialog", "dialog-title", "dialog-tag", "dialog-body", "dialog-foot", "dialog-close",
      "screen-title", "screen-help", "screen-pause", "screen-complete", "stats"].forEach(function (id) { el[id] = $(id); });

    el["toolkit"].innerHTML = TOOLS.map(function (t) {
      return '<span class="tool" data-tool="' + t.key + '" title="' + t.name + ' (locked)">' + t.icon + "</span>";
    }).join("");

    el["dialog-close"].addEventListener("click", function () { closeDialog(); });
    el["dialog-backdrop"].addEventListener("mousedown", function (e) {
      if (e.target === el["dialog-backdrop"] && dialog.closable) closeDialog();
    });
    el["dialog"].addEventListener("keydown", trapFocus);
    updateMute();
  }

  /* ---------- HUD ---------- */
  function update(G) {
    var p = G.progress;
    var n = G.securedCount();
    el["integrity-fill"].style.width = n * 25 + "%";
    el["integrity-val"].textContent = n * 25 + "%";

    el["mission-text"].textContent = G.objective();
    el["mission-list"].innerHTML = SECTORS.map(function (s) {
      var cls = p.nodes[s.key] ? "ok" : (G.room.node === s.key ? "here" : "");
      return '<li class="' + cls + '">' + s.name + (p.nodes[s.key] ? " · secure" : "") + "</li>";
    }).join("");

    Array.prototype.forEach.call(el["minimap"].children, function (cell) {
      var id = cell.getAttribute("data-room");
      cell.className = "";
      if (p.visited[id]) cell.classList.add("visited");
      if (id !== "hub" && id !== "core") cell.classList.add(p.nodes[id] ? "secure" : "breach");
      if (id === "core" && n === 4) cell.classList.add("secure");
      if (G.room.id === id) cell.classList.add("current");
    });

    Array.prototype.forEach.call(el["toolkit"].children, function (tool) {
      var k = tool.getAttribute("data-tool");
      var info = TOOLS.filter(function (t) { return t.key === k; })[0];
      tool.classList.toggle("on", !!p.nodes[k]);
      tool.title = info.name + (p.nodes[k] ? "" : " (locked)");
    });
  }

  function toast(msg, kind, ms) {
    var t = el["toast"];
    t.textContent = msg;
    t.className = "toast show" + (kind ? " " + kind : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.className = "toast"; }, ms || 2600);
  }

  function roomTitle(room) {
    el["room-title-name"].textContent = room.name;
    el["room-title-sub"].textContent = room.sub;
    el["room-title"].classList.add("show");
    clearTimeout(titleTimer);
    titleTimer = setTimeout(function () { el["room-title"].classList.remove("show"); }, 1500);
  }

  function fade(on) { el["fade"].classList.toggle("on", on); }

  /* ---------- Screens ---------- */
  function showScreen(name) {
    ["title", "help", "pause", "complete"].forEach(function (s) {
      el["screen-" + s].hidden = s !== name;
    });
    el["hud"].hidden = name === "title";
    var scr = name && el["screen-" + name];
    if (scr) {
      var f = scr.querySelector("button, a");
      if (f) setTimeout(function () { f.focus({ preventScroll: true }); }, 30);
    }
  }

  function updateMute() {
    var m = CQ.Audio.isMuted();
    if (el["btn-mute"]) { el["btn-mute"].textContent = m ? "🔇" : "🔊"; el["btn-mute"].setAttribute("aria-label", m ? "Unmute sound" : "Mute sound"); }
    if (el["btn-pause-mute"]) el["btn-pause-mute"].textContent = "Sound: " + (m ? "off" : "on");
  }

  function setStats(html) { el["stats"].innerHTML = html; }

  /* ---------- Dialog ---------- */
  /**
   * openDialog({ tag, tagKind, title, body (html), buttons: [{label, primary, onClick, id}],
   *              onClose, onInteract, closable, hint })
   */
  function openDialog(opts) {
    dialog.open = true;
    dialog.onClose = opts.onClose || null;
    dialog.onInteract = opts.onInteract || null;
    dialog.closable = opts.closable !== false;
    dialog.lastFocus = document.activeElement;

    el["dialog-tag"].textContent = opts.tag || "TERMINAL";
    el["dialog-tag"].className = "dialog__tag" + (opts.tagKind ? " " + opts.tagKind : "");
    el["dialog-title"].textContent = opts.title || "";
    el["dialog-body"].innerHTML = opts.body || "";
    el["dialog-body"].scrollTop = 0;
    renderButtons(opts.buttons || [{ label: "Continue", primary: true }], opts.hint);
    el["dialog-close"].hidden = !dialog.closable;
    el["dialog-backdrop"].hidden = false;

    var first = el["dialog-body"].querySelector("button") || el["dialog-foot"].querySelector(".btn--primary") || el["dialog-close"];
    setTimeout(function () { if (first) first.focus({ preventScroll: true }); }, 20);
    CQ.Audio.play("open");
  }

  function renderButtons(buttons, hint) {
    var foot = el["dialog-foot"];
    foot.innerHTML = "";
    if (hint) {
      var h = document.createElement("span");
      h.className = "dialog__hint"; h.textContent = hint;
      foot.appendChild(h);
    }
    buttons.forEach(function (b) {
      var node;
      if (b.href) {
        node = document.createElement("a");
        node.href = b.href; node.target = "_blank"; node.rel = "noopener";
      } else {
        node = document.createElement("button");
        node.type = "button";
      }
      node.className = "btn " + (b.primary ? "btn--primary" : "btn--ghost");
      node.textContent = b.label;
      if (b.id) node.id = b.id;
      node.addEventListener("click", function () {
        if (b.onClick) b.onClick(); else if (!b.href) closeDialog();
      });
      foot.appendChild(node);
    });
  }

  function closeDialog() {
    if (!dialog.open) return;
    dialog.open = false;
    el["dialog-backdrop"].hidden = true;
    el["dialog-body"].innerHTML = ""; // stops any embedded video
    var cb = dialog.onClose;
    dialog.onClose = null; dialog.onInteract = null;
    CQ.Audio.play("close");
    var stage = document.getElementById("stage");
    if (stage) stage.focus({ preventScroll: true });
    if (cb) cb();
  }

  function trapFocus(e) {
    if (e.key !== "Tab") return;
    var f = el["dialog"].querySelectorAll("button:not([hidden]), a[href], iframe");
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* Game forwards E / Esc presses here while a dialog is open */
  function dialogAction(action) {
    if (!dialog.open) return;
    if (action === "pause" && dialog.closable) closeDialog();
    else if (action === "interact" && dialog.onInteract) dialog.onInteract();
  }

  return {
    init: init, update: update, toast: toast, roomTitle: roomTitle, fade: fade,
    showScreen: showScreen, updateMute: updateMute, setStats: setStats,
    openDialog: openDialog, closeDialog: closeDialog, renderButtons: renderButtons,
    dialogOpen: function () { return dialog.open; }, dialogAction: dialogAction,
    setDialogInteract: function (fn) { dialog.onInteract = fn; },
    setClosable: function (v) { dialog.closable = v; el["dialog-close"].hidden = !v; },
    body: function () { return el["dialog-body"]; }
  };
})();
