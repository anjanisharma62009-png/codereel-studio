setTimeout(function () {
  var sp = document.getElementById("splash");
  if (sp) { sp.classList.add("hide"); setTimeout(function () { sp.style.display = "none"; }, 350); }
}, 750);

function clone(o) { return JSON.parse(JSON.stringify(o)); }

var MOODS = {
  shayari: { title: "Sad Shayari", grad: "linear-gradient(135deg,#0f172a,#3730a3)", watermark: "@ANJANI", lut: "moody", scenes: [{ id: "S1", dur: 4.5, speed: 0.75, anim: "breathing", trans: "fade", bg: ["#090d16", "#1e1b4b"], text: "KUCH YAADEIN", sub: "Hamesha saath rehti hain...", particles: "bokeh" }, { id: "S2", dur: 4, speed: 1, anim: "none", trans: "fade", bg: ["#020617", "#000000"], text: "@ANJANI", sub: "", particles: "none" }] },
  anime: { title: "Anime Fight", grad: "linear-gradient(135deg,#7c3aed,#ec4899)", watermark: "@ANJANI", lut: "cyber", scenes: [{ id: "S1", dur: 3, speed: 1.25, anim: "zoom_in", trans: "impact", bg: ["#1e1b4b", "#701a75"], text: "AWAKEN", sub: "NEXT LEVEL", particles: "embers" }, { id: "S2", dur: 3.5, speed: 0.5, anim: "breathing", trans: "impact", bg: ["#0f172a", "#0284c7"], text: "SLOW-MO DROP", sub: "", particles: "embers" }] },
  pastel: { title: "Pastel Aesthetic", grad: "linear-gradient(135deg,#ff9a9e,#fecfef)", watermark: "@ANJANI", lut: "pastel", scenes: [{ id: "S1", dur: 4, speed: 1, anim: "breathing", trans: "flash", bg: ["#FFFDFE", "#FFD9E8"], text: "AESTHETIC", sub: "Soft Vibes", particles: "sakura" }, { id: "S2", dur: 4, speed: 1, anim: "none", trans: "fade", bg: ["#08080c", "#000000"], text: "@ANJANI", sub: "", particles: "none" }] }
};

var I18N = {
  en: { cloneBadge: "AI REFERENCE CLONER", cloneTitle: "Clone Any Reference Video", cloneDesc: "Upload Instagram video—app detects cuts, gives AI prompts & auto-edits", autoPhotoTitle: "Auto-Fit Photos", autoPhotoDesc: "Pick photos, beat edit ready", newProjTitle: "Blank Studio", newProjDesc: "Edit manually", draftsSec: "Saved Drafts", tplSec: "1-Click Mood Templates", splitBtn: "Split", tbMedia: "Media", tbText: "Text", tbAudio: "Music", tbSpeed: "Speed", tbStyle: "Style" },
  hi: { cloneBadge: "REFERENCE VIDEO CLONER", cloneTitle: "Instagram Video Clone Karein", cloneDesc: "Video daalein—app cuts pakad kar AI prompts dega aur edit kar dega", autoPhotoTitle: "Photo Se Video", autoPhotoDesc: "Photos chunein, auto edit ready", newProjTitle: "Naya Project", newProjDesc: "Khud se edit karein", draftsSec: "Save Kiye Drafts", tplSec: "1-Click Templates", splitBtn: "Kaatein", tbMedia: "Photo", tbText: "Likhein", tbAudio: "Gaana", tbSpeed: "Slow/Fast", tbStyle: "Filter" }
};

var lang = "hi", proMode = false, project = clone(MOODS.pastel), mediaStore = {}, playing = false, currentTime = 0, lastTs = 0, activeIdx = 0;
var audioEl = null, beatMode = "none", beatTimer = null, actx = null, builtInBg = "none", undoStack = [], fbType = "bug", lastBlob = null;
var ratios = [["9:16", 540, 960], ["16:9", 960, 540], ["1:1", 720, 720], ["4:5", 576, 720]], rIdx = 0, selRatio = "9:16";
var cv = document.getElementById("cv"), ctx = cv.getContext("2d");
var parts = [];
for (var i = 0; i < 32; i++) parts.push({ x: Math.random() * 960, y: Math.random() * 960, r: 3 + Math.random() * 4, vx: -0.7 - Math.random() * 0.7, vy: 0.9 + Math.random() * 1.4, a: Math.random() * 6.28 });

