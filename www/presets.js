(function (global) {
  "use strict";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function makeScene(overrides) {
    return Object.assign(
      {
        id: "S1",
        dur: 5,
        speed: 1.0,
        anim: "none",
        trans: "none",
        bg: ["#111827", "#1f2937"],
        text: "",
        sub: "",
        textPos: "center",
        textColor: "#ffffff",
        particles: "none"
      },
      overrides || {}
    );
  }

  const PRESETS = {
    sakura: {
      key: "sakura",
      title: "Pastel Sakura 2D",
      tag: "2D Flat • 19s",
      grad: "linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 4, speed: 1.0, anim: "none", trans: "flash", bg: ["#FFFDFE", "#FFD9E8"], particles: "sakura" }),
        makeScene({ id: "S2", dur: 9, speed: 1.0, anim: "none", trans: "flash", bg: ["#FFFDFE", "#FFD4E5"], particles: "sakura" }),
        makeScene({ id: "S3", dur: 6, speed: 1.0, anim: "none", trans: "fade", bg: ["#000000", "#000000"], text: "@ANJANI", sub: "Follow for more edits", particles: "none" })
      ]
    },

    sajaniya: {
      key: "sajaniya",
      title: "Sun Re Sajaniya 3D",
      tag: "3D Parallax • 24s",
      grad: "linear-gradient(135deg, #42183a 0%, #f2709c 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 6, speed: 1.0, anim: "parallax", trans: "flash", bg: ["#2b1055", "#7597de"], text: "SUN RE SAJANIYA", sub: "Tere sang duniya...", particles: "bokeh" }),
        makeScene({ id: "S2", dur: 6, speed: 0.75, anim: "zoom_in", trans: "zoom_pop", bg: ["#42183a", "#f2709c"], text: "HAR SU BAHAAR HAI", sub: "Jiya nahi jaye re...", particles: "sakura" }),
        makeScene({ id: "S3", dur: 6, speed: 1.0, anim: "parallax", trans: "flash", bg: ["#0f172a", "#312e81"], text: "TUMSE HI PYAAR HAI", sub: "Meri duniya mein teri tasveer...", particles: "bokeh" }),
        makeScene({ id: "S4", dur: 6, speed: 1.0, anim: "zoom_out", trans: "fade", bg: ["#090910", "#000000"], text: "@ANJANI", sub: "Crafted in CodeReel Studio", particles: "none" })
      ]
    },

    tiranga: {
      key: "tiranga",
      title: "26/11 Tiranga Tribute",
      tag: "3D Tribute • 24s",
      grad: "linear-gradient(135deg, #ea580c 0%, #0f766e 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 8, speed: 1.0, anim: "parallax", trans: "fade", bg: ["#0b0f19", "#1e293b"], text: "26 / 11 MUMBAI", sub: "We Never Forget", particles: "embers" }),
        makeScene({ id: "S2", dur: 8, speed: 0.75, anim: "zoom_in", trans: "flash", bg: ["#7c2d12", "#134e4a"], text: "LEHRA KE JHOOME TIRANGA", sub: "Shat Shat Naman", particles: "embers" }),
        makeScene({ id: "S3", dur: 8, speed: 1.0, anim: "none", trans: "fade", bg: ["#050508", "#000000"], text: "JAI HIND", sub: "@ANJANI", particles: "none" })
      ]
    },

    phonk: {
      key: "phonk",
      title: "Phonk Slow-Mo Drop",
      tag: "Velocity • 12s",
      grad: "linear-gradient(135deg, #701a75 0%, #0284c7 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 4, speed: 1.5, anim: "zoom_in", trans: "shake", bg: ["#1a001a", "#4d0039"], text: "UNSTOPPABLE", sub: "FAST BEAT", particles: "embers" }),
        makeScene({ id: "S2", dur: 4, speed: 0.5, anim: "parallax", trans: "flash", bg: ["#001a2c", "#004d66"], text: "0.5x SLOW-MO", sub: "BEAT DROP", particles: "embers" }),
        makeScene({ id: "S3", dur: 4, speed: 1.0, anim: "zoom_out", trans: "zoom_pop", bg: ["#050505", "#111111"], text: "@ANJANI", sub: "DROP A LIKE", particles: "none" })
      ]
    },

    lofi: {
      key: "lofi",
      title: "Midnight Lo-Fi Shayari",
      tag: "Rain & Mood • 18s",
      grad: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 9, speed: 0.75, anim: "pan_left", trans: "fade", bg: ["#090d16", "#1e1b4b"], text: "KUCH LOG YAADON MEIN", sub: "Hamesha rehte hain...", particles: "rain" }),
        makeScene({ id: "S2", dur: 9, speed: 0.75, anim: "pan_right", trans: "fade", bg: ["#0f172a", "#020617"], text: "BAS TUM AUR YEH SHAAM", sub: "@ANJANI", particles: "bokeh" })
      ]
    },

    golden: {
      key: "golden",
      title: "Golden Hour Aesthetic",
      tag: "Warm Glow • 16s",
      grad: "linear-gradient(135deg, #b45309 0%, #f59e0b 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 8, speed: 1.0, anim: "parallax", trans: "flash", bg: ["#451a03", "#d97706"], text: "GOLDEN HOURS", sub: "Chasing sunsets...", particles: "bokeh" }),
        makeScene({ id: "S2", dur: 8, speed: 1.0, anim: "zoom_in", trans: "fade", bg: ["#78350f", "#f59e0b"], text: "PURE VIBES ONLY", sub: "@ANJANI", particles: "bokeh" })
      ]
    },

    cyber: {
      key: "cyber",
      title: "Neon Cyber Pulse",
      tag: "Synthwave • 15s",
      grad: "linear-gradient(135deg, #06b6d4 0%, #ec4899 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 5, speed: 1.25, anim: "pan_right", trans: "shake", bg: ["#09091a", "#1e1b4b"], text: "CYBER PULSE", sub: "FUTURE READY", particles: "bokeh" }),
        makeScene({ id: "S2", dur: 5, speed: 0.5, anim: "zoom_in", trans: "flash", bg: ["#1f072e", "#581c87"], text: "NIGHT DRIVE", sub: "NO BRAKES", particles: "embers" }),
        makeScene({ id: "S3", dur: 5, speed: 1.0, anim: "none", trans: "fade", bg: ["#040408", "#0f172a"], text: "@ANJANI", sub: "CODE REEL STUDIO", particles: "none" })
      ]
    },

    monochrome: {
      key: "monochrome",
      title: "Cinema Noir Edit",
      tag: "Dramatic • 14s",
      grad: "linear-gradient(135deg, #334155 0%, #09090b 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 7, speed: 0.75, anim: "zoom_in", trans: "fade", bg: ["#18181b", "#09090b"], text: "SILENCE SPEAKS", sub: "Every frame matters", particles: "rain" }),
        makeScene({ id: "S2", dur: 7, speed: 1.0, anim: "zoom_out", trans: "flash", bg: ["#27272a", "#09090b"], text: "@ANJANI", sub: "ORIGINAL CUT", particles: "none" })
      ]
    },

    motiv: {
      key: "motiv",
      title: "Hustle & Focus Reel",
      tag: "Bold Cuts • 15s",
      grad: "linear-gradient(135deg, #dc2626 0%, #111827 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 5, speed: 1.25, anim: "zoom_in", trans: "shake", bg: ["#450a0a", "#111827"], text: "STAY FOCUSED", sub: "WORK IN SILENCE", particles: "embers" }),
        makeScene({ id: "S2", dur: 5, speed: 1.0, anim: "parallax", trans: "flash", bg: ["#1e1b4b", "#090d16"], text: "BUILD YOUR OWN", sub: "DISCIPLINE WINS", particles: "bokeh" }),
        makeScene({ id: "S3", dur: 5, speed: 1.0, anim: "none", trans: "fade", bg: ["#000000", "#111827"], text: "@ANJANI", sub: "KEEP GOING", particles: "none" })
      ]
    },

    minimal: {
      key: "minimal",
      title: "Clean Studio Minimal",
      tag: "Smooth • 12s",
      grad: "linear-gradient(135deg, #10b981 0%, #064e3b 100%)",
      watermark: "@ANJANI",
      scenes: [
        makeScene({ id: "S1", dur: 6, speed: 1.0, anim: "pan_left", trans: "fade", bg: ["#064e3b", "#022c22"], text: "CLEAN & SHARP", sub: "CodeReel Studio", particles: "bokeh" }),
        makeScene({ id: "S2", dur: 6, speed: 1.0, anim: "zoom_in", trans: "fade", bg: ["#0f172a", "#020617"], text: "@ANJANI", sub: "CREATED FOR REELS", particles: "none" })
      ]
    }
  };

  function getAIJSONPrompt() {
    return [
      "Generate a valid JSON object for CodeReel Studio with this exact schema:",
      "{",
      '  "title": "Reel Title",',
      '  "watermark": "@ANJANI",',
      '  "scenes": [',
      "    {",
      '      "id": "S1",',
      '      "dur": 5,',
      '      "speed": 1.0,',
      '      "anim": "none | parallax | zoom_in | zoom_out | pan_left | pan_right",',
      '      "trans": "none | flash | fade | zoom_pop | shake | slide_up",',
      '      "bg": ["#1e1b4b", "#4c1d95"],',
      '      "text": "MAIN HEADING",',
      '      "sub": "Subtitle text",',
      '      "textPos": "center | top | bottom",',
      '      "textColor": "#ffffff",',
      '      "particles": "sakura | bokeh | embers | rain | none"',
      "    }",
      "  ]",
      "}",
      "Return ONLY valid JSON without markdown or extra commentary."
    ].join("\n");
  }

  global.CodeReelPresets = {
    PRESETS: PRESETS,
    deepClone: deepClone,
    makeScene: makeScene,
    getAIJSONPrompt: getAIJSONPrompt
  };
})(window);
      
