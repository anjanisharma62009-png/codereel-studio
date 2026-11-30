setTimeout(function() {
  var sp = document.getElementById('splash');
  if (sp) { sp.classList.add('hide'); setTimeout(function(){ sp.style.display = 'none'; }, 400); }
}, 900);

function clone(o) { return JSON.parse(JSON.stringify(o)); }
var DB = window.PRESETS || {
  sakura: { title: "Sakura 2D", grad: "linear-gradient(135deg,#ff9a9e,#fecfef)", watermark: "@ANJANI", lut: "pastel", scenes: [{ id:"S1", dur:5, speed:1, anim:"none", trans:"flash", bg:["#FFFDFE","#FFD9E8"], text:"CODEREEL", sub:"Pro Studio", particles:"sakura" }] }
};

var project = clone(DB.sakura), mediaStore = {}, playing = false, currentTime = 0, lastTs = 0, activeIdx = 0;
var audioEl = null, synthOn = false, synthTimer = null, actx = null;
var ratios = [["9:16",540,960],["16:9",960,540],["1:1",720,720],["4:5",576,720]], rIdx = 0, selectedRatio = "9:16", resScale = 1;
var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
var offCv = document.createElement('canvas'), offCtx = offCv.getContext('2d');
var parts = [];
for (var i = 0; i < 36; i++) parts.push({ x: Math.random()*960, y: Math.random()*960, r: 3+Math.random()*5, vx: -0.7-Math.random()*0.8, vy: 0.9+Math.random()*1.5, a: Math.random()*6.28 });

function recalcTimes() {
  var t = 0;
  for (var i = 0; i < project.scenes.length; i++) {
    var s = project.scenes[i]; s.id = "S" + (i + 1); s.start = +t.toFixed(2);
    s.dur = Math.max(1, +(s.dur || 5)); s.end = +(t + s.dur).toFixed(2); t = s.end;
  }
  project.duration = t || 5;
  document.getElementById('seekBar').max = project.duration;
}
function fmt(s) { var m = Math.floor(s/60), sc = Math.floor(s%60); return (m<10?"0":"")+m+":"+(sc<10?"0":"")+sc; }

function initHome() {
  var box = document.getElementById('homePresets'), html = "", keys = Object.keys(DB);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i], p = DB[k];
    html += '<div class="p-thumb" style="background:' + p.grad + '" onclick="loadPresetAndOpen(\'' + k + '\')"><b>' + p.title + '</b><span>' + p.scenes.length + ' Scenes</span></div>';
  }
  box.innerHTML = html;
}

function openProjectSheet() { document.getElementById('sheetBackdrop').classList.add('open'); }
function closeProjectSheet() { document.getElementById('sheetBackdrop').classList.remove('open'); }
function pickRatio(el) {
  var all = document.querySelectorAll('#ratioBoxes .r-box');
  for (var i = 0; i < all.length; i++) all[i].classList.remove('active');
  el.classList.add('active'); selectedRatio = el.getAttribute('data-r');
}
function applyRatio() {
  var b = ratios[rIdx]; cv.width = Math.round(b[1]*resScale); cv.height = Math.round(b[2]*resScale);
  document.getElementById('ratioPill').textContent = b[0];
}
function cycleRatio() { rIdx = (rIdx + 1) % ratios.length; applyRatio(); renderFrame(); }

