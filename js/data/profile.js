/* ==========================================================================
   profile.js : verified profile data used by Cyber Quest
   Source: Ali's LinkedIn profile + information Ali confirmed directly.
   (The About page shows the same facts as static HTML so it works without JS.)
   ========================================================================== */
window.PROFILE = {
  name: "Ali Muradov",
  headline: "IT Student | Future Cybersecurity Specialist | Technology Enthusiast",
  links: {
    linkedin: "https://www.linkedin.com/in/ali-muradov-338777345/",
    github: "https://github.com/alimrdv01"
  },

  about: [
    "I'm a first-year Information Technology student at ADA University, from Azerbaijan. I'm particularly interested in cybersecurity, artificial intelligence, and emerging technologies.",
    "I enjoy exploring how technology works, understanding the systems behind it, and discovering how it can be used to solve real-world problems.",
    "I'm curious beyond the classroom too: science, psychology, and how people think and interact with the world."
  ],
  interests: ["Cybersecurity", "Artificial Intelligence", "Emerging Tech", "Science", "Psychology"],
  hobbies: ["Gym", "Swimming", "Calisthenics", "Movies & series", "Music"],

  education: [
    { when: "Sep 2026 — May 2030", where: "ADA University", what: "BSc, Information Technology", note: "First-year student · SITE 1101 with Team 60" },
    { when: "Sep 2015 — Jul 2026", where: "Secondary School No. 217", what: "High School Diploma", note: "" }
  ],

  exams: [
    { name: "SAT", score: "1500 / 1600", date: "Mar 2026", parts: [["Mathematics", "800"], ["Reading & Writing", "700"]] },
    { name: "School-leaving Exam (SEC)", score: "247.1 / 300", date: "Mar 2026", parts: [["English", "94.6"], ["Azerbaijani", "81.7"], ["Mathematics", "70.8"]] },
    { name: "IELTS", score: "6.5 / 9", date: "Jun 2026", parts: [["Overall band", "6.5"]] }
  ],

  certGroups: {
    security: {
      label: "Cybersecurity",
      certs: [
        ["Introduction to Cybersecurity Careers", "IBM"],
        ["Introduction to Cyber Attacks", "New York University"]
      ]
    },
    web: {
      label: "Web Development",
      certs: [
        ["Introduction to HTML", "Coursera"],
        ["Build Your Portfolio Website with HTML and CSS", "Coursera"]
      ]
    },
    ai: {
      label: "Artificial Intelligence",
      certs: [
        ["AI For Everyone", "DeepLearning.AI"],
        ["Introduction to Responsible AI", "Google Cloud"],
        ["Introduction to Image Generation", "Google Cloud"]
      ]
    },
    data: {
      label: "Data & Business",
      certs: [
        ["Data Science Math Skills", "Duke University"],
        ["Business Analysis & Process Management", "Coursera"],
        ["Investment Risk Management", "Coursera"]
      ]
    }
  },

  languages: [
    ["Azerbaijani", "Native or bilingual"],
    ["Turkish", "Native or bilingual"],
    ["English", "Professional working · IELTS 6.5"]
  ],

  achievements: {
    poliqon: {
      title: '3rd Place: "Poliqon" Military Training Camp',
      meta: "Ministry of Youth and Sports of the Republic of Azerbaijan · 4–7 Aug 2026 · Quba",
      text: "A 3-day youth military-patriotic training camp. Achieved 3rd place as part of a team, demonstrating teamwork, discipline, communication, and adaptability."
    },
    neurobridge: {
      title: "First Hackathon: NeuroBridge.SI",
      meta: "Participant · 9 Oct 2026",
      text: "My first hackathon. I learned a lot about AI, explored new ideas, gained practical insights into the tech field, and improved my teamwork and analytical thinking while connecting with like-minded people."
    }
  },

  projects: {
    p1: {
      code: "P/01",
      title: "How Logic Gates Work: NOT, AND, OR & NOR",
      video: "k2aE-RLATvs",
      text: "Our SITE 1101 team built NOT, AND, and OR gates with transistors, buttons, resistors, and LEDs.",
      role: ["Edited the project video for YouTube."],
      tools: ["Transistors", "Resistors", "Buttons", "LEDs"]
    },
    p2: {
      code: "P/02",
      title: "Hour of AI",
      video: "GWg-iJCcmgs",
      text: "Our team organized an Hour of AI event at the Republic Lyceum Specialized in Physics, Mathematics, and Informatics, teaching lyceum students the basics of algorithms with Microsoft MakeCode.",
      role: ["Gave a talk about ADA University during the lesson.", "Taught programming to my own group of students.", "Edited the project video."],
      tools: ["Microsoft MakeCode", "Teaching", "Public speaking"]
    },
    p3: {
      code: "P/03",
      title: "EV3 LEGO Robot: Line Follower",
      video: "TT-_2kFhs0c",
      text: "Our team programmed a LEGO Mindstorms EV3 robot to follow a black line.",
      role: ["Wrote the JavaScript code in Microsoft MakeCode.", "Tuned the parameters in the lab to get the desired result.", "Explained how the code works in the video.", "Edited the project video."],
      tools: ["LEGO Mindstorms EV3", "MakeCode", "JavaScript"]
    }
  },

  goals: [
    "Complete my BSc in Information Technology at ADA University with a focus on cybersecurity.",
    "Build stronger foundations in programming, systems and security.",
    "Take part in more hackathons and competitions.",
    "Keep building projects that move me toward a career in cybersecurity."
  ]
};
