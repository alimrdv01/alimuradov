# Ali Muradov Portfolio: Phase 1 Research & Phase 2 Plan

Status: **waiting for Ali's approval.** No website code has been written yet.
Companion files: `ALI_MURADOV_PORTFOLIO_BRIEF.md` (the brief) and `LINKEDIN_VERIFIED_DATA.md` (all verified personal data).

---

# PHASE 1: RESEARCH FINDINGS

## 1.1 Reference site 1: kamal-rhmv07.github.io/ada.html ("A Day at ADA")

These notes come from the page's text only. Its CSS and JavaScript could not be read, so its exact visuals and code are unknown.

| Aspect | What it does |
|---|---|
| Structure | Home, About, Projects, PLAY, plus an extra "BUILD MY PC" page |
| Game type | A canvas campus quest. You walk around ADA and visit rooms (Lobby, Room 101, B011 MakerSpace, Computer Lab, Canteen) |
| Start | Title screen with "Press Enter", a skins menu (New York / Boston / Campus) and a Controls page |
| Controls | WASD/arrows, Shift to run, E/Space to interact, G for a guide path, an on-screen D-pad on phones |
| Objectives | "Scan your student card" (a drag-the-card mini-game), then a "Rooms visited" checklist |
| Content reveal | Modal cards for each room, and project markers inside the rooms |
| Good ideas | A real place as the setting, skip buttons, mobile controls, a mini-game at the start |
| Weak points | Information is locked behind the game unless you find "Skip", and a checklist is the only sign of progress |

## 1.2 Reference site 2: ncflihsynn.github.io ("Resume game")

| Aspect | What it does |
|---|---|
| Structure | Home, About (numbered sections), Projects (a "build log" of what worked and what failed), Resume game |
| Game type | A **side-scroller**: walk right, jump, crouch |
| Objective | "Collect 4 stamps. Open the big door." Gates show 0/4 |
| Extras | Perks (Shield, Logic Boots), a lab notebook that fills up as you play, a pause menu with volume, easy mode, checkpoints, hints, a machine-learning mini-puzzle with Hint and Show-answer buttons |
| Ending | A "Route complete" screen with a summary of the run, Print/Save PDF and Play again |
| Good ideas | A clear one-line objective, a notebook that collects what you learn, a proper end screen, a plain-resume escape hatch |
| Weak points | A sparse homepage, duplicated content, a long list of controls, weak mobile guidance |

## 1.3 Lessons I'll take, without copying either site

- **Take:** one clear objective at all times, a visible progress tracker, a real ending screen, a skip/plain option, mobile controls and a pause menu.
- **Avoid:** locking information inside the game (the About page stands on its own), long control lists, and a sparse homepage.
- **Do differently:** the references were studied only to understand the level of interactivity expected. **Nothing is copied.** Cyber Quest has its own setting (a cyber-defense facility), its own goal (restoring a breached network, shown live on a network map) and its own challenges tied to Ali's projects and to security awareness. See "Originality" in 2.6.

## 1.4 Personal data (verified)

See `LINKEDIN_VERIFIED_DATA.md`. In short:
- **Education:** ADA University, IT (Sep 2026 – May 2030), and Secondary School No. 217 (2015 – 2026, no description used).
- **Exams:**
  - SAT 1500 (800 Math / 700 Reading and Writing)
  - IELTS 6.5
  - SEC 247.1/300 (English 94.6, Azerbaijani 81.7, Mathematics 70.8)
- **Achievements:**
  - 3rd place at the "Poliqon" youth military-patriotic camp (Quba, 4–7 Aug 2026)
  - First hackathon at NeuroBridge.SI (Oct 9, 2026)
- **11 certificates:** IBM, NYU, Coursera, Google Cloud, DeepLearning.AI, Duke.
- **Languages:** Azerbaijani (native), Turkish (native), English (professional working).
- **About Me:** Ali's own text, plus his interests in sport, science and psychology.
- **No** volunteering or work experience. Those sections are left out.

## 1.5 Project videos (checked through YouTube oEmbed)

All three are public on the **TEAM 60** channel (@TEAM60-x1r) and can be embedded.

| # | Exact YouTube title | ID | Ali's role |
|---|---|---|---|
| 1 | How logic gates work: NOT-,AND-,OR-,NOR-Gates | k2aE-RLATvs | Video editing |
| 2 | Hour of AI \| Project 2 \| Group 60 \| SITE 1101 | GWg-iJCcmgs | Speech about ADA University, taught a student group with Microsoft MakeCode, video editing |
| 3 | Team 60: EV3 Lego Robot — How We Built, Coded and Tested It. | TT-_2kFhs0c | Wrote the JavaScript in MakeCode, tuned the parameters in the lab, explained the code on camera, video editing |