var PLAY_SVG = '<svg class="ic-svg ic-sm" viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
var PAUSE_SVG = '<svg class="ic-svg ic-sm" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

function toggleLang() {
  lang = lang === "hi" ? "en" : "hi";
  document.getElementById("langPill").textContent = lang === "hi" ? "English" : "Hinglish";
  var dict = I18N[lang];
  document.querySelectorAll("[data-t]").forEach(function (el) { var k = el.getAttribute("data-t"); if (dict[k]) el.textContent = dict[k]; });
}

function toggleMode() {
  proMode = !proMode;
  document.body.classList.toggle("pro-mode", proMode);
  document.getElementById("modePill").textContent = proMode ? "Pro Mode" : "Easy Mode";
  document.getElementById("edModePill").textContent = proMode ? "Pro" : "Easy";
}

function getDrafts() { try { return JSON.parse(localStorage.getItem("cr_v8_drafts") || "[]"); } catch (e) { return []; } }
function saveDraft() {
  try {
    if (!project.uid) project.uid = "p_" + Date.now();
    var list = getDrafts().filter(function (d) { return d.uid !== project.uid; });
    list.unshift({ uid: project.uid, title: project.title || "Reel", grad: project.grad || "linear-gradient(135deg,#0f172a,#1e293b)", data: clone(project) });
    localStorage.setItem("cr_v8_drafts", JSON.stringify(list.slice(0, 6)));
    document.getElementById("saveStatus").textContent = "Saved";
  } catch (e) {}
}
function loadDraft(uid) {
  var f = getDrafts().filter(function (d) { return d.uid === uid; })[0];
  if (f) { project = clone(f.data); mediaStore = {}; activeIdx = 0; currentTime = 0; openEditor(); }
}
function removeDraft(e, uid) { e.stopPropagation(); localStorage.setItem("cr_v8_drafts", JSON.stringify(getDrafts().filter(function (d) { return d.uid !== uid; }))); renderHome(); }

function renderHome() {
  var drafts = getDrafts(), dSec = document.getElementById("recentDraftsSec");
  if (drafts.length) {
    dSec.style.display = "block";
    document.getElementById("recentDrafts").innerHTML = drafts.map(function (d) {
      return '<div class="p-card tap" style="background:' + d.grad + '" onclick="loadDraft(\'' + d.uid + '\')"><button class="del-draft" onclick="removeDraft(event,\'' + d.uid + '\')">×</button><b>' + d.title + '</b><span>' + d.data.scenes.length + ' Scenes</span></div>';
    }).join("");
  } else dSec.style.display = "none";

  document.getElementById("homePresets").innerHTML = Object.keys(MOODS).map(function (k) {
    var p = MOODS[k];
    return '<div class="p-card tap" style="background:' + p.grad + '" onclick="loadMood(\'' + k + '\')"><b>' + p.title + '</b><span>' + p.scenes.length + ' Scenes</span></div>';
  }).join("");
}

window.loadCustomStudioProject = function (proj, mStore, refAudioFile, autoBeat) {
  project = proj; mediaStore = mStore || {}; activeIdx = 0; currentTime = 0;
  if (refAudioFile) {
    if (audioEl) audioEl.pause();
    audioEl = new Audio(URL.createObjectURL(refAudioFile));
    document.getElementById("audioTrackLbl").textContent = "Audio: " + refAudioFile.name;
  }
  if (autoBeat) { document.getElementById("freeBeatSel").value = autoBeat; setBuiltInBeat(autoBeat); }
  saveDraft(); openEditor();
  if (!playing) togglePlay();
};

