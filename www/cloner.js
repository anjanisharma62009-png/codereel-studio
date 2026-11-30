window.CR_CLONE = (function () {
  var refVideoFile = null, detectedScenes = [], cloneMedia = {}, slideFiles = [];

  function openClonerModal() {
    refVideoFile = null; detectedScenes = []; cloneMedia = {};
    document.getElementById("refVidLbl").childNodes[0].nodeValue = "1. Upload Reference Video (Instagram/Reels)";
    document.getElementById("cloneScenesList").innerHTML = "";
    document.getElementById("buildCloneBtn").style.display = "none";
    document.getElementById("clonerModal").classList.add("open");
  }

  function analyzeRefVideo(inp) {
    var f = inp.files && inp.files[0]; if (!f) return;
    refVideoFile = f;
    document.getElementById("refVidLbl").childNodes[0].nodeValue = "Loaded: " + f.name;
    generateClonePrompts();
  }

  function generateClonePrompts() {
    var change = document.getElementById("cloneChangeTxt").value.trim() || "cinematic anime hero in glowing neon city, dramatic lighting";
    var box = document.getElementById("cloneScenesList");
    box.innerHTML = "<div style='font-size:11px;color:#00e5c3;margin-bottom:8px;'>Detecting scene cuts & beat timing...</div>";

    var vid = document.createElement("video");
    vid.muted = true; vid.playsInline = true;
    vid.src = refVideoFile ? URL.createObjectURL(refVideoFile) : "";

    function buildList(totalDur) {
      var dur = Math.min(24, Math.max(6, totalDur || 10));
      var count = dur <= 8 ? 3 : 4;
      var step = +(dur / count).toFixed(1);
      detectedScenes = [];
      var poses = [
        "wide establishing shot, dramatic camera angle, " + change,
        "dynamic mid-action close up, glowing rim light, " + change,
        "epic slow-motion power pose, high detail 4k, " + change,
        "cinematic outro silhouette, moody atmosphere, " + change
      ];
      var html = "";
      for (var i = 0; i < count; i++) {
        var pr = poses[i % poses.length];
        detectedScenes.push({
          id: "S" + (i + 1), dur: step, speed: i === 2 ? 0.75 : 1,
          anim: i % 2 === 0 ? "zoom_in" : "breathing",
          trans: i === 0 ? "fade" : (i === 2 ? "impact" : "flash"),
          bg: ["#130926", "#3b0764"], text: i === 0 ? "CLONE EDIT" : "", sub: "",
          particles: "embers", prompt: pr
        });
        html += '<div class="clone-item">' +
          '<div class="clone-head"><span>Scene ' + (i + 1) + ' (' + step + 's Cut)</span><span id="cStat' + i + '">No Media</span></div>' +
          '<div class="clone-prompt">' + pr + '</div>' +
          '<div class="clone-btns">' +
          '<button class="d-btn tap" onclick="copyClonePrompt(' + i + ')">Copy AI Prompt</button>' +
          '<label class="d-btn primary tap">Upload Clip/Img<input type="file" accept="image/*,video/*" hidden onchange="setCloneSlot(this,' + i + ')" /></label>' +
          '</div></div>';
      }
      box.innerHTML = html;
      document.getElementById("buildCloneBtn").style.display = "block";
    }

    if (refVideoFile) {
      vid.onloadedmetadata = function () { buildList(vid.duration); };
      vid.onerror = function () { buildList(10); };
    } else {
      buildList(10);
    }
  }

  function copyClonePrompt(idx) {
    if (!detectedScenes[idx]) return;
    if (navigator.clipboard) navigator.clipboard.writeText(detectedScenes[idx].prompt);
    alert("Scene " + (idx + 1) + " ka AI Prompt copy ho gaya! Ise kisi bhi AI image/video generator mein paste karein.");
  }

  function setCloneSlot(inp, idx) {
    var f = inp.files && inp.files[0]; if (!f) return;
    var u = URL.createObjectURL(f);
    if (f.type.indexOf("video/") === 0) {
      var v = document.createElement("video"); v.src = u; v.loop = true; v.muted = true; v.playsInline = true; v.play();
      cloneMedia[idx] = { bg: v };
    } else {
      var im = new Image(); im.src = u;
      cloneMedia[idx] = { bg: im };
    }
    var st = document.getElementById("cStat" + idx);
    if (st) st.textContent = "Ready: " + f.name.slice(0, 14);
  }

  function applyClonedProject() {
    if (!detectedScenes.length) return;
    window.loadCustomStudioProject({
      uid: "clone_" + Date.now(), title: "Cloned Reel", grad: "linear-gradient(135deg,#6d28d9,#ec4899)",
      watermark: "@ANJANI", lut: "cyber", scenes: detectedScenes
    }, cloneMedia, refVideoFile);
    document.getElementById("clonerModal").classList.remove("open");
  }

  function openSlideshowModal() {
    slideFiles = [];
    document.getElementById("multiPhotoLbl").childNodes[0].nodeValue = "Select Multiple Photos (2 to 10)";
    document.getElementById("slideModal").classList.add("open");
  }

  function setSlidePhotos(inp) {
    slideFiles = Array.prototype.slice.call(inp.files || [], 0, 10);
    document.getElementById("multiPhotoLbl").childNodes[0].nodeValue = slideFiles.length + " Photos Selected";
  }

  function buildPhotoSlideshow() {
    if (!slideFiles.length) { alert("Kripya kam se kam 1 photo chunein."); return; }
    var beat = document.getElementById("slideBeatSel").value;
    var title = document.getElementById("slideTitleTxt").value.trim();
    var mStore = {}, scenes = [];
    for (var i = 0; i < slideFiles.length; i++) {
      var im = new Image(); im.src = URL.createObjectURL(slideFiles[i]);
      mStore[i] = { bg: im };
      scenes.push({
        id: "S" + (i + 1), dur: 2.5, speed: 1, anim: "zoom_in",
        trans: i === 0 ? "fade" : "flash", bg: ["#111827", "#1e1b4b"],
        text: i === 0 ? title : "", sub: "", particles: beat === "lofi" ? "bokeh" : "sakura"
      });
    }
    window.loadCustomStudioProject({
      uid: "slide_" + Date.now(), title: title || "Photo Beat Reel", grad: "linear-gradient(135deg,#0d9488,#2563eb)",
      watermark: "@ANJANI", lut: beat === "lofi" ? "moody" : "pastel", scenes: scenes
    }, mStore, null, beat);
    document.getElementById("slideModal").classList.remove("open");
  }

  return { openClonerModal: openClonerModal, analyzeRefVideo: analyzeRefVideo, generateClonePrompts: generateClonePrompts, copyClonePrompt: copyClonePrompt, setCloneSlot: setCloneSlot, applyClonedProject: applyClonedProject, openSlideshowModal: openSlideshowModal, setSlidePhotos: setSlidePhotos, buildPhotoSlideshow: buildPhotoSlideshow };
})();

window.openClonerModal = window.CR_CLONE.openClonerModal;
window.analyzeRefVideo = window.CR_CLONE.analyzeRefVideo;
window.generateClonePrompts = window.CR_CLONE.generateClonePrompts;
window.copyClonePrompt = window.CR_CLONE.copyClonePrompt;
window.setCloneSlot = window.CR_CLONE.setCloneSlot;
window.applyClonedProject = window.CR_CLONE.applyClonedProject;
window.openSlideshowModal = window.CR_CLONE.openSlideshowModal;
window.setSlidePhotos = window.CR_CLONE.setSlidePhotos;
window.buildPhotoSlideshow = window.CR_CLONE.buildPhotoSlideshow;
        