Limit: I can't watch the videos themselves. The descriptions come from the YouTube titles plus Ali's own explanations, which is the most accurate source available.

## 1.6 Things still open (none of them block the work)

1. **GitHub repository name.** This decides the site URL (see 2.8).
2. The credential IDs were read from small screenshot text, so Ali should check them. The site will **not** show the IDs. It will only link to the credentials if Ali sends their URLs.
3. Whether the hackathon team photo can be used (it needs the teammates' consent). By default it won't be used.

---

# PHASE 2: DESIGN & PLAN

## 2.1 Design direction: "Calm Security Lab"

A dark, precise, quiet look, closer to a professional security product dashboard than a "hacker" theme.

- **Backgrounds:** `#080B12` for the page and `#101722` for cards, with a very faint 32 px blueprint grid that fades out toward the edges.
- **Accents:** cyan `#00D4FF` for interactive things only (links, focus, active states) and blue `#2563EB` for gradients and secondary highlights. Small additions: `#22C55E` for "verified/complete" states and `#F59E0B` for warnings in the game.
- **Terminal touches, used sparingly:** monospace labels such as `// 01 — about`, small `[ verified ]` tags on exam scores, and one optional terminal intro on the homepage.
- **Motion:** gentle fade-and-rise as sections scroll into view, cards with hover glow, and nothing that runs forever. Visitors who turn off motion in their system settings get no animation.

**Typography** (Google Fonts, with system fallbacks):
- Headings: **Space Grotesk**, geometric and technical.
- Body: **Inter**, very readable.
- Labels and code: **JetBrains Mono**.

## 2.2 Navigation & footer

- **Navigation:** a sticky top bar with a glass blur effect. On the left, an `AM` monogram plus "Ali Muradov". On the right: Home · About · Projects · **Cyber Quest** (an accent "▶ Play" pill). The active page gets a cyan underline.
- **Mobile:** a hamburger button opens a full-screen panel with large links. It closes with Esc or a tap outside, and it is keyboard accessible.
- **Footer:** Ali Muradov · Information Technology · ADA University, then LinkedIn and GitHub icons, © 2026, and the closing line: *"Stay curious. Stay secure."*

## 2.3 Home page

1. **Hero.** On the left:
   - A small label: `> IT Student @ ADA University`
   - The headline
   - A short introduction
   - Buttons: **Explore my work** and **▶ Play Cyber Quest**, with LinkedIn and GitHub icons

   On the right, the profile photo in a rounded frame with a thin cyan corner bracket and a soft glow.

   **Headline options** (the first is my recommendation):
   - **"Curious about how systems work — learning how to protect them."**
   - "Exploring Technology. Securing Tomorrow." (from the brief)
   - "Learning the systems. Building toward security."
2. **Mini terminal (optional).** Three typed lines, for example `whoami → ali_muradov`, `status → IT student · ADA University` and `focus → cybersecurity · AI`. It runs once, a "skip" option is available, and it sits beside the content rather than over it.
3. **Quick facts strip:** `SAT 1500` · `IELTS 6.5` · `11 certificates` · `1st hackathon — NeuroBridge.SI` · `3rd place — Poliqon`.
4. **Featured projects:** three cards with the YouTube thumbnail, the title and one sentence, linking to the Projects page.
5. **Cyber Quest teaser:** a banner with a still image of the game and a "Play the 5-minute game" button.

## 2.4 About page

The page follows the order of Ali's About text. A sticky side index on desktop (which becomes horizontal chips on mobile) uses file-path style labels such as `~/about/identity` and `~/about/education`, matching the security-lab look.

| # | Section | Format |
|---|---|---|
| 01 | **Who I Am** | Ali's About Me text, plus interest chips (Cybersecurity, AI, Emerging tech, Science, Psychology) |
| 02 | **Academic Journey** | A vertical timeline: School No. 217 (2015–2026) → ADA University, BSc IT (2026–2030) |
| 03 | **Exam Results** | Three score cards with the real subscores (SAT 800/700, SEC 94.6/81.7/70.8, IELTS 6.5). These are actual numbers, not invented skill bars |
| 04 | **Certifications & Learning** | 11 certificate cards grouped by tab: Cybersecurity · Web Development · AI · Data & Business. Each shows the title, issuer and date |
| 05 | **Achievements & Activities** | Two featured cards: Poliqon (3rd place, with a short line about the diploma) and NeuroBridge.SI (first hackathon, quote from the post). Each expands to show the full text |
| 06 | **Skills** | Only skills backed by real evidence, grouped as "verified by" tags. For example HTML/CSS (2 Coursera certificates and this website), MakeCode/JavaScript (EV3 project), Electronics basics (logic gates project), Teamwork, Leadership, Adaptability, Time Management (LinkedIn) and Public speaking (Hour of AI). **No percentages** |
| 07 | **Languages** | Three cards using LinkedIn's own proficiency wording |
| 08 | **Beyond the Screen & Goals** | Gym, swimming, calisthenics, films and music. Then the direction: an IT degree with a cybersecurity focus, plus more hackathons and certifications. Framed honestly as goals, not claims |

The page ends with a call to action: "Prefer to explore it as a game? ▶ Cyber Quest".

## 2.5 Projects page

- An intro line: *"Three SITE 1101 team projects with Team 60. Each one moved from circuits, to people, to code."*
- For each project, a large alternating card:
  - Number tag `P/01` and title
  - Description
  - **"My contribution"** box (Ali's confirmed role)
  - **Tools** tags:
    - P1: transistors, resistors, buttons, LEDs
    - P2: Microsoft MakeCode
    - P3: LEGO Mindstorms EV3, MakeCode, JavaScript
  - A responsive 16:9 YouTube embed with a lightweight loader. A thumbnail with a play button is shown first, and the iframe loads only when clicked. This keeps the page fast and means nothing autoplays
  - A **"Watch on YouTube ↗"** link

## 2.6 Cyber Quest: game concept

**Setting:** *The ADA Cyber Defense Facility*, a top-down 2D research complex drawn in clean pixel art on canvas. All the art is drawn in code, with no copied sprites. The player controls **Ali**, a small pixel character in a dark navy sweater (matching his photo), on his first day as a trainee analyst.

**Story in one line:** *A simulated breach has put the facility's network into lockdown, with every sector's node glowing red. Restore each sector, turn its node back to cyan, and when the network is fully secure the Core reboots and reveals the analyst's profile.*

### Map: a central hub with five sectors

```
            [ 05 · CORE ]   (reboots when all 4 nodes are secure)
                  |
[ 01 · EDU LAB ]—[ HUB ]—[ 02 · CERT VAULT ]
                  |
[ 03 · PROJECT LAB ]—————[ 04 · SECURITY ARENA ]
```

The hub floor is a **live network map**. Glowing cables run from the Core to each sector. When a sector is restored, its cable pulses from red to cyan and the **System Integrity** meter rises (0 → 25 → 50 → 75 → 100%). Progress shows in the world itself as a network healing, not as items collected for a door.

| Sector | Look | What's inside | How you restore it |
|---|---|---|---|
| **01 Education Lab** | Lecture hall, blackboard, ADA-coloured banner | 3 terminals: School No. 217 → ADA University, SAT/SEC/IELTS, About Me | Read all 3 terminals to sync the records → **node secure** |
| **02 Certificate Vault** | Server racks with blinking LEDs, archive shelves | 4 racks (one per certificate group), a language console, 2 trophy pedestals (Poliqon, NeuroBridge.SI) | **Reboot the 4 racks**: each rack's interface shows that group's certificates, and confirming them turns the rack's LED from red to green → **node secure** |
| **03 Project Lab** | Maker benches, breadboards, a robot track | 3 stations: P1 Logic Gates, P2 Hour of AI, P3 EV3 Robot. Each opens a project card with a "Watch video" button | Visit all 3 stations, then repair the **power circuit**: flip the input switches so the NOT/AND/OR circuit outputs 1 and the lab's lights come back on. This is a playable nod to Project 1 → **node secure** |
| **04 Security Arena** | Red-tinted firewall room with slow patrolling "bug bots" (touching one only pushes you back to the room entrance; there are no lives or deaths) | 3 challenge terminals: **Phishing Inbox** (spot the fake email among 3, with an explanation), **Password Forge** (pick the strongest password and learn why), **Suspicious Link** (find the lookalike URL) | Clear all 3 challenges. Wrong answers show a hint and let you retry → **node secure** |
| **05 Core** | The bright cyan heart of the facility | At 100% integrity it reboots with a light-up animation. The final terminal shows future goals, cybersecurity interest, and LinkedIn and GitHub buttons | Interact → **Network Secured** screen |

### Gameplay systems

- **Movement:** WASD and arrow keys, with 4-direction walking animation and smooth collision against walls and furniture.
- **Interaction:** E or Space when a "[E]" prompt appears over an object.
- **Mobile:** an on-screen joystick and an **A** button. The game detects touch devices and switches to a landscape-friendly layout.
- **Mission panel** (top-left): the current objective, for example "Reboot the vault racks (2/4)". It updates automatically.
- **Status bar** (bottom): the System Integrity meter and the 4 node lights, and a **Toolkit** that unlocks a tool as each sector is restored: *Student ID badge*, *Credential scanner*, *Circuit probe* and *Firewall token*. Any terminal you've already read can be read again by walking back to it.
- **Minimap** (top-right): rooms light up as you visit them.
- **Room transitions:** a short fade with a "Sector 02: Certificate Vault" title card.
- **Start screen:** title, a **Play** button, "How to play", and "Skip — read the About page instead".
- **Pause (Esc/P):** Resume, Restart, Controls, Sound on/off, Exit to site.
- **Sound:** small synth effects (step, pickup, key, correct/wrong, door) generated in the browser with the Web Audio API, so there are no audio files. Mute with **M**, or the 🔊 button.
- **Save:** progress is stored in the browser (localStorage), so a visitor who leaves can **Continue**.
- **Completion screen:** "Network Secured". It shows Ali's **analyst ID card** (photo, name, ADA University, IT, focus: cybersecurity) and the run stats (time, challenges solved, integrity 100%), then buttons: About page, Projects, LinkedIn, GitHub, **Play again**.
- **Length:** about 4–6 minutes for a first play, with nothing difficult.

**Why this counts as a real game and not an interactive resume:** a controllable, animated character moves through a world with collision. There are 5 rooms to explore, moving obstacles, real puzzles (logic gates, phishing, passwords) with pass/fail states, a toolkit that unlocks as you go, a Core that only reboots once the network is restored, pause/mute/restart, saved progress, and a proper start → progression → ending loop.

### Originality: references used only for understanding

Ali gave the two reference sites only to show the level of interactivity expected. **No code, layout, art, wording or mechanic is taken from them.** I checked this plan against them, and the core ideas differ:

| Reference idea | Cyber Quest instead |
|---|---|
| Ref 1: walking around a real ADA campus, a student-card swipe, a rooms-visited checklist, character skins | A fictional cyber-defense facility, restoring a breached network, a live network map on the floor, no skins |
| Ref 2: side-scroller with jumping, collecting stamps to open a big door, a lab notebook, perks, checkpoints | Top-down exploration, healing network nodes (System Integrity %), sector-specific tasks (rack reboot, circuit repair, security challenges), a toolkit, an analyst ID card at the end |

General features that any browser game needs (WASD controls, pause, mute, mobile controls, a skip option) are standard practice and are also required by the brief. All art, code and text will be written from scratch for this project.

## 2.7 Technical architecture

The site is plain HTML, CSS and JavaScript (no frameworks, no build step), so it runs directly on GitHub Pages.

```
/
├── index.html · about.html · projects.html · game.html
├── README.md
├── css/
│   ├── style.css        (design tokens, layout, components)
│   ├── responsive.css   (breakpoints: 1024 / 768 / 480)
│   └── game.css         (game page interface: HUD, menus, touch controls)
├── js/
│   ├── main.js          (navigation, mobile menu, scroll reveal, terminal intro, video loader)
│   ├── about.js         (certificate tabs, expandable cards)
│   ├── data/
│   │   └── profile.js   (ONE source of truth for Ali's data, shared by the site and the game)
│   └── game/
│       ├── game.js          (main loop, states: title/play/pause/dialog/complete)
│       ├── input.js         (keyboard + touch joystick)
│       ├── player.js        (movement, animation, collision)
│       ├── world.js         (tile maps for the 6 rooms, doors, transitions)
│       ├── renderer.js      (pixel-art drawing, lighting, camera)
│       ├── entities.js      (terminals, fragments, bug bots)
│       ├── interactions.js  (dialogs, codex, challenges, logic-gate puzzle)
│       ├── ui.js            (mission panel, inventory, minimap, menus)
│       └── audio.js         (Web Audio sound effects + mute)
└── assets/
    ├── images/      (profile.png → resized and optimized)
    ├── icons/       (SVG icons for LinkedIn, GitHub and the interface)
    └── game/        (favicon / preview image)
```

- **Replacing the photo:** overwrite `assets/images/profile.jpg`. No code changes are needed.
- **One data file:** the certificates, scores and projects live in `profile.js`, so the About page and the game always agree.
- **Git:** a repository in this folder with step-by-step commits, for example: "Set up project structure and design tokens" → "Build shared navbar and footer" → "Implement home page hero" → … → "Add Security Arena challenges" → "Write README".

## 2.8 Deployment question

| Repo name | Site URL |
|---|---|
| `alimrdv01.github.io` (recommended) | https://alimrdv01.github.io/ |
| any other, for example `portfolio` | https://alimrdv01.github.io/portfolio/ |

All links will be relative, so either option works, but I need the name for the README and the links.

## 2.9 Build order after approval

1. Design system, shared layout, navigation and footer
2. Home page
3. About page
4. Projects page
5. Cyber Quest engine: movement, rooms, collision, interface
6. Sector content and challenges
7. Menus, sound, save, completion screen
8. Mobile pass
9. Testing in a local browser
10. README and final checklist
