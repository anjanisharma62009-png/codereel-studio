window._lastError = "None";
window.onerror = function (m, u, l) { window._lastError = m + " (L" + l + ")"; };

setTimeout(function () {
  var sp = document.getElementById("splash");
  if (sp) { sp.classList.add("hide"); setTimeout(function () { sp.style.display = "none"; }, 350); }
}, 800);

function clone(o) { return JSON.parse(JSON.stringify(o)); }

var PRESETS = {
  sakura: {
    title: "Pastel Sakura 2D", grad: "linear-gradient(135deg,#ff9a9e,#fecfef)", watermark: "@ANJANI", lut: "pastel", blurBg: true, rgbSplit: false,
    scenes: [
      { id: "S1", dur: 3.5, speed: 1, anim: "breathing", ease: "easeInOut", trans: "flash", bg: ["#FFFDFE", "#FFD9E8"], text: "CODEREEL", sub: "Easy Pro Studio", kinetic: "pop", particles: "sakura" },
      { id: "S2", dur: 4.5, speed: 1, anim: "parallax", ease: "easeInOut", trans: "flash", bg: ["#FFFDFE", "#FFD4E5"], text: "SMOOTH MOTION", sub: "1-Tap Magic Edit", kinetic: "type", particles: "sakura" },
      { id: "S3", dur: 3.5, speed: 1, anim: "none", ease: "linear", trans: "fade", bg: ["#08080c", "#000000"], text: "@ANJANI", sub: "Follow for more", kinetic: "fade", particles: "none" }
    ]
  },
  impact: {
    title: "Anime Impact AMV", grad: "linear-gradient(135deg,#7c3aed,#ec4899)", watermark: "@ANJANI", lut: "cyber", blurBg: true, rgbSplit: true,
    scenes: [
      { id: "S1", dur: 3.0, speed: 1.25, anim: "zoom_in", ease: "bounce", trans: "impact", bg: ["#1e1b4b", "#701a75"], text: "AWAKEN", sub: "BASS REACTIVE", kinetic: "pop", particles: "embers" },
      { id: "S2", dur: 3.5, speed: 0.5, anim: "breathing", ease: "easeInOut", trans: "impact", bg: ["#0f172a", "#0284c7"], text: "SLOW-MO DROP", sub: "60 FPS ENGINE", kinetic: "pop", particles: "embers" },
      { id: "S3", dur: 3.0, speed: 1, anim: "none", ease: "linear", trans: "fade", bg: ["#050508", "#000000"], text: "@ANJANI", sub: "CodeReel V7", kinetic: "fade", particles: "none" }
    ]
  },
  lofi: {
    title: "Midnight Lo-Fi", grad: "linear-gradient(135deg,#0f172a,#3730a3)", watermark: "@ANJANI", lut: "moody", blurBg: true, rgbSplit: false,
    scenes: [
      { id: "S1", dur: 5.0, speed: 0.75, anim: "breathing", ease: "easeInOut", trans: "fade", bg: ["#090d16", "#1e1b4b"], text: "KUCH YAADEIN", sub: "Hamesha saath rehti hain...", kinetic: "type", particles: "bokeh" },
      { id: "S2", dur: 4.0, speed: 1, anim: "none", ease: "linear", trans: "fade", bg: ["#020617", "#000000"], text: "@ANJANI", sub: "Midnight Vibes", kinetic: "fade", particles: "bokeh" }
    ]
  }
};

var project = clone(PRESETS.sakura);
project.uid = "proj_" + Date.now();
var mediaStore = {}, magicTempMedia = null, playing = false, currentTime = 0, lastTs = 0, activeIdx = 0;
var audioEl = null, bassReactOn = true, lastExportBlob = null, lastExportName = "CodeReel_V7.webm";
var undoStack = [], redoStack = [], fbType = "bug";
var ratios = [["9:16", 540, 960], ["16:9", 960, 540], ["1:1", 720, 720], ["4:5", 576, 720]], rIdx = 0, selectedRatio = "9:16";
var cv = document.getElementById("cv"), ctx = cv.getContext("2d");
var parts = [];
for (var i = 0; i < 36; i++) parts.push({ x: Math.random() * 960, y: Math.random() * 960, r: 3 + Math.random() * 5, vx: -0.7 - Math.random() * 0.8, vy: 0.9 + Math.random() * 1.5, a: Math.random() * 6.28 });

var PLAY_SVG = '<svg class="ic-svg ic-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
var PAUSE_SVG = '<svg class="ic-svg ic-sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