function loadMood(k) { project = clone(MOODS[k]); project.uid = "p_" + Date.now(); mediaStore = {}; activeIdx = 0; currentTime = 0; saveDraft(); openEditor(); }
function openProjectSheet() { document.getElementById("sheetBackdrop").classList.add("open"); }
function closeProjectSheet() { document.getElementById("sheetBackdrop").classList.remove("open"); }
function pickRatio(el) { document.querySelectorAll("#ratioBoxes .r-chip").forEach(function (b) { b.classList.remove("active"); }); el.classList.add("active"); selRatio = el.getAttribute("data-r"); }
function applyRatio() { var b = ratios[rIdx]; cv.width = b[1]; cv.height = b[2]; document.getElementById("ratioPill").textContent = b[0]; }
function cycleRatio() { rIdx = (rIdx + 1) % ratios.length; applyRatio(); renderFrame(); }

function createNewProject() {
  for (var i = 0; i < ratios.length; i++) if (ratios[i][0] === selRatio) rIdx = i;
  project = clone(MOODS.pastel); project.uid = "p_" + Date.now(); project.title = document.getElementById("newProjName").value || "My Reel";
  mediaStore = {}; activeIdx = 0; currentTime = 0; applyRatio(); closeProjectSheet(); saveDraft(); openEditor();
}

function openEditor() { document.getElementById("homeScreen").classList.remove("active"); document.getElementById("editorScreen").classList.add("active"); syncUI(); renderFrame(); }
function openEditorWithDrawer(d) { openEditor(); openDrawer(d); }
function goHome() { playing = false; document.getElementById("playBtn").innerHTML = PLAY_SVG; if (audioEl) audioEl.pause(); clearInterval(beatTimer); closeDrawers(); saveDraft(); renderHome(); document.getElementById("editorScreen").classList.remove("active"); document.getElementById("homeScreen").classList.add("active"); }
function openDrawer(n) { closeDrawers(); var d = document.getElementById("drawer-" + n); if (d) d.classList.add("open"); document.querySelectorAll(".tb-item").forEach(function (b) { b.classList.toggle("active", b.getAttribute("data-d") === n); }); }
function closeDrawers() { document.querySelectorAll(".drawer").forEach(function (d) { d.classList.remove("open"); }); document.querySelectorAll(".tb-item").forEach(function (b) { b.classList.remove("active"); }); }
function toggleSafeZone() { document.getElementById("safeZone").classList.toggle("on"); document.getElementById("szBtn").classList.toggle("on"); }

function recalcTimes() {
  var t = 0;
  for (var i = 0; i < project.scenes.length; i++) {
    var s = project.scenes[i]; s.id = "S" + (i + 1); s.start = +t.toFixed(2);
    s.dur = Math.max(1, +(s.dur || 4)); s.end = +(t + s.dur).toFixed(2); t = s.end;
  }
  project.duration = t || 4; document.getElementById("seekBar").max = project.duration;
}
function fmt(s) { var m = Math.floor(s / 60), sc = Math.floor(s % 60); return (m < 10 ? "0" : "") + m + ":" + (sc < 10 ? "0" : "") + sc; }

function syncUI() {
  recalcTimes(); if (activeIdx >= project.scenes.length) activeIdx = project.scenes.length - 1;
  var sc = project.scenes[activeIdx];
  document.getElementById("jsonBox").value = JSON.stringify(project);
  document.getElementById("trimDur").value = sc.dur;
  document.getElementById("scText").value = sc.text || ""; document.getElementById("scSub").value = sc.sub || "";
  document.getElementById("wmText").value = project.watermark || "@ANJANI";
  document.getElementById("lutSelect").value = project.lut || "none";
  document.getElementById("scParticles").value = sc.particles || "none";
  document.getElementById("scAnim").value = sc.anim || "breathing";
  document.getElementById("scTrans").value = sc.trans || "flash";

  document.getElementById("sceneTrack").innerHTML = project.scenes.map(function (s, i) {
    return '<div class="sc-block tap ' + (i === activeIdx ? "active" : "") + '" style="background:linear-gradient(135deg,' + s.bg[0] + "," + s.bg[1] + ')" onclick="jumpScene(' + i + ')"><span>' + s.id + " • " + (s.speed || 1) + 'x</span><span>' + s.dur.toFixed(1) + "s</span></div>";
  }).join("") + '<div class="add-block tap" onclick="addScene()">+</div>';
}

