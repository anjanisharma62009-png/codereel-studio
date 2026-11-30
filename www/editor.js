(function (global) {
  "use strict";

  const P = global.CodeReelPresets;
  const E = global.CodeReelEngine;

  const RATIOS = [
    ["9:16", 540, 960],
    ["16:9", 960, 540],
    ["1:1", 720, 720],
    ["4:5", 576, 720]
  ];

  const canvas = document.getElementById("cv");
  const engine = E.createEngine({ canvas: canvas });

  let project = P.deepClone(P.PRESETS.sakura);
  let mediaStore = {};
  let activeIdx = 0;
  let playing = false;
  let currentTime = 0;
  let lastTs = 0;
  let ratioIdx = 0;
  let selectedRatio = "9:16";
  let resScale = 1.0;
  let synthEnabled = false;
  let hasAudioFile = false;
  let startupPlayed = false;

  function byId(id) {
    return document.getElementById(id);
  }

  function formatClock(sec) {
    const safe = Math.max(0, Number(sec) || 0);
    const mins = Math.floor(safe / 60);
    const secs = Math.floor(safe % 60);
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function recalculateTimeline() {
    let cursor = 0;
    for (let i = 0; i < project.scenes.length; i += 1) {
      const sc = project.scenes[i];
      sc.id = "S" + (i + 1);
      sc.dur = Math.max(0.5, Number(sc.dur) || 5);
      sc.start = Number(cursor.toFixed(2));
      sc.end = Number((cursor + sc.dur).toFixed(2));
      cursor = sc.end;
    }
    project.duration = cursor > 0 ? cursor : 5;
    byId("seekBar").max = project.duration;
  }

  function applyCanvasResolution() {
    const base = RATIOS[ratioIdx] || RATIOS[0];
    canvas.width = Math.round(base[1] * resScale);
    canvas.height = Math.round(base[2] * resScale);
    byId("ratioPill").textContent = base[0];
  }

  function computeViralScore() {
    let score = 74;
    if (project.duration >= 10 && project.duration <= 30) score += 10;
    if (project.scenes.length >= 3) score += 8;
    if (hasAudioFile || synthEnabled) score += 5;
    if (project.scenes.some(function (s) { return s.trans && s.trans !== "none"; })) score += 2;
    score = Math.min(99, score);

    byId("viralScore").textContent = score + " / 100";
    byId("viralTips").textContent =
      "Duration (" + project.duration.toFixed(1) + "s) aur " + project.scenes.length +
      " scenes short-form retention ke liye strong hain. First 3 seconds mein visual ya transition hook rakhein aur 7:30 PM – 9:00 PM IST par post karein.";
  }

  function renderSceneTrack() {
    const track = byId("sceneTrack");
    if (!track) return;

    const html = project.scenes.map(function (s, idx) {
      const c0 = (s.bg && s.bg[0]) || "#111827";
      const c1 = (s.bg && s.bg[1]) || "#1f2937";
      const activeClass = idx === activeIdx ? "active" : "";
      const spd = s.speed || 1;
      return (
        '<div class="sc-clip ' + activeClass + '" style="background:linear-gradient(135deg,' + c0 + "," + c1 + ')" onclick="jumpToScene(' + idx + ')">' +
        "<span>" + s.id + " • " + spd + "x</span>" +
        "<span>" + s.dur.toFixed(1) + "s</span>" +
        "</div>"
      );
    }).join("");

    track.innerHTML = html + '<div class="sc-add" onclick="addNewScene()">+</div>';
  }

  function syncEditorUI() {
    recalculateTimeline();
    if (activeIdx >= project.scenes.length) {
      activeIdx = Math.max(0, project.scenes.length - 1);
    }
    const sc = project.scenes[activeIdx];
    const spd = Number(sc.speed) || 1;

    byId("jsonBox").value = JSON.stringify(project, null, 2);
    byId("editTitle").textContent = "Trim & Text (" + sc.id + ")";
    byId("mediaTitle").textContent = "Media (" + sc.id + ")";
    byId("textTrackLbl").textContent = "T  + " + (sc.text ? sc.text : "Edit " + sc.id + " Text & Lyrics");

    byId("trimDur").value = sc.dur;
    byId("durVal").textContent = sc.dur.toFixed(1) + "s";

    byId("speedSlider").value = spd;
    byId("speedVal").textContent = spd.toFixed(2) + "x";
    byId("spdTag").textContent = spd + "x";

    byId("scAnim").value = sc.anim || "none";
    byId("scTrans").value = sc.trans || "none";
    byId("scText").value = sc.text || "";
    byId("scSub").value = sc.sub || "";
    byId("textPos").value = sc.textPos || "center";
    byId("textColor").value = sc.textColor || "#ffffff";
    byId("scParticles").value = sc.particles || "none";
    byId("wmText").value = project.watermark || "@ANJANI";

    renderSceneTrack();
    computeViralScore();
  }

  function populateHomePresets() {
    const strip = byId("homePresets");
    if (!strip || !P || !P.PRESETS) return;
    strip.innerHTML = Object.keys(P.PRESETS).map(function (key) {
      const item = P.PRESETS[key];
      return (
        '<div class="p-thumb" style="background:' + item.grad + '" onclick="loadPresetByKey(\'' + key + '\')">' +
        "<b>" + item.title + "</b>" +
        "<span>" + item.tag + "</span>" +
        "</div>"
      );
    }).join("");
  }

  // Navigation & Sheets
  global.openProjectSheet = function () {
    engine.playUiClick();
    byId("sheetBackdrop").classList.add("open");
  };

  global.closeProjectSheet = function () {
    byId("sheetBackdrop").classList.remove("open");
  };

  global.createNewProject = function () {
    engine.playUiClick();
    const foundIdx = RATIOS.findIndex(function (r) { return r[0] === selectedRatio; });
    ratioIdx = foundIdx >= 0 ? foundIdx : 0;
    resScale = Number(byId("newRes").value) || 1.0;
    const fps = byId("newFps").value || "60";
    byId("fpsPill").textContent = fps + "fps";
    applyCanvasResolution();

    project = P.deepClone(P.PRESETS.sakura);
    project.title = byId("newProjName").value.trim() || "New Viral Reel";
    const defaultAnim = byId("newAnim").value || "none";
    project.scenes.forEach(function (s) { s.anim = defaultAnim; });

    mediaStore = {};
    activeIdx = 0;
    currentTime = 0;
    global.closeProjectSheet();
    global.openEditor();
  };

  global.loadPresetByKey = function (key) {
    engine.playUiClick();
    const src = P.PRESETS[key];
    if (!src) return;
    project = P.deepClone(src);
    activeIdx = 0;
    currentTime = 0;
    global.openEditor();
  };

  global.openEditor = function () {
    engine.playUiClick();
    byId("homeScreen").classList.remove("active");
    byId("editorScreen").classList.add("active");
    syncEditorUI();
  };

  global.openEditorWithDrawer = function (drawerName) {
    global.openEditor();
    global.openDrawer(drawerName);
  };

  global.goHome = function () {
    engine.playUiClick();
    playing = false;
    byId("playBtn").textContent = "▶";
    engine.setSynthPlaying(false, false);
    engine.syncAudioPlayback(false, currentTime, 0, 0);
    global.closeDrawers();
    byId("editorScreen").classList.remove("active");
    byId("homeScreen").classList.add("active");
  };

  global.openDrawer = function (name) {
    engine.playUiClick();
    global.closeDrawers();
    const drawer = byId("drawer-" + name);
    if (drawer) drawer.classList.add("open");
    document.querySelectorAll(".tb-btn").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-d") === name);
    });
  };

  global.closeDrawers = function () {
    document.querySelectorAll(".drawer").forEach(function (d) {
      d.classList.remove("open");
    });
    document.querySelectorAll(".tb-btn").forEach(function (btn) {
      btn.classList.remove("active");
    });
  };

  global.cycleRatio = function () {
    engine.playUiClick();
    ratioIdx = (ratioIdx + 1) % RATIOS.length;
    applyCanvasResolution();
  };

  // Timeline & Clip Actions
  global.jumpToScene = function (idx) {
    engine.playUiClick();
    if (!project.scenes[idx]) return;
    activeIdx = idx;
    currentTime = project.scenes[idx].start + 0.02;
    byId("seekBar").value = currentTime;
    syncEditorUI();
  };

  global.addNewScene = function () {
    engine.playUiClick();
    project.scenes.push(P.makeScene({
      dur: 5,
      speed: 1.0,
      anim: "parallax",
      trans: "flash",
      bg: ["#1e1b4b", "#4c1d95"],
      text: "NEW SCENE",
      sub: "Tap to customize",
      particles: "bokeh"
    }));
    activeIdx = project.scenes.length - 1;
    syncEditorUI();
  };

  global.duplicateScene = function () {
    engine.playUiClick();
    const copy = P.deepClone(project.scenes[activeIdx]);
    project.scenes.splice(activeIdx + 1, 0, copy);
    activeIdx += 1;
    syncEditorUI();
  };

  global.splitScene = function () {
    engine.playUiClick();
    const sc = project.scenes[activeIdx];
    const localT = currentTime - sc.start;
    const cutPoint = localT > 0.6 && localT < sc.dur - 0.6 ? Number(localT.toFixed(1)) : Number((sc.dur / 2).toFixed(1));
    if (sc.dur <= 1.2) {
      alert("Scene split karne ke liye duration kam se kam 1.2s hona chahiye.");
      return;
    }
    const rightHalf = P.deepClone(sc);
    rightHalf.dur = Number((sc.dur - cutPoint).toFixed(1));
    sc.dur = cutPoint;
    project.scenes.splice(activeIdx + 1, 0, rightHalf);
    syncEditorUI();
  };

  global.deleteScene = function () {
    engine.playUiClick();
    if (project.scenes.length <= 1) {
      alert("Project mein kam se kam 1 scene rehna zaroori hai.");
      return;
    }
    project.scenes.splice(activeIdx, 1);
    activeIdx = Math.max(0, activeIdx - 1);
    currentTime = 0;
    syncEditorUI();
  };

  global.updateSceneDur = function (val) {
    project.scenes[activeIdx].dur = Number(val) || 1;
    syncEditorUI();
  };

  global.updateSpeed = function (val) {
    const spd = Number(val) || 1;
    project.scenes[activeIdx].speed = spd;
    const m = mediaStore[activeIdx];
    if (m && m.bg && m.bg.tagName === "VIDEO") m.bg.playbackRate = spd;
    if (m && m.char && m.char.tagName === "VIDEO") m.char.playbackRate = spd;
    syncEditorUI();
  };

  global.updateAnimTrans = function () {
    project.scenes[activeIdx].anim = byId("scAnim").value;
    project.scenes[activeIdx].trans = byId("scTrans").value;
    syncEditorUI();
  };

  global.updateTextStyle = function () {
    project.scenes[activeIdx].textPos = byId("textPos").value;
    project.scenes[activeIdx].textColor = byId("textColor").value;
  };

  global.seekTo = function (val) {
    currentTime = Number(val) || 0;
    byId("timeLbl").textContent = formatClock(currentTime) + " / " + formatClock(project.duration);
  };

  global.togglePlay = function () {
    engine.playUiClick();

    