/* UNDO / REDO & DRAFTS */
function pushHistory() {
  undoStack.push(JSON.stringify(project));
  if (undoStack.length > 15) undoStack.shift();
  redoStack = [];
}
function undo() {
  if (!undoStack.length) return;
  redoStack.push(JSON.stringify(project));
  project = JSON.parse(undoStack.pop());
  syncUI(); renderFrame();
}
function redo() {
  if (!redoStack.length) return;
  undoStack.push(JSON.stringify(project));
  project = JSON.parse(redoStack.pop());
  syncUI(); renderFrame();
}
function getDrafts() { try { return JSON.parse(localStorage.getItem("cr_v7_drafts") || "[]"); } catch (e) { return []; } }
function saveDraft() {
  try {
    if (!project.uid) project.uid = "proj_" + Date.now();
    var list = getDrafts().filter(function (d) { return d.uid !== project.uid; });
    list.unshift({ uid: project.uid, title: project.title || "Untitled", grad: project.grad || "linear-gradient(135deg,#0f172a,#1e293b)", data: clone(project) });
    localStorage.setItem("cr_v7_drafts", JSON.stringify(list.slice(0, 6)));
    var st = document.getElementById("saveStatus");
    if (st) { st.textContent = "Auto-Saved"; setTimeout(function () { st.textContent = "Saved"; }, 1000); }
  } catch (e) {}
}
function loadDraft(uid) {
  var f = getDrafts().filter(function (d) { return d.uid === uid; })[0];
  if (f) { project = clone(f.data); mediaStore = {}; activeIdx = 0; currentTime = 0; openEditor(); }
}
function removeDraft(e, uid) {
  e.stopPropagation();
  localStorage.setItem("cr_v7_drafts", JSON.stringify(getDrafts().filter(function (d) { return d.uid !== uid; })));
  renderHomeLists();
}

/* GUIDE & BUG/SUGGESTION SYSTEM */
var GUIDES = [
  { title: "1-Tap Magic Reel", desc: "Agar aapko editing mushkil lagti hai, toh Home screen par '1-Tap Magic Reel' dabayein—photo aur text daalte hi poora video apne aap ban jayega.", svg: '<svg class="ic-svg ic-lg" viewBox="0 0 24 24"><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/></svg>' },
  { title: "Bass-Reactive & Impact Frame", desc: "Audio mein MP3 gaana lagane par video bass ke hisab se bounce karega. Motion drawer mein 'Anime Impact Frame' se fight-style flash lagayein.", svg: '<svg class="ic-svg ic-lg" viewBox="0 0 24 24"><path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/></svg>' },
  { title: "Reels Safe-Zone & Auto-Lyrics", desc: "Upar Grid icon se check karein ki text Reels/Shorts buttons ke peeche toh nahi chhup raha. Text drawer mein poori shayari paste karke auto-scenes banayein.", svg: '<svg class="ic-svg ic-lg" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 15h18M15 3v18"/></svg>' },
  { title: "Report Bug & Give Suggestions", desc: "Koi dikkat aaye ya naya feature chahiye ho toh upar 'Report / Idea' button dabakar apna message bhej sakte hain.", svg: '<svg class="ic-svg ic-lg" viewBox="0 0 24 24"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' }
];
var gIdx = 0;
function openGuide(i) { gIdx = i || 0; renderGuide(); document.getElementById("guideModal").classList.add("open"); }
function closeGuide() { document.getElementById("guideModal").classList.remove("open"); try { localStorage.setItem("cr_v7_guided", "1"); } catch (e) {} }
function stepGuide(d) { gIdx += d; if (gIdx < 0) gIdx = 0; if (gIdx >= GUIDES.length) { closeGuide(); return; } renderGuide(); }
function renderGuide() {
  var g = GUIDES[gIdx];
  document.getElementById("gIcon").innerHTML = g.svg;
  document.getElementById("gStep").textContent = "STEP " + (gIdx + 1) + " OF " + GUIDES.length;
  document.getElementById("gTitle").textContent = g.title;
  document.getElementById("gDesc").textContent = g.desc;
  document.getElementById("gPrev").style.visibility = gIdx === 0 ? "hidden" : "visible";
  document.getElementById("gNext").textContent = gIdx === GUIDES.length - 1 ? "Got It" : "Next";
}

