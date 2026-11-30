// ============================================================================
// CodeReel Studio V5 Pro — Presets, AI Prompt & Viral Templates (File 3 of 5)
// ============================================================================

window.cloneObj = function (obj) {
  return JSON.parse(JSON.stringify(obj));
};

window.AI_PROMPT_TEMPLATE = `Generate a valid CodeReel Studio V5 JSON for a viral Reel/Short.
Rules: Output ONLY raw JSON, no markdown or explanation.
Schema:
{
  "title": "Project Name",
  "watermark": "@ANJANI",
  "lut": "none | pastel | golden | moody | cyber | bw | vintage",
  "scenes": [
    {
      "id": "S1",
      "dur": 4.5,
      "speed": 1.0,
      "anim": "none | parallax | zoom_in | zoom_out | pan_left | pan_right",
      "trans": "none | flash | fade | zoom_pop | shake | slide_up",
      "bg": ["#hex1", "#hex2"],
      "text": "MAIN HEADING",
      "sub": "Subtitle or lyrics",
      "textPos": "center | top | bottom",
      "textColor": "#ffffff",
      "particles": "sakura | bokeh | embers | rain | none"
    }
  ]
}`;

window.VIRAL_HASHTAGS =
  "#reels #shorts #codereel #animeedit #trending #viralreels #capcutedit #alightmotion #aesthetic #fyp";

