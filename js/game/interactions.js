/* ==========================================================================
   interactions.js : what happens when the player interacts with an object.
   Terminals, server racks, project stations, the logic-gate circuit puzzle
   and the three security-awareness challenges.
   ========================================================================== */
window.CQ = window.CQ || {};

CQ.Interactions = (function () {
  "use strict";
  var P = window.PROFILE;
  var UI = CQ.UI;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; });
  }
  function list(items) { return '<ul class="d-list">' + items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>"; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ================= HUB ================= */
  function sys(G) {
    UI.openDialog({
      tag: "SYS-01", title: "Mission briefing",
      body:
        "<p>Welcome, trainee analyst. A <strong>simulated breach</strong> has put the ADA Cyber Defense Facility into lockdown. Every sector's network node is glowing <strong style='color:#f87171'>red</strong>.</p>" +
        "<h3>// your mission</h3>" +
        list([
          "Education Lab (west): sync the academic records.",
          "Certificate Vault (east): reboot the four server racks.",
          "Project Lab (south-west): inspect the projects, then repair the power circuit.",
          "Security Arena (south-east): pass three security challenges while dodging bug bots."
        ]) +
        "<p>Each restored sector adds <strong>25% System Integrity</strong>. At 100% the <strong>Core</strong> (north) reboots and reveals the analyst's profile.</p>" +
        "<p style='margin:0'>Tip: glowing ◆ markers show things you haven't checked yet.</p>",
      buttons: [{ label: "Start mission", primary: true }],
      hint: "E / Esc to close",
      onInteract: UI.closeDialog,
      onClose: function () { G.progress.briefed = true; G.save(); }
    });
  }

  function netmap(G) {
    var names = { edu: "Education Lab", vault: "Certificate Vault", lab: "Project Lab", arena: "Security Arena" };
    var rows = Object.keys(names).map(function (k) {
      var ok = G.progress.nodes[k];
      return '<div class="d-row"><span>' + names[k] + '</span><b style="color:' + (ok ? "#22c55e" : "#f87171") + '">' + (ok ? "SECURE" : "BREACHED") + "</b></div>";
    }).join("");
    UI.openDialog({
      tag: "NETWORK MAP", title: "System integrity: " + G.securedCount() * 25 + "%",
      body: rows + "<p style='margin-top:12px'>" + (G.securedCount() === 4 ? "All sectors secure. The Core door is open." : "Restore every sector to unlock the Core.") + "</p>",
      hint: "E / Esc to close", onInteract: UI.closeDialog
    });
  }

  function corelock(G) {
    CQ.Audio.play("locked");
    UI.openDialog({
      tag: "LOCKED", tagKind: "warn", title: "Core access denied",
      body: "<p>The Core only reboots at <strong>100% System Integrity</strong>.</p><p>Current integrity: <strong>" + G.securedCount() * 25 + "%</strong>. Restore the remaining sectors and come back.</p>",
      hint: "E / Esc to close", onInteract: UI.closeDialog
    });
  }

  /* ================= EDUCATION LAB ================= */
  function edu(G, id) {
    var opts = { hint: "E / Esc to close", onInteract: UI.closeDialog, onClose: function () { G.markRead(id); } };
    if (id === "edu1") {
      opts.tag = "RECORDS"; opts.title = "Academic journey";
      opts.body = P.education.map(function (e) {
        return '<div class="d-card"><div class="meta">' + esc(e.when) + "</div><h4>" + esc(e.where) + "</h4><p>" + esc(e.what) + (e.note ? " · " + esc(e.note) : "") + "</p></div>";
      }).join("") + "<p style='margin:0'>From Secondary School No. 217 to studying Information Technology at ADA University.</p>";
    } else if (id === "edu2") {
      opts.tag = "EXAMS"; opts.title = "Exam results";
      opts.body = P.exams.map(function (x) {
        return '<div class="d-card"><div class="meta">' + esc(x.date) + "</div><h4>" + esc(x.name) + " · " + esc(x.score) + "</h4>" +
          x.parts.map(function (p) { return '<div class="d-row"><span>' + esc(p[0]) + "</span><b>" + esc(p[1]) + "</b></div>"; }).join("") + "</div>";
      }).join("");
    } else {
      opts.tag = "PERSONAL FILE"; opts.title = "Who is Ali Muradov?";
      opts.body = P.about.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
        "<h3>// interests</h3><p>" + P.interests.map(esc).join(" · ") + "</p>" +
        "<h3>// outside academics</h3><p style='margin:0'>" + P.hobbies.map(esc).join(" · ") + "</p>";
    }
    UI.openDialog(opts);
  }

  /* ================= CERTIFICATE VAULT ================= */
  function rack(G, ob) {
    var grp = P.certGroups[ob.id];
    var done = G.progress.racks[ob.id];
    var certs = grp.certs.map(function (c) {
      return '<div class="d-card"><h4>' + esc(c[0]) + '</h4><div class="meta" style="margin:0">' + esc(c[1]) + " · Feb 2026</div></div>";
    }).join("");
    var body = certs + '<div class="d-console" id="rack-console">' +
      (done ? '<span class="ok">✓ Rack online. All credentials verified.</span>' : "&gt; status: <span style='color:#f87171'>OFFLINE</span><br>&gt; " + grp.certs.length + " credential(s) waiting for verification") +
      '<div class="d-progress"><i id="rack-bar" style="width:' + (done ? 100 : 0) + '%"></i></div></div>';

    function reboot() {
      var con = document.getElementById("rack-console");
      var bar = document.getElementById("rack-bar");
      if (!con) return;
      UI.setDialogInteract(null);
      UI.setClosable(false);
      UI.renderButtons([]);
      var lines = ["&gt; rebooting rack <b>" + esc(grp.label) + "</b>…"];
      grp.certs.forEach(function (c) { lines.push("&gt; verifying: " + esc(c[0]) + ' … <span class="ok">OK</span>'); });
      lines.push('<span class="ok">✓ Rack online.</span>');
      var i = 0;
      var tick = setInterval(function () {
        if (!document.getElementById("rack-console")) { clearInterval(tick); return; }
        i++;
        con.innerHTML = lines.slice(0, i).join("<br>") + '<div class="d-progress"><i id="rack-bar" style="width:' + Math.round(i / lines.length * 100) + '%"></i></div>';
        CQ.Audio.play("blip");
        if (i >= lines.length) {
          clearInterval(tick);
          UI.setClosable(true);
          G.rebootRack(ob.id);
          UI.renderButtons([{ label: "Continue", primary: true }], "E to continue");
          UI.setDialogInteract(UI.closeDialog);
        }
      }, 380);
      bar.style.width = "0%";
    }

    UI.openDialog({
      tag: "SERVER RACK", tagKind: done ? "good" : "warn", title: grp.label + " certificates",
      body: body,
      buttons: done ? [{ label: "Close", primary: true }] : [{ label: "Reboot rack ▶", primary: true, onClick: reboot }],
      hint: done ? "E / Esc to close" : "E to reboot",
      onInteract: done ? UI.closeDialog : reboot
    });
  }

  function trophy(G, ob) {
    var a = P.achievements[ob.id];
    UI.openDialog({
      tag: "ACHIEVEMENT", tagKind: "good", title: a.title,
      body: '<div class="d-card"><div class="meta">' + esc(a.meta) + "</div><p>" + esc(a.text) + "</p></div>",
      hint: "E / Esc to close", onInteract: UI.closeDialog,
      onClose: function () { G.progress.seen[ob.id] = true; G.save(); }
    });
  }

  function langs(G) {
    UI.openDialog({
      tag: "LANGUAGES", title: "Language console",
      body: P.languages.map(function (l) { return '<div class="d-row"><span>' + esc(l[0]) + "</span><b>" + esc(l[1]) + "</b></div>"; }).join(""),
      hint: "E / Esc to close", onInteract: UI.closeDialog,
      onClose: function () { G.progress.seen.langs = true; G.save(); }
    });
  }

  /* ================= PROJECT LAB ================= */
  function project(G, ob) {
    var pr = P.projects[ob.id];
    G.visitStation(ob.id);
    UI.openDialog({
      tag: pr.code, title: pr.title,
      body:
        "<p>" + esc(pr.text) + "</p>" +
        '<div class="d-video"><iframe src="https://www.youtube-nocookie.com/embed/' + pr.video + '?rel=0" title="' + esc(pr.title) + '" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>' +
        "<h3>// Ali's contribution</h3>" + list(pr.role) +
        "<h3>// tools</h3><p style='margin:0'>" + pr.tools.map(esc).join(" · ") + "</p>",
      buttons: [
        { label: "Watch on YouTube ↗", href: "https://youtu.be/" + pr.video },
        { label: "Close", primary: true }
      ],
      hint: "Esc to close"
    });
  }

  function circuit(G) {
    var visited = ["p1", "p2", "p3"].filter(function (k) { return G.progress.stations[k]; }).length;
    if (G.progress.circuit) {
      UI.openDialog({
        tag: "POWER", tagKind: "good", title: "Power circuit online",
        body: "<p>The lab's power is restored. Nice work. Logic gates are the building blocks of every processor.</p>",
        hint: "E / Esc to close", onInteract: UI.closeDialog
      });
      return;
    }
    if (visited < 3) {
      CQ.Audio.play("locked");
      UI.openDialog({
        tag: "POWER", tagKind: "warn", title: "Circuit panel locked",
        body: "<p>The lab is running on emergency light. Before repairing the main circuit, inspect all three project stations to learn how the lab is wired.</p><p>Stations inspected: <strong>" + visited + " / 3</strong></p>",
        hint: "E / Esc to close", onInteract: UI.closeDialog
      });
      return;
    }

    var s = { A: 1, B: 0, C: 0, D: 1 };
    var solved = false;
    function calc() {
      var g1 = s.A & s.B, g2 = s.D ? 0 : 1, g3 = s.C | g2, out = g1 & g3;
      return { g1: g1, g2: g2, g3: g3, out: out };
    }
    function sw(k) { return '<button class="sw" type="button" data-sw="' + k + '" aria-pressed="' + (s[k] ? "true" : "false") + '"><i></i>' + k + " = <b>" + s[k] + "</b></button>"; }
    function render() {
      var v = calc();
      var html =
        "<p>Flip the input switches so the main breaker receives <strong>1</strong> and power returns to the lab. This is the same logic our team built with transistors in <strong>P/01</strong>.</p>" +
        '<div class="circuit">' +
          '<div class="circuit-col">' + sw("A") + sw("B") + sw("C") + sw("D") + "</div>" +
          '<div class="wire ' + (s.A || s.B || s.C || s.D ? "on" : "") + '"></div>' +
          '<div class="circuit-col">' +
            '<div class="gate ' + (v.g1 ? "on" : "") + '">AND<small>A · B = ' + v.g1 + "</small></div>" +
            '<div class="gate ' + (v.g2 ? "on" : "") + '">NOT<small>¬D = ' + v.g2 + "</small></div>" +
            '<div class="gate ' + (v.g3 ? "on" : "") + '">OR<small>C + ¬D = ' + v.g3 + "</small></div>" +
          "</div>" +
          '<div class="wire ' + (v.g1 && v.g3 ? "on" : "") + '"></div>' +
          '<div class="circuit-col" style="justify-items:center">' +
            '<div class="gate ' + (v.out ? "on" : "") + '">AND<small>main = ' + v.out + "</small></div>" +
            '<div class="bulb ' + (v.out ? "on" : "") + '" aria-label="Power ' + (v.out ? "on" : "off") + '">' + (v.out ? "⚡" : "") + "</div>" +
          "</div>" +
        "</div>" +
        '<p class="truth">main = (A AND B) AND (C OR NOT D)</p>' +
        (v.out ? '<div class="feedback good"><strong>Power restored!</strong> Both inputs of the final AND gate are 1.</div>' : "");
      UI.body().innerHTML = html;
      Array.prototype.forEach.call(UI.body().querySelectorAll("[data-sw]"), function (b) {
        b.addEventListener("click", function () {
          if (solved) return;
          var k = b.getAttribute("data-sw");
          s[k] = s[k] ? 0 : 1;
          CQ.Audio.play("toggle");
          render();
          var again = UI.body().querySelector('[data-sw="' + k + '"]');
          if (again) again.focus({ preventScroll: true });
        });
      });
      if (v.out && !solved) {
        solved = true;
        CQ.Audio.play("good");
        UI.renderButtons([{ label: "Restore power ⚡", primary: true, onClick: finish }], "E to continue");
        UI.setDialogInteract(finish);
      }
    }
    function finish() { UI.closeDialog(); }

    UI.openDialog({
      tag: "LOGIC PUZZLE", tagKind: "warn", title: "Repair the power circuit",
      body: "", buttons: [{ label: "Close" }], hint: "Click the switches",
      onClose: function () { if (solved) G.solveCircuit(); }
    });
    render();
    var first = UI.body().querySelector("[data-sw]");
    if (first) first.focus({ preventScroll: true });
  }

  /* ================= SECURITY ARENA ================= */
  var CHALLENGES = {
    phish: {
      title: "Phishing Inbox",
      intro: "Three emails just arrived in a student's inbox. <strong>Which one is the phishing attempt?</strong>",
      options: [
        { html: '<span class="from">From: ADA University &lt;noreply@ada.edu.az&gt;</span><span class="subj">Course registration opens on Monday</span>Registration will open in the student portal. Sign in from the university website as usual.', ok: false,
          why: "This one looks legitimate: an official ada.edu.az address, no urgency, and it tells you to go to the website yourself rather than clicking a link." },
        { html: '<span class="from">From: IT Help Desk &lt;helpdesk@ada-edu-security.com&gt;</span><span class="subj">URGENT: your account will be deleted in 2 hours</span>Unusual sign-in detected. Confirm your password here to keep your account: http://ada-edu-security.com/verify', ok: true },
        { html: '<span class="from">From: Team 60 teammate &lt;…@ada.edu.az&gt;</span><span class="subj">EV3 video: final cut uploaded</span>Hi! The final cut is in our shared folder. Can you check the intro before we upload it?', ok: false,
          why: "This is a normal message from a teammate: an expected topic, a university address, and no request for passwords or payments." }
      ],
      success: "Correct, that's phishing. Red flags:",
      flags: ["A lookalike domain (ada-edu-security.com is not ada.edu.az)", "Urgency and a threat (\"deleted in 2 hours\")", "It asks for your password. Real IT teams never do.", "An unencrypted http:// link to an unknown site"]
    },
    pass: {
      title: "Password Forge",
      intro: "You're creating a password for a new account. <strong>Which one is the strongest?</strong>",
      options: [
        { html: "<code>Ali2008</code>", ok: false, why: "Too short, and built from personal info (a name and a year) that attackers try first." },
        { html: "<code>P@ssw0rd!</code>", ok: false, why: "Swapping letters for symbols is a well-known trick. This exact password is in every cracking wordlist." },
        { html: "<code>qwerty123456</code>", ok: false, why: "A keyboard pattern plus a number sequence. One of the most common passwords in the world." },
        { html: "<code>orbit-Swim7-lantern-Quba!</code>", ok: true }
      ],
      success: "Correct! A long passphrase wins because:",
      flags: ["Length matters most: 25 characters is far harder to crack than 9", "Random unrelated words are easy to remember and hard to guess", "It mixes upper case, numbers and symbols without predictable swaps", "Tip: use a password manager and a unique password for every account"]
    },
    link: {
      title: "Suspicious Link",
      intro: "You want to visit ADA University's website. <strong>Which link really belongs to ADA?</strong>",
      options: [
        { html: "<code>https://ada.edu.az.login-portal.net/students</code>", ok: false, why: "The real domain here is login-portal.net. \"ada.edu.az\" is just a subdomain the attacker added to fool you." },
        { html: "<code>https://bit.ly/ada-login-free</code>", ok: false, why: "Shortened links hide where they really go. Never sign in through one." },
        { html: "<code>https://www.ada.edu.az/en</code>", ok: true },
        { html: "<code>https://ada-edu.az/login</code>", ok: false, why: "Close, but not the same: ada-edu.az is a different domain from ada.edu.az (a hyphen instead of a dot)." }
      ],
      success: "Correct! How to read a link safely:",
      flags: ["Find the domain: the part just before the first single \"/\" after https://", "Read it from right to left: …edu.az → ada.edu.az", "Watch for extra words, hyphens or swapped letters", "When in doubt, type the address yourself"]
    }
  };

  function challenge(G, id) {
    var ch = CHALLENGES[id];
    if (G.progress.challenges[id]) {
      UI.openDialog({
        tag: "CLEARED", tagKind: "good", title: ch.title,
        body: "<p>Challenge already cleared.</p><div class='feedback good'>" + esc(ch.success) + list(ch.flags) + "</div>",
        hint: "E / Esc to close", onInteract: UI.closeDialog
      });
      return;
    }
    var opts = id === "phish" ? ch.options : shuffle(ch.options);
    var solved = false;
    var body = "<p>" + ch.intro + "</p><div class='choices'>" +
      opts.map(function (o, i) { return '<button type="button" class="choice" data-i="' + i + '">' + o.html + "</button>"; }).join("") +
      "</div><div id='ch-feedback'></div>";

    UI.openDialog({
      tag: "CHALLENGE", tagKind: "warn", title: ch.title, body: body,
      buttons: [{ label: "Close" }], hint: "Choose an answer",
      onClose: function () { if (solved) G.solveChallenge(id); }
    });

    Array.prototype.forEach.call(UI.body().querySelectorAll(".choice"), function (btn) {
      btn.addEventListener("click", function () {
        if (solved) return;
        var o = opts[+btn.getAttribute("data-i")];
        var fb = document.getElementById("ch-feedback");
        if (o.ok) {
          solved = true;
          btn.classList.add("right");
          fb.innerHTML = '<div class="feedback good"><strong>' + esc(ch.success) + "</strong>" + list(ch.flags) + "</div>";
          CQ.Audio.play("good");
          UI.renderButtons([{ label: "Continue", primary: true }], "E to continue");
          UI.setDialogInteract(UI.closeDialog);
          fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
        } else {
          btn.classList.add("wrong");
          btn.disabled = true;
          G.stats.mistakes++;
          fb.innerHTML = '<div class="feedback bad"><strong>Not quite.</strong> ' + esc(o.why) + " Try another option.</div>";
          CQ.Audio.play("bad");
        }
      });
    });
  }

  /* ================= CORE ================= */
  function final(G) {
    UI.openDialog({
      tag: "CORE ONLINE", tagKind: "good", title: "Analyst profile: Ali Muradov",
      body:
        "<p><strong>" + esc(P.headline) + "</strong></p>" +
        "<p>First-year Information Technology student at ADA University, focused on <strong>cybersecurity</strong> and curious about AI and emerging technology.</p>" +
        "<h3>// what I'm working toward</h3>" + list(P.goals) +
        "<h3>// connect</h3><p style='margin:0'>Find me on LinkedIn and GitHub, or read the full story on the About page.</p>",
      buttons: [
        { label: "LinkedIn ↗", href: P.links.linkedin },
        { label: "GitHub ↗", href: P.links.github },
        { label: "Complete mission ✓", primary: true, onClick: function () { UI.closeDialog(); G.complete(); } }
      ],
      hint: "E to complete",
      onInteract: function () { UI.closeDialog(); G.complete(); }
    });
  }

  /* ================= dispatcher ================= */
  function open(ob, G) {
    switch (ob.interact) {
      case "sys": return sys(G);
      case "netmap": return netmap(G);
      case "corelock": return corelock(G);
      case "edu1": case "edu2": case "edu3": return edu(G, ob.interact);
      case "rack": return rack(G, ob);
      case "trophy": return trophy(G, ob);
      case "langs": return langs(G);
      case "project": return project(G, ob);
      case "circuit": return circuit(G);
      case "phish": case "pass": case "link": return challenge(G, ob.interact);
      case "final": return final(G);
    }
  }

  return { open: open, briefing: sys };
})();