function openFeedback(type) { setFbType(type || "bug"); document.getElementById("fbModal").classList.add("open"); }
function setFbType(t) {
  fbType = t;
  document.getElementById("tabBug").classList.toggle("active", t === "bug");
  document.getElementById("tabIdea").classList.toggle("active", t === "idea");
}
function submitFeedback(mode) {
  var msg = document.getElementById("fbText").value.trim();
  if (!msg) { alert("Kripya apna message likhein."); return; }
  var usr = document.getElementById("fbUser").value.trim() || "User";
  var full = "[CodeReel V7 - " + (fbType === "bug" ? "BUG REPORT" : "SUGGESTION") + "]\nFrom: " + usr + "\nMessage: " + msg + "\nDiagnostics: Scenes=" + project.scenes.length + ", Res=" + cv.width + "x" + cv.height + ", Err=" + window._lastError;
  try {
    var logs = JSON.parse(localStorage.getItem("cr_v7_reports") || "[]");
    logs.unshift({ date: new Date().toLocaleString(), text: full });
    localStorage.setItem("cr_v7_reports", JSON.stringify(logs.slice(0, 20)));
  } catch (e) {}
  if (navigator.clipboard) navigator.clipboard.writeText(full);
  document.getElementById("fbText").value = "";
  document.getElementById("fbModal").classList.remove("open");
  if (mode === "wa") { window.open("https://wa.me/?text=" + encodeURIComponent(full), "_blank"); }
  else { alert("Report save aur copy ho gaya hai!"); }
}

/* 1-TAP MAGIC REEL WIZARD */
function openMagicModal() { magicTempMedia = null; document.getElementById("magicMediaLbl").childNodes[0].nodeValue = "Select Photo or Video (Optional)"; document.getElementById("magicModal").classList.add("open"); }
function setMagicFile(inp) {
  var f = inp.files && inp.files[0]; if (!f) return;
  var u = URL.createObjectURL(f);
  if (f.type.indexOf("video/") === 0) { var v = document.createElement("video"); v.src = u; v.loop = true; v.muted = true; v.playsInline = true; v.play(); magicTempMedia = v; }
  else { var im = new Image(); im.src = u; magicTempMedia = im; }
  document.getElementById("magicMediaLbl").childNodes[0].nodeValue = "Selected: " + f.name;
}
function buildMagicReel() {
  var txt = document.getElementById("magicLyrics").value;
  var vibe = document.getElementById("magicVibe").value;
  var scenes = window.CR_FX.lyricsToScenes(txt, vibe);
  project = {
    uid: "proj_" + Date.now(), title: "Magic Reel", grad: "linear-gradient(135deg,#0d9488,#4f46e5)",
    watermark: "@ANJANI", lut: vibe === "impact" ? "cyber" : vibe === "lofi" ? "moody" : "pastel",
    blurBg: true, rgbSplit: vibe === "impact", scenes: scenes
  };
  mediaStore = {};
  if (magicTempMedia) { for (var i = 0; i < scenes.length; i++) mediaStore[i] = { bg: magicTempMedia }; }
  activeIdx = 0; currentTime = 0;
  document.getElementById("magicModal").classList.remove("open");
  closeDrawers(); saveDraft(); openEditor();
  if (!playing) togglePlay();
}

/* CORE EDITOR */
function recalcTimes() {
  var t = 0;
  for (var i = 0; i < project.scenes.length; i++) {
    var s = project.scenes[i]; s.id = "S" + (i + 1); s.start = +t.toFixed(2);
    s.dur = Math.max(1, +(s.dur || 4)); s.end = +(t + s.dur).toFixed(2); t = s.end;
  }
  project.duration = t || 4;
  document.getElementById("seekBar").max = project.duration;
}
function fmt(s) { var m = Math.floor(s / 60), sc = Math.floor(s % 60); return (m < 10 ? "0" : "") + m + ":" + (sc < 10 ? "0" : "") + sc; }

function renderHomeLists() {
  var drafts = getDrafts(), dSec = document.getElementById("recentDraftsSec"), dBox = document.getElementById("recentDrafts");
  if (drafts.length) {
    dSec.style.display = "block";
    dBox.innerHTML = drafts.map(function (d) {
      return '<div class="p-card tap" style="background:' + d.grad + '" onclick="loadDraft(\'' + d.uid + '\')"><button class="del-draft" onclick="removeDraft(event,\'' + d.uid + '\')">×</button><b>' + d.title + '</b><span>' + d.data.scenes.length + ' Scenes</span></div>';
    }).join("");
  } else { dSec.style.display = "none"; }

  var pBox = document.getElementById("homePresets"), html = "", keys = Object.keys(PRESETS);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i], p = PRESETS[k];
    html += '<div class="p-card tap" style="background:' + p.grad + '" onclick="loadPresetAndOpen(\'' + k + '\')"><b>' + p.title + '</b><span>' + p.scenes.length + ' Scenes</span></div>';
  }
  pBox.innerHTML = html;
}