window.CODEREEL_PRESETS = {
  sakura: {
    title: "Pastel Sakura 2D",
    grad: "linear-gradient(135deg, #ff9a9e, #fecfef)",
    watermark: "@ANJANI",
    lut: "pastel",
    scenes: [
      {
        id: "S1", dur: 4.0, speed: 1.0, anim: "none", trans: "flash",
        bg: ["#FFFDFE", "#FFD9E8"], text: "", sub: "",
        textPos: "center", textColor: "#ffffff", particles: "sakura"
      },
      {
        id: "S2", dur: 9.0, speed: 1.0, anim: "none", trans: "flash",
        bg: ["#FFFDFE", "#FFD4E5"], text: "", sub: "",
        textPos: "center", textColor: "#ffffff", particles: "sakura"
      },
      {
        id: "S3", dur: 6.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#08080c", "#000000"], text: "@ANJANI", sub: "Follow for more 2D edits",
        textPos: "center", textColor: "#ffffff", particles: "none"
      }
    ]
  },

  sajaniya: {
    title: "Sun Re Sajaniya 3D",
    grad: "linear-gradient(135deg, #42183a, #f2709c)",
    watermark: "@ANJANI",
    lut: "pastel",
    scenes: [
      {
        id: "S1", dur: 6.0, speed: 1.0, anim: "parallax", trans: "flash",
        bg: ["#2b1055", "#7597de"], text: "SUN RE SAJANIYA", sub: "Tere sang duniya...",
        textPos: "center", textColor: "#ffffff", particles: "bokeh"
      },
      {
        id: "S2", dur: 6.0, speed: 0.75, anim: "zoom_in", trans: "zoom_pop",
        bg: ["#42183a", "#f2709c"], text: "HAR SU BAHAAR HAI", sub: "Jiya nahi jaye re...",
        textPos: "center", textColor: "#ffffff", particles: "sakura"
      },
      {
        id: "S3", dur: 6.0, speed: 1.0, anim: "parallax", trans: "flash",
        bg: ["#0f172a", "#312e81"], text: "TUMSE HI PYAAR HAI", sub: "Meri duniya mein teri tasveer...",
        textPos: "center", textColor: "#ffffff", particles: "bokeh"
      },
      {
        id: "S4", dur: 6.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#090910", "#000000"], text: "@ANJANI", sub: "Crafted in CodeReel V5",
        textPos: "center", textColor: "#00e5c3", particles: "none"
      }
    ]
  },

  phonk: {
    title: "Phonk Velocity",
    grad: "linear-gradient(135deg, #701a75, #0284c7)",
    watermark: "@ANJANI",
    lut: "cyber",
    scenes: [
      {
        id: "S1", dur: 3.5, speed: 1.5, anim: "zoom_in", trans: "shake",
        bg: ["#1a001a", "#4d0039"], text: "UNSTOPPABLE", sub: "LEVEL UP",
        textPos: "center", textColor: "#ff3e8a", particles: "embers"
      },
      {
        id: "S2", dur: 4.5, speed: 0.5, anim: "zoom_out", trans: "flash",
        bg: ["#001a2c", "#004d66"], text: "SLOW-MO DROP", sub: "NO LIMITS",
        textPos: "center", textColor: "#00e5c3", particles: "embers"
      },
      {
        id: "S3", dur: 4.0, speed: 1.25, anim: "pan_left", trans: "zoom_pop",
        bg: ["#0f0720", "#3b0764"], text: "KEEP GRINDING", sub: "STAY FOCUSED",
        textPos: "center", textColor: "#ffffff", particles: "embers"
      },
      {
        id: "S4", dur: 3.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#050505", "#111111"], text: "@ANJANI", sub: "DROP A LIKE",
        textPos: "center", textColor: "#ffffff", particles: "none"
      }
    ]
  },

  tiranga: {
    title: "26/11 Tiranga",
    grad: "linear-gradient(135deg, #ea580c, #0f766e)",
    watermark: "@ANJANI",
    lut: "moody",
    scenes: [
      {
        id: "S1", dur: 6.0, speed: 1.0, anim: "parallax", trans: "fade",
        bg: ["#0b0f19", "#1e293b"], text: "26 / 11 MUMBAI", sub: "We Never Forget",
        textPos: "center", textColor: "#ffffff", particles: "embers"
      },
      {
        id: "S2", dur: 6.0, speed: 0.75, anim: "zoom_in", trans: "flash",
        bg: ["#7c2d12", "#134e4a"], text: "LEHRA KE JHOOME TIRANGA", sub: "Shat Shat Naman",
        textPos: "center", textColor: "#fde68a", particles: "embers"
      },
      {
        id: "S3", dur: 6.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#050508", "#000000"], text: "JAI HIND", sub: "@ANJANI",
        textPos: "center", textColor: "#ffffff", particles: "none"
      }
    ]
  },

  lofi: {
    title: "Midnight Lo-Fi",
    grad: "linear-gradient(135deg, #0f172a, #4338ca)",
    watermark: "@ANJANI",
    lut: "moody",
    scenes: [
      {
        id: "S1", dur: 6.0, speed: 0.75, anim: "pan_right", trans: "fade",
        bg: ["#090d16", "#1e1b4b"], text: "KUCH LOG YAADON MEIN", sub: "Hamesha rehte hain...",
        textPos: "bottom", textColor: "#e2e8f0", particles: "rain"
      },
      {
        id: "S2", dur: 6.0, speed: 0.75, anim: "zoom_in", trans: "slide_up",
        bg: ["#0f172a", "#312e81"], text: "BAARISH AUR KHAMOSHI", sub: "Bas tum aur yeh shaam...",
        textPos: "bottom", textColor: "#e2e8f0", particles: "rain"
      },
      {
        id: "S3", dur: 5.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#020617", "#000000"], text: "@ANJANI", sub: "Midnight Vibes",
        textPos: "center", textColor: "#94a3b8", particles: "bokeh"
      }
    ]
  },

  golden: {
    title: "Golden Hour",
    grad: "linear-gradient(135deg, #b45309, #f59e0b)",
    watermark: "@ANJANI",
    lut: "golden",
    scenes: [
      {
        id: "S1", dur: 6.0, speed: 0.75, anim: "parallax", trans: "fade",
        bg: ["#451a03", "#d97706"], text: "GOLDEN HOURS", sub: "Chasing sunsets...",
        textPos: "center", textColor: "#fef3c7", particles: "bokeh"
      },
      {
        id: "S2", dur: 6.0, speed: 1.0, anim: "pan_left", trans: "flash",
        bg: ["#78350f", "#f59e0b"], text: "PURE VIBES ONLY", sub: "Peace in every frame",
        textPos: "center", textColor: "#ffffff", particles: "bokeh"
      },
      {
        id: "S3", dur: 5.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#1c1917", "#000000"], text: "@ANJANI", sub: "Save this Reel",
        textPos: "center", textColor: "#fcd34d", particles: "none"
      }
    ]
  },

  cyber: {
    title: "Neon Cyber Edit",
    grad: "linear-gradient(135deg, #06b6d4, #ec4899)",
    watermark: "@ANJANI",
    lut: "cyber",
    scenes: [
      {
        id: "S1", dur: 4.0, speed: 1.25, anim: "zoom_in", trans: "shake",
        bg: ["#082f49", "#831843"], text: "CYBER MODE", sub: "SYSTEM ONLINE",
        textPos: "top", textColor: "#00e5c3", particles: "embers"
      },
      {
        id: "S2", dur: 5.0, speed: 0.5, anim: "parallax", trans: "zoom_pop",
        bg: ["#1e1b4b", "#0e7490"], text: "NEXT LEVEL", sub: "60 FPS RENDER",
        textPos: "center", textColor: "#ff3e8a", particles: "bokeh"
      },
      {
        id: "S3", dur: 4.0, speed: 1.0, anim: "none", trans: "flash",
        bg: ["#09090b", "#000000"], text: "@ANJANI", sub: "Subscribe / Follow",
        textPos: "center", textColor: "#ffffff", particles: "none"
      }
    ]
  },

  motivation: {
    title: "Dark Grind",
    grad: "linear-gradient(135deg, #18181b, #52525b)",
    watermark: "@ANJANI",
    lut: "bw",
    scenes: [
      {
        id: "S1", dur: 5.0, speed: 0.75, anim: "zoom_in", trans: "fade",
        bg: ["#09090b", "#27272a"], text: "WORK IN SILENCE", sub: "Let results make the noise",
        textPos: "center", textColor: "#ffffff", particles: "embers"
      },
      {
        id: "S2", dur: 5.0, speed: 1.0, anim: "zoom_out", trans: "flash",
        bg: ["#18181b", "#3f3f46"], text: "DISCIPLINE > MOTIVATION", sub: "Every single day",
        textPos: "center", textColor: "#f8fafc", particles: "none"
      },
      {
        id: "S3", dur: 4.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#000000", "#000000"], text: "@ANJANI", sub: "Never Give Up",
        textPos: "center", textColor: "#a1a1aa", particles: "none"
      }
    ]
  },

  vintage: {
    title: "Retro 90s Film",
    grad: "linear-gradient(135deg, #713f12, #a16207)",
    watermark: "@ANJANI",
    lut: "vintage",
    scenes: [
      {
        id: "S1", dur: 6.0, speed: 0.75, anim: "pan_left", trans: "fade",
        bg: ["#292524", "#78350f"], text: "OLD MEMORIES", sub: "1998 • Film Reel",
        textPos: "bottom", textColor: "#fef3c7", particles: "bokeh"
      },
      {
        id: "S2", dur: 6.0, speed: 0.75, anim: "zoom_in", trans: "fade",
        bg: ["#422006", "#854d0e"], text: "TIMELESS MOMENTS", sub: "Captured forever",
        textPos: "bottom", textColor: "#fef3c7", particles: "bokeh"
      }
    ]
  },

  anime_amv: {
    title: "Anime AMV Flash",
    grad: "linear-gradient(135deg, #dc2626, #7c3aed)",
    watermark: "@ANJANI",
    lut: "cyber",
    scenes: [
      {
        id: "S1", dur: 3.0, speed: 1.5, anim: "zoom_in", trans: "shake",
        bg: ["#450a0a", "#991b1b"], text: "AWAKEN", sub: "POWER UNLEASHED",
        textPos: "center", textColor: "#ffffff", particles: "embers"
      },
      {
        id: "S2", dur: 3.5, speed: 0.5, anim: "parallax", trans: "flash",
        bg: ["#2e1065", "#6d28d9"], text: "SOLO MODE", sub: "ARISE",
        textPos: "center", textColor: "#c4b5fd", particles: "embers"
      },
      {
        id: "S3", dur: 3.5, speed: 1.25, anim: "zoom_out", trans: "zoom_pop",
        bg: ["#0f172a", "#1e3a8a"], text: "NO MERCY", sub: "AMV EDIT",
        textPos: "center", textColor: "#38bdf8", particles: "embers"
      },
      {
        id: "S4", dur: 3.0, speed: 1.0, anim: "none", trans: "fade",
        bg: ["#000000", "#09090b"], text: "@ANJANI", sub: "AMV Studio",
        textPos: "center", textColor: "#ffffff", particles: "none"
      }
    ]
  }
};