function pushUndo() { undoStack.push(JSON.stringify(project)); if (undoStack.length > 12) undoStack.shift(); }
function undo() { if (!undoStack.length) return; project = JSON.parse(undoStack.pop()); syncUI(); renderFrame(); }
function jumpScene(i) { activeIdx = i; currentTime = project.scenes[i].start + 0.02; document.getElementById("seekBar").value = currentTime; syncUI(); renderFrame(); }
function addScene() { pushUndo(); project.scenes.push({ id: "S", dur: 4, speed: 1, anim: "breathing", trans: "flash", bg: ["#1e1b4b", "#4c1d95"], text: "NEW SCENE", sub: "", particles: "bokeh" }); activeIdx = project.scenes.length - 1; syncUI(); saveDraft(); renderFrame(); }
function splitScene() {
  var sc = project.scenes[activeIdx]; if (sc.dur <= 1.4) { alert("Scene kam se kam 1.5s ka hona chahiye."); return; }
  pushUndo(); var cut = +(sc.dur / 2).toFixed(1), p2 = clone(sc); p2.dur = +(sc.dur - cut).toFixed(1); sc.dur = cut;
  project.scenes.splice(activeIdx + 1, 0, p2); syncUI(); saveDraft(); renderFrame();
}
function duplicateScene() { pushUndo(); project.scenes.splice(activeIdx + 1, 0, clone(project.scenes[activeIdx])); activeIdx++; syncUI(); saveDraft(); renderFrame(); }
function deleteScene() { if (project.scenes.length <= 1) return; pushUndo(); project.scenes.splice(activeIdx, 1); activeIdx = Math.max(0, activeIdx - 1); currentTime = project.scenes[activeIdx].start; syncUI(); saveDraft(); renderFrame(); }
function updateSceneDur(v) { project.scenes[activeIdx].dur = +v; syncUI(); saveDraft(); renderFrame(); }
function updateSpeed(v) { project.scenes[activeIdx].speed = +v; syncUI(); saveDraft(); renderFrame(); }
function updateAnimTrans() { project.scenes[activeIdx].anim = document.getElementById("scAnim").value; project.scenes[activeIdx].trans = document.getElementById("scTrans").value; saveDraft(); renderFrame(); }
function updateSceneText() { project.scenes[activeIdx].text = document.getElementById("scText").value; project.scenes[activeIdx].sub = document.getElementById("scSub").value; saveDraft(); renderFrame(); }
function updateFX() { project.lut = document.getElementById("lutSelect").value; project.scenes[activeIdx].particles = document.getElementById("scParticles").value; project.watermark = document.getElementById("wmText").value; saveDraft(); renderFrame(); }
function setBuiltInBg(v) { builtInBg = v; renderFrame(); }
function seekTo(v) { currentTime = +v; renderFrame(); }

function uploadMedia(inp, slot) {
  var f = inp.files && inp.files[0]; if (!f) return;
  if (!mediaStore[activeIdx]) mediaStore[activeIdx] = {};
  var u = URL.createObjectURL(f);
  if (f.type.indexOf("video/") === 0) { var v = document.createElement("video"); v.src = u; v.loop = true; v.muted = true; v.playsInline = true; v.play(); mediaStore[activeIdx][slot] = v; }
  else { var im = new Image(); im.onload = renderFrame; im.src = u; mediaStore[activeIdx][slot] = im; }
}
function uploadAudio(inp) { var f = inp.files && inp.files[0]; if (!f) return; if (audioEl) audioEl.pause(); audioEl = new Audio(URL.createObjectURL(f)); document.getElementById("audioTrackLbl").textContent = "Music: " + f.name; }
function setBuiltInBeat(v) { beatMode = v; if (v !== "none") document.getElementById("audioTrackLbl").textContent = "Built-in Beat: " + v.toUpperCase(); manageBeatLoop(); }