function openProjectSheet() { document.getElementById("sheetBackdrop").classList.add("open"); }
function closeProjectSheet() { document.getElementById("sheetBackdrop").classList.remove("open"); }
function pickRatio(el) {
  document.querySelectorAll("#ratioBoxes .r-chip").forEach(function (b) { b.classList.remove("active"); });
  el.classList.add("active"); selectedRatio = el.getAttribute("data-r");
}
function applyRatio() { var b = ratios[rIdx]; cv.width = b[1]; cv.height = b[2]; document.getElementById("ratioPill").textContent = b[0]; }
function cycleRatio() { rIdx = (rIdx + 1) % ratios.length; applyRatio(); renderFrame(); }
function toggleSafeZone() {
  var sz = document.getElementById("safeZone"), btn = document.getElementById("szBtn");
  sz.classList.toggle("on"); btn.classList.toggle("on");
}

function createNewProject() {
  for (var i = 0; i < ratios.length; i++) if (ratios[i][0] === selectedRatio) rIdx = i;
  project = clone(PRESETS.sakura); project.uid = "proj_" + Date.now();
  project.title = document.getElementById("newProjName").value || "My Reel";
  mediaStore = {}; activeIdx = 0; currentTime = 0; undoStack = []; redoStack = [];
  applyRatio(); closeProjectSheet(); saveDraft(); openEditor();
}
function loadPresetAndOpen(k) {
  project = clone(PRESETS[k]); project.uid = "proj_" + Date.now();
  mediaStore = {}; activeIdx = 0; currentTime = 0; undoStack = []; redoStack = [];
  saveDraft(); openEditor();
}
function openEditor() { document.getElementById("homeScreen").classList.remove("active"); document.getElementById("editorScreen").classList.add("active"); syncUI(); renderFrame(); }
function openEditorWithDrawer(d) { openEditor(); openDrawer(d); }
function goHome() {
  playing = false; document.getElementById("playBtn").innerHTML = PLAY_SVG;
  if (audioEl) audioEl.pause(); closeDrawers(); saveDraft(); renderHomeLists();
  document.getElementById("editorScreen").classList.remove("active"); document.getElementById("homeScreen").classList.add("active");
}
function openDrawer(name) {
  closeDrawers(); var d = document.getElementById("drawer-" + name); if (d) d.classList.add("open");
  document.querySelectorAll(".tb-item").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-d") === name); });
}
function closeDrawers() {
  document.querySelectorAll(".drawer").forEach(function (d) { d.classList.remove("open"); });
  document.querySelectorAll(".tb-item").forEach(function (b) { b.classList.remove("active"); });
}

function syncUI() {
  recalcTimes(); if (activeIdx >= project.scenes.length) activeIdx = project.scenes.length - 1;
  var sc = project.scenes[activeIdx];
  document.getElementById("jsonBox").value = window.CR_FX.encodeDNA(project);
  document.getElementById("editTitle").textContent = "Trim Scene (" + sc.id + ")";
  document.getElementById("trimDur").value = sc.dur; document.getElementById("durVal").textContent = sc.dur.toFixed(1) + "s";
  document.getElementById("speedSlider").value = sc.speed || 1; document.getElementById("speedVal").textContent = (sc.speed || 1).toFixed(2) + "x";
  document.getElementById("scAnim").value = sc.anim || "breathing";
  document.getElementById("scEase").value = sc.ease || "easeInOut";
  document.getElementById("scTrans").value = sc.trans || "flash";
  document.getElementById("scText").value = sc.text || ""; document.getElementById("scSub").value = sc.sub || "";
  document.getElementById("scKinetic").value = sc.kinetic || "pop";
  document.getElementById("scParticles").value = sc.particles || "none";
  document.getElementById("lutSelect").value = project.lut || "none";
  document.getElementById("wmText").value = project.watermark || "@ANJANI";
  document.getElementById("blurBgBtn").textContent = "Blur BG Fill: " + (project.blurBg !== false ? "ON" : "OFF");
  document.getElementById("rgbBtn").textContent = "RGB Chromatic Glitch: " + (project.rgbSplit ? "ON" : "OFF");

  var html = "";
  for (var i = 0; i < project.scenes.length; i++) {
    var s = project.scenes[i];
    html += '<div class="sc-block tap ' + (i === activeIdx ? "active" : "") + '" style="background:linear-gradient(135deg,' + s.bg[0] + "," + s.bg[1] + ')" onclick="jumpScene(' + i + ')"><span>' + s.id + " • " + (s.speed || 1) + 'x</span><span>' + s.dur.toFixed(1) + "s</span></div>";
  }
  html += '<div class="add-block tap" onclick="addScene()"><svg class="ic-svg" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></div>';
  document.getElementById("sceneTrack").innerHTML = html;
}