function createNewProject() {
  for (var i = 0; i < ratios.length; i++) if (ratios[i][0] === selectedRatio) rIdx = i;
  resScale = +document.getElementById('newRes').value || 1;
  project = clone(DB.sakura); project.title = document.getElementById('newProjName').value || "New Reel";
  var an = document.getElementById('newAnim').value;
  for (var j = 0; j < project.scenes.length; j++) project.scenes[j].anim = an;
  mediaStore = {}; activeIdx = 0; currentTime = 0; applyRatio(); closeProjectSheet(); openEditor();
}
function loadPresetAndOpen(k) { project = clone(DB[k]); mediaStore = {}; activeIdx = 0; currentTime = 0; openEditor(); }
function openEditor() { document.getElementById('homeScreen').classList.remove('active'); document.getElementById('editorScreen').classList.add('active'); syncUI(); renderFrame(); }
function openEditorWithDrawer(d) { openEditor(); openDrawer(d); }
function goHome() {
  playing = false; document.getElementById('playBtn').textContent = '▶';
  if (audioEl) audioEl.pause(); clearInterval(synthTimer); closeDrawers();
  document.getElementById('editorScreen').classList.remove('active'); document.getElementById('homeScreen').classList.add('active');
}
function openDrawer(name) {
  closeDrawers(); var d = document.getElementById('drawer-' + name); if (d) d.classList.add('open');
  var bs = document.querySelectorAll('.tb-btn');
  for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('active', bs[i].getAttribute('data-d') === name);
}
function closeDrawers() {
  var ds = document.querySelectorAll('.drawer'); for (var i = 0; i < ds.length; i++) ds[i].classList.remove('open');
  var bs = document.querySelectorAll('.tb-btn'); for (var j = 0; j < bs.length; j++) bs[j].classList.remove('active');
}

function syncUI() {
  recalcTimes(); if (activeIdx >= project.scenes.length) activeIdx = project.scenes.length - 1;
  var sc = project.scenes[activeIdx];
  document.getElementById('jsonBox').value = JSON.stringify(project, null, 2);
  document.getElementById('editTitle').textContent = "Trim & Text (" + sc.id + ")";
  document.getElementById('mediaTitle').textContent = "Media (" + sc.id + ")";
  document.getElementById('trimDur').value = sc.dur; document.getElementById('durVal').textContent = sc.dur.toFixed(1) + "s";
  document.getElementById('speedSlider').value = sc.speed || 1; document.getElementById('speedVal').textContent = (sc.speed||1).toFixed(2) + "x";
  document.getElementById('spdTag').textContent = (sc.speed||1) + "x";
  document.getElementById('scAnim').value = sc.anim || "none"; document.getElementById('scTrans').value = sc.trans || "none";
  document.getElementById('scText').value = sc.text || ""; document.getElementById('scSub').value = sc.sub || "";
  document.getElementById('scParticles').value = sc.particles || "none";
  document.getElementById('lutSelect').value = project.lut || "none"; document.getElementById('wmText').value = project.watermark || "@ANJANI";
  var html = "";
  for (var i = 0; i < project.scenes.length; i++) {
    var s = project.scenes[i];
    html += '<div class="sc-clip ' + (i===activeIdx?'active':'') + '" style="background:linear-gradient(135deg,' + s.bg[0] + ',' + s.bg[1] + ')" onclick="jumpScene(' + i + ')"><span>' + s.id + ' • ' + (s.speed||1) + 'x</span><span>' + s.dur.toFixed(1) + 's</span></div>';
  }
  document.getElementById('sceneTrack').innerHTML = html + '<div class="sc-add" onclick="addScene()">+</div>';
}

