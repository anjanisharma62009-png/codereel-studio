// ============================================================================
// CodeReel Studio V5 Pro — Timeline, Audio & UI Controller (File 5 of 5)
// ============================================================================

(function () {
  // ---------------- STATE ----------------
  let project = window.cloneObj(window.CODEREEL_PRESETS.sakura);
  let mediaStore = {}; // { sceneIdx: { bg: HTMLImageElement|HTMLVideoElement, char: ... } }
  let playing = false;
  let currentTime = 0;
  let lastTs = 0;
  let activeIdx = 0;

  // Audio & Synth State
  let audioEl = null;
  let synthOn = false;
  let synthTimer = null;
  let actx = null;

  // Canvas & Project Settings
  const ratios = [
    ["9:16", 540, 960],
    ["16:9", 960, 540],
    ["1:1", 720, 720],
    ["4:5", 576, 720]
  ];
  let rIdx = 0;
  let selectedRatio = "9:16";
  let resScale = 1;
  let projectFps = 60;

  // ---------------- WEB AUDIO SOUND ENGINE ----------------
  function playTone(freq, dur = 0.08, type = "sine", vol = 0.05) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!actx) actx = new AudioCtx();
      if (actx.state === "suspended") actx.resume();

      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, actx.currentTime);
      gain.gain.setValueAtTime(vol, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + dur);

      osc.connect(gain);
      gain.connect(actx.destination);
      osc.start();
      osc.stop(actx.currentTime + dur);
    } catch (e) {}
  }

  function uiClick() {
    playTone(520, 0.045, "triangle", 0.04);
  }

  function manageSynthLoop(shouldPlay) {
    clearInterval(synthTimer);
    if (!shouldPlay || !synthOn) return;

    let step = 0;
    const notes = [220.0, 261.63, 329.63, 293.66];
    synthTimer = setInterval(() => {
      playTone(notes[step % notes.length], 0.32, "sine", 0.055);
      if (step % 2 === 0) playTone(82.41, 0.14, "triangle", 0.09);
      step++;
    }, 500);
  }

  // ---------------- TIMELINE & PROJECT CALCULATIONS ----------------
  function recalcTimes() {
    let t = 0;
    for (let i = 0; i < project.scenes.length; i++) {
      const s = project.scenes[i];
      s.id = "S" + (i + 1);
      s.start = +t.toFixed(2);
      const dur = Math.max(1, +(s.dur || 5));
      s.dur = dur;
      s.end = +(t + dur).toFixed(2);
      t = s.end;
    }
    project.duration = t || 5;
    const seekBar = document.getElementById("seekBar");
    if (seekBar) seekBar.max = project.duration;
  }

  function formatTime(sec) {
    const s = Math.max(0, sec || 0);
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function syncMediaPlayback() {
    Object.keys(mediaStore).forEach((key) => {
      const idx = +key;
      const m = mediaStore[idx];
      if (!m) return;
      const spd = (project.scenes[idx] && project.scenes[idx].speed) || 1;
      ["bg", "char"].forEach((slot) => {
        const el = m[slot];
        if (el && el.tagName === "VIDEO") {
          el.playbackRate = spd;
          if (playing && idx === activeIdx) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        }
      });
    });
  }

  // ---------------- HOME DASHBOARD INIT ----------------
  function initHomePresets() {
    const container = document.getElementById("homePresets");
    if (!container || !window.CODEREEL_PRESETS) return;

    container.innerHTML = Object.keys(window.CODEREEL_PRESETS)
      .map((key) => {
        const p = window.CODEREEL_PRESETS[key];
        const totalDur = p.scenes.reduce((acc, s) => acc + (s.dur || 5), 0);
        return `
          <div class="p-thumb" style="background:${p.grad}" onclick="loadPresetAndOpen('${key}')">
            <b>${p.title}</b>
            <span>${totalDur.toFixed(0)}s • ${p.scenes.length} Scenes</span>
          </div>
        `;
      })
      .join("");
  }

  // ---------------- NAVIGATION & SHEETS ----------------
  window.openProjectSheet = function () {
    uiClick();
    document.getElementById("sheetBackdrop").classList.add("open");
  };

  window.closeProjectSheet = function () {
    document.getElementById("sheetBackdrop").classList.remove("open");
  };

  document.querySelectorAll("#ratioBoxes .r-box").forEach((box) => {
    box.onclick = function () {
      uiClick();
      document.querySelectorAll("#ratioBoxes .r-box").forEach((b) => b.classList.remove("active"));
      box.classList.add("active");
      selectedRatio = box.dataset.r;
    };
  });

  function applyCanvasDimensions() {
    const cv = window.CodeReelEngine.canvas;
    const base = ratios[rIdx];
    cv.width = Math.round(base[1] * resScale);
    cv.height = Math.round(base[2] * resScale);
    document.getElementById("ratioPill").textContent = base[0];
    document.getElementById("fpsPill").textContent = `${projectFps}fps`;
  }

  window.cycleRatio = function () {
    uiClick();
    rIdx = (rIdx + 1) % ratios.length;
    applyCanvasDimensions();
    renderFrame();
  };

  window.createNewProject = function () {
    playTone(640, 0.08);
    const idx = ratios.findIndex((r) => r[0] === selectedRatio);
    rIdx = idx >= 0 ? idx : 0;
    resScale = +(document.getElementById("newRes").value || 1);
    projectFps = +(document.getElementById("newFps").value || 60);

    project = window.cloneObj(window.CODEREEL_PRESETS.sakura);
    project.title = document.getElementById("newProjName").value.trim() || "New Viral Reel";
    const defaultAnim = document.getElementById("newAnim").value;
    project.scenes.forEach((s) => {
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
    if (!window.CODEREEL_PRESETS[key]) return;
    project = window.cloneObj(window.CODEREEL_PRESETS[key]);
    mediaStore = {};
    activeIdx = 0;
    currentTime = 0;
    window.openEditor();
  };

  window.openEditor = function () {
    document.getElementById("homeScreen").classList.remove("active");
    document.getElementById("editorScreen").classList.add("active");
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
    document.getElementById("playBtn").textContent = "▶";
    if (audioEl) audioEl.pause();
    manageSynthLoop(false);
    syncMediaPlayback();
    window.closeDrawers();

    document.getElementById("editorScreen").classList.remove("active");
    document.getElementById("homeScreen").classList.add("active");
  };

  // ---------------- DRAWERS ----------------
  window.openDrawer = function (name) {
    uiClick();
    window.closeDrawers();
    const drawer = document.getElementById("drawer-" + name);
    if (drawer) drawer.classList.add("open");
    document.querySelectorAll(".tb-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.d === name);
    });
    if (name === "viral") updateViralAnalysis();
  };

  window.closeDrawers = function () {
    document.querySelectorAll(".drawer").forEach((d) => d.classList.remove("open"));
    document.querySelectorAll(".tb-btn").forEach((b) => b.classList.remove("active"));
  };

  // ---------------- SYNC UI WITH PROJECT ----------------
  function syncEditorUI() {
    recalcTimes();
    if (activeIdx >= project.scenes.length) activeIdx = project.scenes.length - 1;
    if (activeIdx < 0) activeIdx = 0;

    const sc = project.scenes[activeIdx];
    document.getElementById("jsonBox").value = JSON.stringify(project, null, 2);
    document.getElementById("editTitle").textContent = `Trim & Text (${sc.id})`;
    document.getElementById("mediaTitle").textContent = `Media (${sc.id})`;
    document.getElementById("trimDur").value = sc.dur;
    document.getElementById("durVal").textContent = `${sc.dur.toFixed(1)}s`;

    const spd = sc.speed || 1;
    document.getElementById("speedSlider").value = spd;
    document.getElementById("speedVal").textContent = `${spd.toFixed(2)}x`;
    document.getElementById("spdTag").textContent = `${spd}x`;

    document.getElementById("scAnim").value = sc.anim || "none";
    document.getElementById("scTrans").value = sc.trans || "none";
    document.getElementById("scText").value = sc.text || "";
    document.getElementById("scSub").value = sc.sub || "";
    document.getElementById("textPos").value = sc.textPos || "center";
    document.getElementById("textColor").value = sc.textColor || "#ffffff";
    document.getElementById("scParticles").value = sc.particles || "none";
    document.getElementById("lutSelect").value = project.lut || "none";
    document.getElementById("wmText").value = project.watermark || "@ANJANI";

    document.getElementById("textTrackLbl").textContent = sc.text
      ? `T  ${sc.id}: "${sc.text}"`
      : `T  + Edit Scene ${sc.id} Text & Lyrics`;

    // Render Scene Track Clips
    const track = document.getElementById("sceneTrack");
    track.innerHTML =
      project.scenes
        .map((s, i) => {
          const c1 = (s.bg && s.bg[0]) || "#1e1b4b";
          const c2 = (s.bg && s.bg[1]) || "#312e81";
          return `
            <div class="sc-clip ${i === activeIdx ? "active" : ""}"
                 style="background:linear-gradient(135deg,${c1},${c2})"
                 onclick="jumpScene(${i})">
              <span>${s.id} • ${s.speed || 1}x</span>
              <span>${s.dur.toFixed(1)}s</span>
            </div>
          `;
        })
        .join("") + `<div class="sc-add" onclick="addScene()">+</div>`;

    updateViralAnalysis();
  }

  // ---------------- TIMELINE ACTIONS (SPLIT, TRIM, COPY, DELETE) ----------------
  window.jumpScene = function (i) {
    uiClick();
    activeIdx = i;
    currentTime = project.scenes[i].start + 0.02;
    document.getElementById("seekBar").value = currentTime;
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
    const sc = project.scenes[activeIdx];
    if (sc.dur <= 1.4) {
      alert("Scene kam se kam 1.5s ka hona chahiye split karne ke liye.");
      return;
    }
    const localT = currentTime - sc.start;
    const cutPoint =
      localT > 0.6 && localT < sc.dur - 0.6
        ? +localT.toFixed(1)
        : +(sc.dur / 2).toFixed(1);

    const secondHalf = window.cloneObj(sc);
    secondHalf.dur = +(sc.dur - cutPoint).toFixed(1);
    sc.dur = cutPoint;

    project.scenes.splice(activeIdx + 1, 0, secondHalf);
    if (mediaStore[activeIdx]) {
      mediaStore[activeIdx + 1] = { ...mediaStore[activeIdx] };
    }
    syncEditorUI();
    renderFrame();
  };

  window.duplicateScene = function () {
    uiClick();
    const copy = window.cloneObj(project.scenes[activeIdx]);
    project.scenes.splice(activeIdx + 1, 0, copy);
    if (mediaStore[activeIdx]) {
      mediaStore[activeIdx + 1] = { ...mediaStore[activeIdx] };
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
    const spd = +val;
    project.scenes[activeIdx].speed = spd;
    syncMediaPlayback();
    syncEditorUI();
    renderFrame();
  };

  window.updateAnimTrans = function () {
    project.scenes[activeIdx].anim = document.getElementById("scAnim").value;
    project.scenes[activeIdx].trans = document.getElementById("scTrans").value;
    syncEditorUI();
    renderFrame();
  };

  window.updateTextStyle = function () {
    project.scenes[activeIdx].textPos = document.getElementById("textPos").value;
    project.scenes[activeIdx].textColor = document.getElementById("textColor").value;
    syncEditorUI();
    renderFrame();
  };

  window.seekTo = function (val) {
    currentTime = +val;
    if (audioEl && playing) {
      const offset = +(document.getElementById("audioOffset").value || 0);
      audioEl.currentTime = offset + currentTime;
    }
    renderFrame();
  };

  // ---------------- LIVE INPUT BINDINGS ----------------
  document.getElementById("scText").oninput = function (e) {
    project.scenes[activeIdx].text = e.target.value;
    document.getElementById("jsonBox").value = JSON.stringify(project, null, 2);
    renderFrame();
  };

  document.getElementById("scSub").oninput = function (e) {
    project.scenes[activeIdx].sub = e.target.value;
    document.getElementById("jsonBox").value = JSON.stringify(project, null, 2);
    renderFrame();
  };

  document.getElementById("scParticles").onchange = function (e) {
    project.scenes[activeIdx].particles = e.target.value;
    renderFrame();
  };

  document.getElementById("lutSelect").onchange = function (e) {
    project.lut = e.target.value;
    renderFrame();
  };

  document.getElementById("wmText").oninput = function (e) {
    project.watermark = e.target.value;
    renderFrame();
  };

  ["brightness", "contrast", "vignette", "charScale", "charY", "chromaMode", "chromaSens"].forEach(
    (id) => {
      const el = document.getElementById(id);
      if (el) {
        el.oninput = renderFrame;
        el.onchange = renderFrame;
      }
    }
  );

  // ---------------- MEDIA & AUDIO UPLOADS ----------------
  function handleMediaUpload(file, slot) {
    if (!file) return;
    if (!mediaStore[activeIdx]) mediaStore[activeIdx] = {};
    const url = URL.createObjectURL(file);

    if (file.type.startsWith("video/")) {
      const vid = document.createElement("video");
      vid.src = url;
      vid.loop = true;
      vid.muted = true;
      vid.playsInline = true;
      vid.playbackRate = project.scenes[activeIdx].speed || 1;
      vid.onloadeddata = () => renderFrame();
      if (playing) vid.play().catch(() => {});
      mediaStore[activeIdx][slot] = vid;
    } else {
      const img = new Image();
      img.onload = () => renderFrame();
      img.src = url;
      mediaStore[activeIdx][slot] = img;
    }
  }

  document.getElementById("bgFile").onchange = (e) => handleMediaUpload(e.target.files[0], "bg");
  document.getElementById("charFile").onchange = (e) => handleMediaUpload(e.target.files[0], "char");

  document.getElementById("audioFile").onchange = function (e) {
    const file = e.target.files[0];
    if (!file) return;
    if (audioEl) audioEl.pause();
    audioEl = new Audio(URL.createObjectURL(file));
    audioEl.volume = +(document.getElementById("audioVol").value || 85) / 100;
    document.getElementById("audioTrackLbl").textContent = `🎵 Music: ${file.name}`;
    updateViralAnalysis();
  };

  document.getElementById("audioVol").oninput = function (e) {
    if (audioEl) audioEl.volume = +e.target.value / 100;
  };

  window.toggleSynth = function () {
    uiClick();
    synthOn = !synthOn;
    document.getElementById("synthBtn").textContent = `Synth Beat: ${synthOn ? "ON" : "OFF"}`;
    manageSynthLoop(playing);
    updateViralAnalysis();
  };

  // ---------------- PLAYBACK & EXPORT ----------------
  window.togglePlay = function () {
    uiClick();
    playing = !playing;
    document.getElementById("playBtn").textContent = playing ? "⏸" : "▶";

    if (audioEl) {
      audioEl.volume = +(document.getElementById("audioVol").value || 85) / 100;
      if (playing) {
        const offset = +(document.getElementById("audioOffset").value || 0);
        audioEl.currentTime = offset + currentTime;
        audioEl.play().catch(() => {});
      } else {
        audioEl.pause();
      }
    }

    manageSynthLoop(playing);
    syncMediaPlayback();
  };

  window.exportVideo = function () {
    uiClick();
    const btn = document.getElementById("exportBtn");
    window.CodeReelEngine.exportCanvas(
      project.duration,
      projectFps,
      () => {
        currentTime = 0;
        playing = true;
        document.getElementById("playBtn").textContent = "⏸";
        syncMediaPlayback();
        btn.textContent = "REC...";
      },
      () => {
        playing = false;
        document.getElementById("playBtn").textContent = "▶";
        syncMediaPlayback();
        btn.textContent = "Export";
      }
    );
  };

  // ---------------- JSON SWAPPER & VIRAL ANALYZER ----------------
  window.applyJSON = function () {
    uiClick();
    try {
      const parsed = JSON.parse(document.getElementById("jsonBox").value);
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
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.AI_PROMPT_TEMPLATE);
    }
    alert("AI Prompt copied! Kisi bhi AI mein paste karke JSON code generate karein.");
  };

  window.copyHashtags = function () {
    uiClick();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.VIRAL_HASHTAGS);
    }
    alert("Trending Hashtags copied!");
  };

  function updateViralAnalysis() {
    let score = 74;
    if (project.duration >= 10 && project.duration <= 30) score += 10;
    if (project.scenes.length >= 3) score += 8;
    if (audioEl || synthOn) score += 5;
    if (project.scenes.some((s) => s.trans && s.trans !== "none")) score += 2;
    score = Math.min(99, score);

    const scoreEl = document.getElementById("viralScore");
    const tipsEl = document.getElementById("viralTips");
    if (scoreEl) scoreEl.textContent = `${score} / 100`;
    if (tipsEl) {
      tipsEl.textContent =
        `Total Duration (${project.duration.toFixed(1)}s) aur ${project.scenes.length} cuts Reels/Shorts retention ke liye strong hain. ` +
        `First 2 seconds mein Flash/Zoom transition aur trending audio lagayein. Best posting time (IST): 7:30 PM – 9:00 PM.`;
    }
  }

  // ---------------- MAIN RENDER LOOP ----------------
  function renderFrame() {
    const renderedSceneIdx = window.CodeReelEngine.render(
      project,
      mediaStore,
      currentTime,
      playing
    );
    if (playing && renderedSceneIdx !== activeIdx) {
      activeIdx = renderedSceneIdx;
      syncMediaPlayback();
      syncEditorUI();
    }
  }

  function mainLoop(ts) {
    if (playing) {
      const dt = lastTs ? (ts - lastTs) / 1000 : 0;
      currentTime += dt;
      if (currentTime >= project.duration) {
        currentTime = 0;
        if (audioEl) {
          audioEl.currentTime = +(document.getElementById("audioOffset").value || 0);
        }
      }
      const seekBar = document.getElementById("seekBar");
      if (seekBar) seekBar.value = current