function jumpScene(i) { activeIdx = i; currentTime = project.scenes[i].start + 0.02; document.getElementById("seekBar").value = currentTime; syncUI(); renderFrame(); }
function addScene() { pushHistory(); project.scenes.push({ id: "S", dur: 4, speed: 1, anim: "breathing", ease: "easeInOut", trans: "flash", bg: ["#1e1b4b", "#4c1d95"], text: "NEW SCENE", sub: "", kinetic: "pop", particles: "bokeh" }); activeIdx = project.scenes.length - 1; syncUI(); saveDraft(); renderFrame(); }
function splitScene() {
  var sc = project.scenes[activeIdx]; if (sc.dur <= 1.4) { alert("Scene kam se kam 1.5s ka hona chahiye."); return; }
  pushHistory();
  var cut = +(sc.dur / 2).toFixed(1), p2 = clone(sc); p2.dur = +(sc.dur - cut).toFixed(1); sc.dur = cut;
  project.scenes.splice(activeIdx + 1, 0, p2); syncUI(); saveDraft(); renderFrame();
}
function duplicateScene() { pushHistory(); project.scenes.splice(activeIdx + 1, 0, clone(project.scenes[activeIdx])); activeIdx++; syncUI(); saveDraft(); renderFrame(); }
function deleteScene() { if (project.scenes.length <= 1) return; pushHistory(); project.scenes.splice(activeIdx, 1); activeIdx = Math.max(0, activeIdx - 1); currentTime = project.scenes[activeIdx].start; syncUI(); saveDraft(); renderFrame(); }
function updateSceneDur(v) { pushHistory(); project.scenes[activeIdx].dur = +v; syncUI(); saveDraft(); renderFrame(); }
function updateSpeed(v) { pushHistory(); project.scenes[activeIdx].speed = +v; syncUI(); saveDraft(); renderFrame(); }
function updateAnimTrans() {
  pushHistory();
  project.scenes[activeIdx].anim = document.getElementById("scAnim").value;
  project.scenes[activeIdx].ease = document.getElementById("scEase").value;
  project.scenes[activeIdx].trans = document.getElementById("scTrans").value;
  syncUI(); saveDraft(); renderFrame();
}
function updateSceneText() {
  project.scenes[activeIdx].text = document.getElementById("scText").value;
  project.scenes[activeIdx].sub = document.getElementById("scSub").value;
  project.scenes[activeIdx].kinetic = document.getElementById("scKinetic").value;
  saveDraft(); renderFrame();
}
function updateFX() {
  project.lut = document.getElementById("lutSelect").value;
  project.scenes[activeIdx].particles = document.getElementById("scParticles").value;
  project.watermark = document.getElementById("wmText").value;
  saveDraft(); renderFrame();
}
function toggleBlurBg() { project.blurBg = !(project.blurBg !== false); syncUI(); saveDraft(); renderFrame(); }
function toggleRgbSplit() { project.rgbSplit = !project.rgbSplit; syncUI(); saveDraft(); renderFrame(); }
function toggleBassReact() { bassReactOn = !bassReactOn; document.getElementById("bassBtn").textContent = "Bass React: " + (bassReactOn ? "ON" : "OFF"); document.getElementById("beatBadge").textContent = bassReactOn ? "BASS: AUTO" : "BASS: OFF"; }
function seekTo(v) { currentTime = +v; renderFrame(); }

function uploadMedia(inp, slot) {
  var f = inp.files && inp.files[0]; if (!f) return;
  if (!mediaStore[activeIdx]) mediaStore[activeIdx] = {};
  var u = URL.createObjectURL(f);
  if (f.type.indexOf("video/") === 0) { var v = document.createElement("video"); v.src = u; v.loop = true; v.muted = true; v.playsInline = true; v.play(); mediaStore[activeIdx][slot] = v; }
  else { var im = new Image(); im.onload = renderFrame; im.src = u; mediaStore[activeIdx][slot] = im; }
}
function uploadAudio(inp) {
  var f = inp.files && inp.files[0]; if (!f) return;
  if (audioEl) audioEl.pause();
  audioEl = new Audio(URL.createObjectURL(f));
  document.getElementById("audioTrackLbl").textContent = "Audio: " + f.name;
}
function setAudioVol(v) { if (audioEl) audioEl.volume = +v / 100; }

function togglePlay() {
  playing = !playing; document.getElementById("playBtn").innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
       