function jumpScene(i) { activeIdx = i; currentTime = project.scenes[i].start + 0.02; document.getElementById('seekBar').value = currentTime; syncUI(); renderFrame(); }
function addScene() { project.scenes.push({ id:"S", dur:5, speed:1, anim:"parallax", trans:"flash", bg:["#1e1b4b","#4c1d95"], text:"NEW SCENE", sub:"", particles:"bokeh" }); activeIdx = project.scenes.length - 1; syncUI(); renderFrame(); }
function splitScene() {
  var sc = project.scenes[activeIdx]; if (sc.dur <= 1.4) { alert("Scene kam se kam 1.5s ka hona chahiye."); return; }
  var cut = +(sc.dur / 2).toFixed(1), p2 = clone(sc); p2.dur = +(sc.dur - cut).toFixed(1); sc.dur = cut;
  project.scenes.splice(activeIdx + 1, 0, p2); syncUI(); renderFrame();
}
function duplicateScene() { project.scenes.splice(activeIdx + 1, 0, clone(project.scenes[activeIdx])); activeIdx++; syncUI(); renderFrame(); }
function deleteScene() { if (project.scenes.length <= 1) return; project.scenes.splice(activeIdx, 1); activeIdx = Math.max(0, activeIdx - 1); currentTime = project.scenes[activeIdx].start; syncUI(); renderFrame(); }
function updateSceneDur(v) { project.scenes[activeIdx].dur = +v; syncUI(); renderFrame(); }
function updateSpeed(v) { project.scenes[activeIdx].speed = +v; syncUI(); renderFrame(); }
function updateAnimTrans() { project.scenes[activeIdx].anim = document.getElementById('scAnim').value; project.scenes[activeIdx].trans = document.getElementById('scTrans').value; syncUI(); renderFrame(); }
function updateSceneText() { project.scenes[activeIdx].text = document.getElementById('scText').value; project.scenes[activeIdx].sub = document.getElementById('scSub').value; renderFrame(); }
function updateFX() { project.lut = document.getElementById('lutSelect').value; project.scenes[activeIdx].particles = document.getElementById('scParticles').value; project.watermark = document.getElementById('wmText').value; renderFrame(); }
function seekTo(v) { currentTime = +v; renderFrame(); }

function uploadMedia(inp, slot) {
  var f = inp.files && inp.files[0]; if (!f) return;
  if (!mediaStore[activeIdx]) mediaStore[activeIdx] = {};
  var u = URL.createObjectURL(f);
  if (f.type.indexOf('video/') === 0) { var v = document.createElement('video'); v.src = u; v.loop = true; v.muted = true; v.playsInline = true; v.play(); mediaStore[activeIdx][slot] = v; }
  else { var im = new Image(); im.onload = renderFrame; im.src = u; mediaStore[activeIdx][slot] = im; }
}
function uploadAudio(inp) { var f = inp.files && inp.files[0]; if (!f) return; if (audioEl) audioEl.pause(); audioEl = new Audio(URL.createObjectURL(f)); document.getElementById('audioTrackLbl').textContent = "🎵 Music: " + f.name; }
function setAudioVol(v) { if (audioEl) audioEl.volume = +v / 100; }
function toggleSynth() { synthOn = !synthOn; document.getElementById('synthBtn').textContent = "Synth Beat: " + (synthOn ? "ON" : "OFF"); }
function togglePlay() {
  playing = !playing; document.getElementById('playBtn').textContent = playing ? '⏸' : '▶';
  if (audioEl) { audioEl.volume = +document.getElementById('audioVol').value/100; if (playing) { audioEl.currentTime = (+document.getElementById('audioOffset').value||0)+currentTime; audioEl.play(); } else audioEl.pause(); }
}
function applyJSON() {
  try { var p = JSON.parse(document.getElementById('jsonBox').value); if (!p.scenes || !p.scenes.length) throw new Error("Scenes missing"); project = p; activeIdx = 0; currentTime = 0; syncUI(); closeDrawers(); if (!playing) togglePlay(); }
  catch (e) { alert("JSON Error: " + e.message); }
}
function copyAIPrompt() { if (navigator.clipboard) navigator.clipboard.writeText('Generate CodeReel JSON: {"title":"Reel","watermark":"@ANJANI","lut":"pastel","scenes":[{"id":"S1","dur":5,"speed":1,"anim":"parallax","trans":"flash","bg":["#111","#333"],"text":"HEADING","sub":"Subtitle","particles":"sakura"}]}'); alert("AI Prompt copied!"); }
function copyHashtags() { if (navigator.clipboard) navigator.clipboard.writeText("#reels #shorts #codereel #animeedit #viralreels"); alert("Hashtags copied!"); }