function manageBeatLoop() {
  clearInterval(beatTimer);
  if (!playing || beatMode === "none") return;
  var AC = window.AudioContext || window.webkitAudioContext;
  if (!actx && AC) actx = new AC();
  var step = 0, notes = beatMode === "phonk" ? [110, 110, 146, 130] : [220, 261, 329, 293];
  beatTimer = setInterval(function () {
    if (!actx) return;
    var o = actx.createOscillator(), g = actx.createGain();
    o.type = beatMode === "phonk" ? "sawtooth" : "sine";
    o.frequency.value = notes[step % 4];
    g.gain.setValueAtTime(0.06, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.25);
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.25); step++;
  }, beatMode === "phonk" ? 420 : 550);
}

function togglePlay() {
  playing = !playing; document.getElementById("playBtn").innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
  if (audioEl) { if (playing) { audioEl.currentTime = currentTime; audioEl.play(); } else audioEl.pause(); }
  manageBeatLoop();
}

function applyJSON() { try { var p = JSON.parse(document.getElementById("jsonBox").value); if (p.scenes) { project = p; activeIdx = 0; currentTime = 0; syncUI(); closeDrawers(); } } catch (e) { alert("Invalid Code"); } }
function copyDNA() { if (navigator.clipboard) navigator.clipboard.writeText(JSON.stringify(project)); alert("Preset Code Copied!"); }

/* GUIDE & FEEDBACK */
var GUIDES = [
  { title: "1. Reference Video Clone", desc: "Home screen par 'Reference Video Clone' dabayein. Instagram video upload karein—app cuts pakad kar AI prompts dega aur video edit kar dega." },
  { title: "2. Auto-Fit Photos", desc: "'Auto-Fit Photos' se ek saath kai photos chunein—app unhein beat ke saath automatically edit kar dega." },
  { title: "3. Easy vs Pro Mode", desc: "Upar 'Easy Mode' button se aap simple ya advanced tools switch kar sakte hain, aur 'HI / EN' se bhasha badal sakte hain." }
];
var gIdx = 0;
function openGuide(i) { gIdx = i || 0; renderGuide(); document.getElementById("guideModal").classList.add("open"); }
function closeGuide() { document.getElementById("guideModal").classList.remove("open"); }
function stepGuide(d) { gIdx += d; if (gIdx < 0) gIdx = 0; if (gIdx >= GUIDES.length) { closeGuide(); return; } renderGuide(); }
function renderGuide() { document.getElementById("gStep").textContent = "STEP " + (gIdx + 1) + " OF 3"; document.getElementById("gTitle").textContent = GUIDES[gIdx].title; document.getElementById("gDesc").textContent = GUIDES[gIdx].desc; document.getElementById("gPrev").style.visibility = gIdx === 0 ? "hidden" : "visible"; }
function openFeedback(t) { setFbType(t); document.getElementById("fbModal").classList.add("open"); }
function setFbType(t) { fbType = t; document.getElementById("tabBug").classList.toggle("active", t === "bug"); document.getElementById("tabIdea").classList.toggle("active", t === "idea"); }
function submitFeedback(mode) {
  var msg = document.getElementById("fbText").value.trim(); if (!msg) { alert("Kripya message likhein."); return; }
  var full = "[CodeReel V8 - " + fbType.toUpperCase() + "] " + msg + " | Err: " + window._lastErr;
  if (navigator.clipboard) navigator.clipboard.writeText(full);
  document.getElementById("fbText").value = ""; document.getElementById("fbModal").classList.remove("open");
  if (mode === "wa") window.open("https://wa.me/?text=" + encodeURIComponent(full), "_blank"); else alert("Report copy ho gaya!");
}

