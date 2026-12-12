# Ali Muradov — Personal Portfolio & Cyber Quest

Personal portfolio of **Ali Muradov**, a first-year Information Technology student at **ADA University** exploring cybersecurity.
Built for **SITE 1101: Principles of Information Systems** as an individual project.

**Live site:** https://alimrdv01.github.io/alimuradov/
**Repository:** https://github.com/alimrdv01/alimuradov
**GitHub:** https://github.com/alimrdv01 · **LinkedIn:** https://www.linkedin.com/in/ali-muradov-338777345/

---

## Overview

The website has four pages with one consistent, cybersecurity-inspired design (dark navy, cyan and blue accents, subtle terminal details):

| Page | What it contains |
|---|---|
| **Home** (`index.html`) | Hero with photo and introduction, a terminal-style intro, quick facts (SAT, IELTS, certificates, hackathon, Poliqon), focus areas, featured projects, and a Cyber Quest teaser |
| **About** (`about.html`) | Who I am, academic timeline, real exam results (with subscores), 10 course certificates plus the hackathon certificate (filter tabs), achievements (Poliqon camp, NeuroBridge.SI hackathon), evidence-based skills (no fake percentages), languages, hobbies and goals |
| **Projects** (`projects.html`) | Three Team 60 projects (Logic Gates, Hour of AI, EV3 Robot), each with a description, my contribution, tools and a responsive YouTube embed |
| **Cyber Quest** (`game.html`) | An original, fully playable top-down browser game about my journey (the bonus gamified feature) |

All personal information comes from my LinkedIn profile and details I confirmed directly. Nothing is invented.

## Cyber Quest: the game

**Story:** a simulated breach has locked down the *ADA Cyber Defense Facility*. Restore the four sectors, bring **System Integrity** to 100%, and reboot the **Core**.

| Sector | Task | Content revealed |
|---|---|---|
| Central Hub | Read the briefing, watch the live network map heal from red to cyan | Mission and progress |
| 01 Education Lab | Read 3 terminals | Education, exam results, About Me |
| 02 Certificate Vault | Reboot 4 server racks | Certificates by category, achievements, languages |
| 03 Project Lab | Inspect 3 project stations, then solve a **logic-gate circuit puzzle** to restore power | Projects with embedded videos |
| 04 Security Arena | Dodge patrolling bug bots and clear **3 security challenges**: phishing email, strong password, suspicious link | Security-awareness lessons |
| 05 Core | Reach the Analyst Profile terminal | Goals, LinkedIn and GitHub, completion screen |

**Features:** WASD/arrow movement with collision · E/Space to interact · on-screen joystick and A button on phones and tablets · mission panel, minimap, integrity meter and toolkit · room transitions · pause (Esc/P), mute (M), restart, fullscreen · sound effects generated with the Web Audio API · automatic saving in localStorage (Continue) · completion screen with stats and an analyst ID card.
It takes about 4–6 minutes to complete. The game is optional: everything in it is also on the About and Projects pages.

## Technologies

- HTML5 (semantic markup, accessible navigation, skip links)
- CSS3 (custom properties, grid/flexbox, container queries, `prefers-reduced-motion` support)
- Vanilla JavaScript (no frameworks, no build step)
- HTML Canvas 2D (all game art is drawn in code, with no image files)
- Web Audio API (synthesized sound effects)
- Google Fonts: Space Grotesk, Inter, JetBrains Mono

## Structure

```
/
├── index.html · about.html · projects.html · game.html
├── README.md
├── css/
│   ├── style.css         design tokens, layout, components, page styles
│   ├── responsive.css    breakpoints (1024 / 860 / 640 / 420)
│   └── game.css          game stage, HUD, menus, dialogs, touch controls
├── js/
│   ├── main.js           navigation, scroll reveal, terminal intro, home game preview
│   ├── about.js          certificate tabs, side-index scroll spy
│   ├── data/profile.js   verified profile data used by the game
│   └── game/
│       ├── audio.js         sound effects and mute
│       ├── input.js         keyboard and touch joystick
│       ├── world.js         rooms, doors, objects, collision grid
│       ├── player.js        movement, collision, animated character
│       ├── entities.js      bug bots, EV3 robot, interaction detection
│       ├── renderer.js      pixel-art drawing, lighting, effects
│       ├── ui.js            HUD, toasts, screens, dialog system
│       ├── interactions.js  terminals, puzzles and challenges
│       └── game.js          game states, main loop, progress, saving
├── assets/
│   ├── images/profile.jpg   profile photo (replace this file to change it)
│   └── icons/favicon.svg
├── tests/
│   ├── smoke.html        automated playthrough test (56 checks)
│   ├── scene.html        opens any game room or dialog for visual checks
│   └── frame.html        previews a page at phone width and reports horizontal overflow
└── docs/                 project brief, verified LinkedIn data, research and plan
```

**Changing the photo:** replace `assets/images/profile.jpg` with a square image of the same name. No code changes are needed.

## Running locally

The site is static. Open `index.html` in a browser, or serve the folder:

```bash
# any one of these, from the project folder
python -m http.server 8000
npx serve .
```

Then visit http://localhost:8000.
To run the automated game test, serve the folder and open http://localhost:8000/tests/smoke.html. All 56 checks should pass.

## Deploying to GitHub Pages

1. Create a public repository on GitHub (this project uses **`alimuradov`**).
2. Push this folder to the `main` branch:
   ```bash
   git remote add origin https://github.com/alimrdv01/alimuradov.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, then `main` / `(root)`, and click **Save**.
4. After about 1 minute the site is live at **https://alimrdv01.github.io/alimuradov/**.

All links are relative, so the site works under any repository name (served at `https://alimrdv01.github.io/<repo-name>/`).

## Testing done

- Automated playthrough (`tests/smoke.html`): 56/56 checks pass. They cover movement, wall and object collision, doors, interaction, all four sectors, the circuit puzzle, the three challenges, bug-bot collisions, the Core, completion, restart, pause, mute, saving, and no runtime errors.
- Visual checks of every page and every game room at desktop (1280–1366 px) and phone (390 px) widths, including touch controls in portrait and landscape.
- No horizontal overflow at 390 px on any page.

## Credits

Design, code and game by Ali Muradov, developed with AI assistance (Claude) as documented in the course submission.
Project videos are from the TEAM 60 YouTube channel.

© 2026 Ali Muradov