function renderFrame() {
  var W = cv.width, H = cv.height, sIdx = 0;
  for (var i = 0; i < project.scenes.length; i++) { if (currentTime >= project.scenes[i].start && currentTime < project.scenes[i].end) { sIdx = i; break; } if (i === project.scenes.length - 1) sIdx = i; }
  var sc = project.scenes[sIdx], spd = sc.speed || 1, lt = Math.max(0, currentTime - sc.start);
  var zoom = (sc.anim==='zoom_in'||sc.anim==='parallax') ? 1 + lt*0.025*spd : sc.anim==='zoom_out' ? Math.max(1, 1.24 - lt*0.03*spd) : 1;
  ctx.save();
  var lut = document.getElementById('lutSelect').value;
  ctx.filter = lut==='pastel'?'saturate(1.2)':lut==='golden'?'sepia(0.3) saturate(1.3)':lut==='moody'?'brightness(0.88)':lut==='cyber'?'saturate(1.5) hue-rotate(-12deg)':lut==='bw'?'grayscale(1)':'none';
  var g = ctx.createLinearGradient(0,0,0,H); g.addColorStop(0,sc.bg[0]); g.addColorStop(1,sc.bg[1]); ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  var m = mediaStore[sIdx];
  if (m && m.bg) { ctx.save(); ctx.translate(W/2,H/2); ctx.scale(zoom,zoom); ctx.translate(-W/2,-H/2); ctx.drawImage(m.bg,0,0,W,H); ctx.restore(); }
  if (m && m.char) { ctx.drawImage(m.char,W*0.08,H*0.12,W*0.84,H*0.8); }
  if (sc.particles && sc.particles !== 'none') {
    for (var p = 0; p < parts.length; p++) {
      var pt = parts[p]; if (playing) { pt.x = (pt.x + pt.vx*spd + W)%W; pt.y = (pt.y + pt.vy*spd)%H; }
      ctx.fillStyle = sc.particles==='sakura'?'rgba(255,130,178,0.8)':sc.particles==='embers'?'rgba(255,135,35,0.85)':'rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.ellipse(pt.x,pt.y,pt.r,pt.r*0.65,pt.a,0,Math.PI*2); ctx.fill();
    }
  }
  ctx.filter = 'none';
  if (sc.text) { ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui'; ctx.fillText(sc.text, W/2, H*0.49); }
  if (sc.sub) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.textAlign = 'center'; ctx.font = '600 18px system-ui'; ctx.fillText(sc.sub, W/2, H*0.54); }
  if (sc.trans==='flash' && lt<0.35 && sIdx>0) { ctx.fillStyle = 'rgba(255,245,250,'+(1-lt/0.35)+')'; ctx.fillRect(0,0,W,H); }
  var wm = document.getElementById('wmText').value;
  if (wm) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.font = '700 14px system-ui'; ctx.textAlign = 'right'; ctx.fillText(wm, W-18, H-18); }
  ctx.restore();
}

function exportVideo() {
  try {
    var rec = new MediaRecorder(cv.captureStream(30), { mimeType: 'video/webm' }), chunks = [];
    rec.ondataavailable = function(e) { if (e.data.size) chunks.push(e.data); };
    rec.onstop = function() { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks,{type:'video/webm'})); a.download = 'CodeReel_V5.webm'; a.click(); document.getElementById('exportBtn').textContent = 'Export'; };
    currentTime = 0; playing = true; rec.start(); document.getElementById('exportBtn').textContent = 'REC...';
    setTimeout(function() { rec.stop(); playing = false; document.getElementById('playBtn').textContent = '▶'; }, project.duration*1000);
  } catch (e) { alert('Export Chrome browser mein try karein.'); }
}

function loop(ts) {
  if (playing) { currentTime += lastTs ? (ts - lastTs)/1000 : 0; if (currentTime >= project.duration) currentTime = 0; document.getElementById('seekBar').value = currentTime; }
  lastTs = ts; document.getElementById('timeLbl').textContent = fmt(currentTime) + " / " + fmt(project.duration); renderFrame(); requestAnimationFrame(loop);
}
initHome(); recalcTimes(); requestAnimationFrame(loop);
                                   
