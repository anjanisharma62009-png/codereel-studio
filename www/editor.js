// ============================================================================
// CodeReel Studio V5 Pro — Crash-Proof Controller (File 5 of 5)
// ============================================================================

window.onerror = function (msg, url, line) {
  var box = document.createElement("div");
  box.style.cssText =
    "position:fixed;top:10px;left:10px;right:10px;z-index:99999;background:#dc2626;color:#fff;padding:10px;border-radius:8px;font-size:12px;font-weight:700;";
  box.textContent = "JS Error: " + msg + " (Line " + line + ")";
  document.body.appendChild(box);
};

(function () {
  var FALLBACK_PRESETS = {
    sakura: {
      title: "Pastel Sakura 2D",
      grad: "linear-gradient(135deg, #ff9a9e, #fecfef)",
      watermark: "@ANJANI",
      lut: "pastel",
      scenes: [
        { id: "S1", dur: 4, speed: 1, anim: "none", trans: "flash", bg: ["#FFFDFE", "#FFD9E8"], text: "CODEREEL", sub: "Studio V5", textPos: "center", textColor: "#ffffff", particles: "sakura" },
        { id: "S2", dur: 6, speed: 1, anim: "parallax", trans: "fade", bg: ["#1e1b4b", "#312e81"], text: "@ANJANI", sub: "Tap Trim to edit", textPos: "center", textColor: "#00e5c3", particles: "bokeh" }
      ]
    }
  };

  var PRESETS_DB = window.CODEREEL_PRESETS || FALLBACK_PRESETS;
  function safeClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  var project = safeClone(PRESETS_DB.sakura || Object.values(PRESETS_DB)[0]);
  var mediaStore = {};
  var playing = false;
  var currentTime = 0;
  var lastTs = 0;
  var activeIdx = 0;

  var audioEl = null;
  var synthOn = false;
  var synthTimer = null;
  var actx = null;

  var ratios = [
    ["9:16", 540, 960],
    ["16:9", 960, 540],
    ["1:1", 720, 720],
    ["4:5", 576, 720]
  ];
  var rIdx = 0;
  var selectedRatio = "9:16";
  var resScale = 1;
  var projectFps = 60;

  function playTone(freq, dur, type, vol) {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!actx) actx = new AudioCtx();
      if (actx.state === "suspended") actx.resume();
      var osc = actx.createOscillator();
      var gain = actx.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, actx.currentTime);
      gain.gain.setValueAtTime(vol || 0.05, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + (dur || 0.08));
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + (dur || 0.08));
    } catch (e) {}
  }

  function uiClick() {
    playTone(520, 0.045, "triangle", 0.04);
  }

  function manageSynthLoop(shouldPlay) {
    clearInterval(synthTimer);
    if (!shouldPlay || !synthOn) return;
    var step = 0;
    var notes = [220.0, 261.63, 329.63, 293.66];
    synthTimer = setInterval(function () {
      playTone(notes[step % notes.length], 0.32, "sine", 0.055);
      if (step % 2 === 0) playTone(82.41, 0.14, "triangle", 0.09);
      step++;
    }, 500);
  }

  function recalcTimes() {
    var t = 0;
    for (var i = 0; i < project.scenes.length; i++) {
      var s = project.scenes[i];
      s.id = "S" + (i + 1);
      s.start = +t.toFixed(2);
      var dur = Math.max(1, +(s.dur || 5));
      s.dur = dur;
      s.end = +(t + dur).toFixed(2);
      t = s.end;
    }
    project.duration = t || 5;
    var seekBar = document.getElementById("seekBar");
    if (seekBar) seekBar.max = project.duration;
  }

  function formatTime(sec) {
    var s = Math.max(0, sec || 0);
    var mins = Math.floor(s / 60);
    var secs = Math.floor(s % 60);
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function syncMediaPlayback() {
    Object.keys(mediaStore).forEach(function (key) {
      var idx = +key;
      var m = mediaStore[idx];
      if (!m) return;
      var spd = (project.scenes[idx] && project.scenes[idx].speed) || 1;
      ["bg", "char"].forEach(function (slot) {
        var el = m[slot];
        if (el && el.tagName === "VIDEO") {
          el.playbackRate = spd;
          if (playing && idx === activeIdx) el.play().catch(function () {});
          else el.pause();
        }
      });
    });
  }

  function initHomePresets() {
    var container = document.getElementById("homePresets");
    if (!container) return;
    container.innerHTML = Object.keys(PRESETS_DB)
      .map(function (key) {
        var p = PRESETS_DB[key];
        var totalDur = p.scenes.reduce(function (acc, s) {
          return acc + (s.dur || 5);
        }, 0);
        return (
          '<div class="p-thumb" style="background:' + p.grad + '" onclick="loadPresetAndOpen(\'' + key + '\')">' +
          "<b>" + p.title + "</b>" +
          "<span>" + totalDur.toFixed(0) + "s • " + p.scenes.length + " Scenes</span>" +
          "</div>"
        );
      })
      .join("");
  }

  window.openProjectSheet = function () {
    uiClick();
    var el = document.getElementById("sheetBackdrop");
    if (el) el.classList.add("open");
  };

  window.closeProjectSheet = function () {
    var el = document.getElementById("sheetBackdrop");
    if (el) el.classList.remove("open");
  };

  document.querySelectorAll("#ratioBoxes .r-box").forEach(function (box) {
    box.onclick = function () {
      uiClick();
      document.querySelectorAll("#ratioBoxes .r-box").forEach(function (b) {
        b.classList.remove("active");
      });
      box.classList.add("active");
      selectedRatio = box.getAttribute("data-r") || "9:16";
    };
  });

  function applyCanvasDimensions() {
    var cv = document.getElementById("cv");
    if (!cv) return;
    var base = ratios[rIdx];
    cv.width = Math.round(base[1] * resScale);
    cv.height = Math.round(base[2] * resScale);
    var rp = document.getElementById("ratioPill");
    var fp = document.getElementById("fpsPill");
    if (rp) rp.textContent = base[0];
    if (fp) fp.textContent = projectFps + "fps";
  }

  window.cycleRatio = function () {
    uiClick();
    rIdx = (rIdx + 1) % ratios.length;
    applyCanvasDimensions();
    renderFrame();
  };

  window.createNewProject = function () {
    playTone(640, 0.08);
    var idx = ratios.findIndex(function (r) {
      return r[0] === selectedRatio;
    });
    rIdx = idx >= 0 ? idx : 0;
    var resEl = document.getElementById("newRes");
    var fpsEl = document.getElementById("newFps");
    var nameEl = document.getElementById("newProjName");
    var animEl = document.getElementById("newAnim");

    resScale = resEl ? +resEl.value : 1;
    projectFps = fpsEl ? +fpsEl.value : 60;

    project = safeClone(PRESETS_DB.sakura || Object.values(PRESETS_DB)[0]);
    project.title = (nameEl && nameEl.value.trim()) || "New Viral Reel";
    var defaultAnim = animEl ? animEl.value : "none";
    project.scenes.forEach(function (s) {
      s.anim = defaultAnim;
    });

    mediaStore = {};
    activeIdx = 0;
    currentTime = 0;
    applyCanvasDimensions();
    window.closeProjectSheet();
    window.openEditor();
  };

  window.loadPresetAndOpen = function (key) {
    playTone(600, 0.07);
    if (!PRESETS_DB[key]) return;
    project = safeClone(PRESETS_DB[key]);
    mediaStore = {};
    activeIdx = 0;
    currentTime = 0;
    window.openEditor();
  };

  window.openEditor = function () {
    var hs = document.getElementById("homeScreen");
    var es = document.getElementById("editorScreen");
    if (hs) hs.classList.remove("active");
    if (es) es.classList.add("active");
    syncEditorUI();
    renderFrame();
  };

  window.openEditorWithDrawer = function (drawerName) {
    window.openEditor();
    window.openDrawer(drawerName);
  };

  window.goHome = function () {
    uiClick();
    playing = false;
    var pb = document.getElementById("playBtn");
    if (pb) pb.textContent = "▶";
    if (audioEl) audioEl.pause();
    manageSynthLoop(false);
    syncMediaPlayback();
    window.closeDrawers();

    var es = document.getElementById("editorScreen");
    var hs = document.getElementById("homeScreen");
    if (es) es.classList.remove("active");
    if (hs) hs.classList.add("active");
  };

  window.openDrawer = function (name) {
    uiClick();
    window.closeDrawers();
    var drawer = document.getElementById("drawer-" + name);
    if (drawer) drawer.classList.add("open");
    document.querySelectorAll(".tb-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-d") === name);
    });
    if (name === "viral") updateViralAnalysis();
  };

  window.closeDrawers = function () {
    document.querySelectorAll(".drawer").forEach(function (d) {
      d.classList.remove("open");
    });
    document.querySelectorAll(".tb-btn").forEach(function (b) {
      b.classList.remove("active");
    });
  };

  function setVal(id, val) {
    var el = document.getElementById(id);
    if (el) el.value = val;
  }

  function setText(id, txt) {
    var el = document.getElementById(id);
    if (el) el.textContent = txt;
  }

  function syncEditorUI() {
    recalcTimes();
    if (activeIdx >= project.scenes.length) activeIdx = project.scenes.length - 1;
    if (activeIdx < 0) activeIdx = 0;

    var sc = project.scenes[activeIdx];
    setVal("jsonBox", JSON.stringify(project, null, 2));
    setText("editTitle", "Trim & Text (" + sc.id + ")");
    setText("mediaTitle", "Media (" + sc.id + ")");
    setVal("trimDur", sc.dur);
    setText("durVal", sc.dur.toFixed(1) + "s");

    var spd = sc.speed || 1;
    setVal("speedSlider", spd);
    setText("speedVal", spd.toFixed(2) + "x");
    setText("spdTag", spd + "x");

    setVal("scAnim", sc.anim || "none");
    setVal("scTrans", sc.trans || "none");
    setVal("scText", sc.text || "");
    setVal("scSub", sc.sub || "");
    setVal("textPos", sc.textPos || "center");
    setVal("textColor", sc.textColor || "#ffffff");
    setVal("scParticles", sc.particles || "none");
    setVal("lutSelect", project.lut || "none");
    setVal("wmText", project.watermark || "@ANJANI");

    setText(
      "textTrackLbl",
      sc.text ? 'T  ' + sc.id + ': "' + sc.text + '"' : "T  + Edit Scene " + sc.id + " Text & Lyrics"
    );

    var track = document.getElementById("sceneTrack");
    if (track) {
      track.innerHTML =
        project.scenes
          .map(function (s, i) {
            var c1 = (s.bg && s.bg[0]) || "#1e1b4b";
            var c2 = (s.bg && s.bg[1]) || "#312e81";
            return (
              '<div class="sc-clip ' + (i === activeIdx ? "active" : "") + '"' +
              ' style="background:linear-gradient(135deg,' + c1 + "," + c2 + ')"' +
              ' onclick="jumpScene(' + i + ')">' +
              "<span>" + s.id + " • " + (s.speed || 1) + "x</span>" +
              "<span>" + s.dur.toFixed(1) + "s</span>" +
              "</div>"
            );
          })
          .join("") + '<div class="sc-add" onclick="addScene()">+</div>';
    }
    updateViralAnalysis();
  }

  window.jumpScene = function (i) {
    uiClick();
    activeIdx = i;
    currentTime = project.scenes[i].start + 0.02;
    setVal("seekBar", currentTime);
    syncMediaPlayback();
    syncEditorUI();
    renderFrame();
  };

  window.addScene = function () {
    playTone(620, 0.06);
    project.scenes.push({
      id: "S",
      dur: 5.0,
      speed: 1.0,
      anim: "parallax",
      trans: "flash",
      bg: ["#1e1b4b", "#4c1d95"],
      text: "NEW SCENE",
      sub: "Tap Trim to edit text",
      textPos: "center",
      textColor: "#ffffff",
      particles: "bokeh"
    });
    activeIdx = project.scenes.length - 1;
    syncEditorUI();
    renderFrame();
  };

  window.splitScene = function () {
    uiClick();
    var sc = project.scenes[activeIdx];
    if (sc.dur <= 1.4) {
      alert("Scene kam se kam 1.5s ka hona chahiye split karne ke liye.");
      return;
    }
    var localT = currentTime - sc.start;
    var cutPoint = localT > 0.6 && localT < sc.dur - 0.6 ? +localT.toFixed(1) : +(sc.dur / 2).toFixed(1);
    var secondHalf = safeClone(sc);
    secondHalf.dur = +(sc.dur - cutPoint).toFixed(1);
    sc.dur = cutPoint;

    project.scenes.splice(activeIdx + 1, 0, secondHalf);
    if (mediaStore[activeIdx]) {
      mediaStore[activeIdx + 1] = Object.assign({}, mediaStore[activeIdx]);
    }
    syncEditorUI();
    renderFrame();
  };

  window.duplicateScene = function () {
    uiClick();
    var copy = safeClone(project.scenes[activeIdx]);
    project.scenes.splice(activeIdx + 1, 0, copy);
    if (mediaStore[activeIdx]) {
      mediaStore[activeIdx + 1] = Object.assign({}, mediaStore[activeIdx]);
    }
    activeIdx++;
    syncEditorUI();
    renderFrame();
  };

  window.deleteScene = function () {
    uiClick();
    if (project.scenes.length <= 1) {
      alert("Project mein kam se kam 1 scene hona zaroori hai.");
      return;
    }
    project.scenes.splice(activeIdx, 1);
    delete mediaStore[activeIdx];
    activeIdx = Math.max(0, activeIdx - 1);
    currentTime = project.scenes[activeIdx].start;
    syncEditorUI();
    renderFrame();
  };

  window.updateSceneDur = function (val) {
    project.scenes[activeIdx].dur = +val;
    syncEditorUI();
    renderFrame();
  };

  window.updateSpeed = function (val) {
    project.scenes[activeIdx].speed = +val;
    syncMediaPlayback();
    syncEditorUI();
    renderFrame();
  };

  window.updateAnimTrans = function () {
    var a = document.getElementById("scAnim");
    var t = document.getElementById("scTrans");
    if (a) project.scenes[activeIdx].anim = a.value;
    if (t) project.scenes[activeIdx].trans = t.value;
    syncEditorUI();
    renderFrame();
  };

  window.updateTextStyle = function () {
    var p = document.getElementById("textPos");
    var c = document.getElementById("textColor");
    if (p) project.scenes[activeIdx].textPos = p.value;
    if (c) project.scenes[activeIdx].textColor = c.value;
    syncEditorUI();
    renderFrame();
  };

  window.seekTo = function (val) {
    currentTime = +val;
    if (audioEl && playing) {
      var offEl = document.getElementById("audioOffset");
      var offset = offEl ? +offEl.value || 0 : 0;
      audioEl.currentTime = offset + currentTime;
    }
    renderFrame();
  };

  function bindEl(id, evt, fn) {
    var el = document.getElementById(id);
    if (el) el[evt] = fn;
  }

  bindEl("scText", "oninput", function (e) {
    project.scenes[activeIdx].text = e.target.value;
    setVal("jsonBox", JSON.stringify(project, null, 2));
    renderFrame();
  });

  bindEl("scSub", "oninput", function (e) {
    project.scenes[activeIdx].sub = e.target.value;
    setVal("jsonBox", JSON.stringify(project, null, 2));
    renderFrame();
  });

  bindEl("scParticles", "onchange", function (e) {
    project.scenes[activeIdx].particles = e.target.value;
    renderFrame();
  });

  bindEl("lutSelect", "onchange", function (e) {
    project.lut = e.target.value;
    renderFrame();
  });

  bindEl("wmText", "oninput", function (e) {
    project.watermark = e.target.value;
    renderFrame();
  });

  ["brightness", "contrast", "vignette", "charScale", "charY", "chromaMode", "chromaSens"].forEach(function (id) {
    bindEl(id, "oninput", renderFrame);
    bindEl(id, "onchange", renderFrame);
  });

  function handleMediaUpload(file, slot) {
    if (!file) return;
    if (!mediaStore[activeIdx]) mediaStore[activeIdx] = {};
    var url = URL.createObjectURL(file);

    if (file.type.indexOf("video/") === 0) {
      var vid = document.createElement("video");
      vid.src = url;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.playbackRate = project.scenes[activeIdx].speed || 1;
      vid.onloadeddata = renderFrame;
      if (playing) vid.play().catch(function () {});
      mediaStore[activeIdx][slot] = vid;
    } else {
      var img = new Image();
      img.onload = renderFrame;
      img.src = url;
      mediaStore[activeIdx][slot] = img;
    }
  }

  bindEl("bgFile", "onchange", function (e) {
    handleMediaUpload(e.target.files[0], "bg");
  });
  bindEl("charFile", "onchange", function (e) {
    handleMediaUpload(e.target.files[0], "char");
  });

  bindEl("audioFile", "onchange", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    if (audioEl) audioEl.pause();
    audioEl = new Audio(URL.createObjectURL(file));
    var volEl = document.getElementById("audioVol");
    audioEl.volume = (volEl ? +volEl.value : 85) / 100;
    setText("audioTrackLbl", "🎵 Music: " + file.name);
    updateViralAnalysis();
  });

  bindEl("audioVol", "oninput", function (e) {
    if (audioEl) audioEl.volume = +e.target.value / 100;
  });

  window.toggleSynth = function () {
    uiClick();
    synthOn = !synthOn;
    setText("synthBtn", "Synth Beat: " + (synthOn ? "ON" : "OFF"));
    manageSynthLoop(playing);
    updateViralAnalysis();
  };

  window.togglePlay = function () {
    uiClick();
    playing = !playing;
    setText("playBtn", playing ? "⏸" : "▶");

    if (audioEl) {
      var volEl = document.getElementById("audioVol");
      audioEl.volume = (volEl ? +volEl.value : 85) / 100;
      if (playing) {
        var offEl = document.getElementById("audioOffset");
        audioEl.currentTime = (offEl ? +offEl.value || 0 : 0) + currentTime;
        audioEl.play().catch(function () {});
      } else {
        audioEl.pause();
      }
    }
    manageSynthLoop(playing);
    syncMediaPlayback();
  };

  window.exportVideo = function () {
    uiClick();
    if (!window.CodeReelEngine || !window.CodeReelEngine.exportCanvas) {
      alert("Engine load nahi hua—please check www/engine.js");
      return;
    }
    window.CodeReelEngine.exportCanvas(
      project.duration,
      projectFps,
      function () {
        currentTime = 0;
        playing = true;
        setText("playBtn", "⏸");
        syncMediaPlayback();
        setText("exportBtn", "REC...");
      },
      function () {
        playing = false;
        setText("playBtn", "▶");
        syncMediaPlayback();
        setText("exportBtn", "Export");
      }
    );
  };

  window.applyJSON = function () {
    uiClick();
    try {
      var box = document.getElementById("jsonBox");
      var parsed = JSON.parse(box ? box.value : "{}");
      if (!parsed.scenes || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
        throw new Error("JSON mein 'scenes' array hona zaroori hai.");
      }
      project = parsed;
      activeIdx = 0;
      currentTime = 0;
      syncEditorUI();
      window.closeDrawers();
      if (!playing) window.togglePlay();
    } catch (err) {
      alert("Invalid JSON: " + err.message);
    }
  };

  window.copyAIPrompt = function () {
    uiClick();
    var promptText =
      window.AI_PROMPT_TEMPLATE ||
      'Generate CodeReel JSON: {"title":"Reel","watermark":"@ANJANI","scenes":[{"id":"S1","dur":5,"speed":1,"anim":"parallax","trans":"flash","bg":["#111","#333"],"text":"HELLO","sub":"Sub","particles":"sakura"}]}';
    if (navigator.clipboard) navigator.clipboard.writeText(promptText);
    alert("AI Prompt copied!");
  };

  window.copyHashtags = function () {
    uiClick();
    var tags = window.VIRAL_HASHTAGS || "#reels #shorts #codereel #animeedit #viralreels";
    if (navigator.clipboard) navigator.clipboard.writeText(tags);
    alert("Trending Hashtags copied!");
  };

  function updateViralAnalysis() {
    var score = 74;
    if (project.duration >= 10 && project.duration <= 30) score += 10;
    if (project.scenes.length >= 3) score += 8;
    if (audioEl || synthOn) score += 5;
    if (project.scenes.some(function (s) { return s.trans && s.trans !== "none"; })) score += 2;
    score = Math.min(99, score);

    setText("viralScore", score + " / 100");
    setText(
      "viralTips",
      "Total Duration (" + project.duration.toFixed(1) + "s) aur " + project.scenes.length +
      " cuts Reels/Shorts retention ke liye strong hain. Best posting time (IST): 7:30 PM – 9:00 PM."
    );
  }

  function fallbackRender() {
    var cv = document.getElementById("cv");
    if (!cv) return 0;
   