/* RENDER & EXPORT */
function renderFrame() {
  var W = cv.width, H = cv.height, sIdx = 0;
  for (var i = 0; i < project.scenes.length; i++) { if (currentTime >= project.scenes[i].start && currentTime < project.scenes[i].end) { sIdx = i; break; } if (i === project.scenes.length - 1) sIdx = i; }
  var sc = project.scenes[sIdx], spd = sc.speed || 1, lt = Math.max(0, currentTime - sc.start);
  var zoom = sc.anim === "zoom_in" ? 1 + lt * 0.03 * spd : sc.anim === "breathing" ? 1.04 + Math.sin(currentTime * 1.6) * 0.025 : 1;

  ctx.save();
  var lut = project.lut || "none";
  ctx.filter = lut === "pastel" ? "saturate(1.2)" : lut === "golden" ? "sepia(0.3)" : lut === "moody" ? "brightness(0.88)" : lut === "cyber" ? "saturate(1.5)" : "none";
  var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sc.bg[0]); g.addColorStop(1, sc.bg[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  if (builtInBg === "neon") {
    ctx.strokeStyle = "rgba(0,229,195,0.2)";
    for (var gx = 0; gx < W; gx += 45) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
  }

  var m = mediaStore[sIdx];
  if (m && m.bg) {
    var iw = m.bg.videoWidth || m.bg.naturalWidth || W, ih = m.bg.videoHeight || m.bg.naturalHeight || H;
    var s = Math.min(W / iw, H / ih) * zoom;
    ctx.drawImage(m.bg, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
  }

  if (sc.particles && sc.particles !== "none") {
    for (var p = 0; p < parts.length; p++) {
      var pt = parts[p]; if (playing) { pt.x = (pt.x + pt.vx * spd + W) % W; pt.y = (pt.y + pt.vy * spd) % H; }
      ctx.fillStyle = sc.particles === "sakura" ? "rgba(255,130,178,0.8)" : sc.particles === "embers" ? "rgba(255,135,35,0.85)" : "rgba(255,255,255,0.3)";
      ctx.beginPath(); ctx.ellipse(pt.x, pt.y, pt.r, pt.r * 0.65, pt.a, 0, Math.PI * 2); ctx.fill();
    }
  }

  ctx.filter = "none";
  if (sc.text) { ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.font = "900 32px system-ui"; ctx.fillText(sc.text, W / 2, H * 0.49); }
  if (sc.sub) { ctx.fillStyle = "rgba(255,255,255,0.85)"; ctx.textAlign = "center"; ctx.font = "600 17px system-ui"; ctx.fillText(sc.sub, W / 2, H * 0.54); }
  if (sc.trans === "impact" && lt < 0.2) { ctx.fillStyle = "rgba(255,255,255," + (1 - lt / 0.2) + ")"; ctx.fillRect(0, 0, W, H); }
  else if (sc.trans === "flash" && lt < 0.3 && sIdx > 0) { ctx.fillStyle = "rgba(255,245,250," + (1 - lt / 0.3) + ")"; ctx.fillRect(0, 0, W, H); }

  var wm = project.watermark || "";
  if (wm) { ctx.fillStyle = "rgba(255,255,255,0.45)"; ctx.font = "700 13px system-ui"; ctx.textAlign = "right"; ctx.fillText(wm, W - 16, H - 16); }
  ctx.restore();
}

function downloadLastExport() { if (!lastBlob) return; var a = document.createElement("a"); a.href = URL.createObjectURL(lastBlob); a.download = "CodeReel_V8.webm"; a.click(); }
function shareLastExport() {
  if (!lastBlob) return;
  try { var f = new File([lastBlob], "CodeReel_V8.webm", { type: "video/webm" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: project.title }); return; } } catch (e) {}
  downloadLastExport();
}
function exportVideo() {
  try {
    var rec = new MediaRecorder(cv.captureStream(30), { mimeType: "video/webm" }), chunks = [];
    rec.ondataavailable = function (e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function () { lastBlob = new Blob(chunks, { type: "video/webm" }); document.getElementById("exportBtn").textContent = "Save"; document.getElementById("shareModal").classList.add("open"); };
    currentTime = 0; if (!playing) togglePlay(); rec.start(); document.getElementById("exportBtn").textContent = "REC...";
    setTimeout(function () { if (rec.state !== "inactive") rec.stop(); if (playing) togglePlay(); }, project.duration * 1000);
  } catch (e) { alert("Export Chrome mein try karein."); }
}

function loop(ts) {
  if (playing) { currentTime += lastTs ? (ts - lastTs) / 1000 : 0; if (currentTime >= project.duration) currentTime = 0; document.getElementById("seekBar").value = currentTime; }
  lastTs = ts; document.getElementById("timeLbl").textContent = fmt(currentTime) + " / " + fmt(project.duration); renderFrame(); requestAnimationFrame(loop);
}

renderHome(); recalcTimes(); requestAnimationFrame
