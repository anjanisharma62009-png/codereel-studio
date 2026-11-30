window.CR_FX = (function () {
  var actx = null, analyser = null, freqData = null, streamDest = null;

  function setupAudio(audioEl) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC || !audioEl) return null;
      if (!actx) actx = new AC();
      if (actx.state === "suspended") actx.resume();
      if (!audioEl._crConnected) {
        var src = actx.createMediaElementSource(audioEl);
        analyser = actx.createAnalyser();
        analyser.fftSize = 64;
        freqData = new Uint8Array(analyser.frequencyBinCount);
        streamDest = actx.createMediaStreamDestination();
        src.connect(analyser);
        analyser.connect(actx.destination);
        analyser.connect(streamDest);
        audioEl._crConnected = true;
      }
      return streamDest ? streamDest.stream : null;
    } catch (e) { return null; }
  }

  function getBassLevel() {
    if (!analyser || !freqData) return 0;
    analyser.getByteFrequencyData(freqData);
    var sum = freqData[0] + freqData[1] + freqData[2] + freqData[3];
    return Math.min(1, sum / (4 * 255));
  }

  function drawMediaSmart(ctx, el, W, H, zoom, panX, panY, blurBg) {
    var iw = el.videoWidth || el.naturalWidth || W;
    var ih = el.videoHeight || el.naturalHeight || H;
    if (!iw || !ih) return;

    if (blurBg) {
      var coverScale = Math.max(W / iw, H / ih) * 1.1;
      ctx.save();
      ctx.filter = "blur(18px) brightness(0.55)";
      ctx.drawImage(el, (W - iw * coverScale) / 2, (H - ih * coverScale) / 2, iw * coverScale, ih * coverScale);
      ctx.restore();
    }

    var fitScale = blurBg ? Math.min(W / iw, H / ih) : Math.max(W / iw, H / ih);
    var dw = iw * fitScale, dh = ih * fitScale;
    ctx.save();
    ctx.translate(W / 2 + panX, H / 2 + panY);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(el, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  function drawImpactFrame(ctx, W, H, prog) {
    var inv = 1 - prog;
    ctx.save();
    ctx.fillStyle = prog < 0.45 ? "rgba(255,255,255," + inv + ")" : "rgba(0,0,0," + inv + ")";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = prog < 0.45 ? "#000000" : "#ffffff";
    ctx.lineWidth = 3;
    for (var i = 0; i < 24; i++) {
      var ang = (Math.PI * 2 * i) / 24;
      var r1 = W * (0.18 + prog * 0.25), r2 = H * 0.85;
      ctx.beginPath();
      ctx.moveTo(W / 2 + Math.cos(ang) * r1, H / 2 + Math.sin(ang) * r1);
      ctx.lineTo(W / 2 + Math.cos(ang) * r2, H / 2 + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function applyEasing(t, type) {
    if (type === "easeInOut") return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    if (type === "bounce") {
      var c4 = (2 * Math.PI) / 3;
      return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
    }
    return t;
  }

  function encodeDNA(proj) {
    var clean = { title: proj.title, lut: proj.lut, watermark: proj.watermark, blurBg: proj.blurBg, rgbSplit: proj.rgbSplit, scenes: proj.scenes };
    return "CRDNA:" + btoa(unescape(encodeURIComponent(JSON.stringify(clean))));
  }

  function decodeDNA(str) {
    var raw = str.trim();
    if (raw.indexOf("CRDNA:") === 0) raw = decodeURIComponent(escape(atob(raw.slice(6))));
    return JSON.parse(raw);
  }

  function lyricsToScenes(text, vibe) {
    var lines = text.split("\n").map(function (l) { return l.trim(); }).filter(Boolean);
    if (!lines.length) lines = ["CODEREEL STUDIO"];
    var pal = vibe === "impact" ? ["#180422", "#6d28d9"] : vibe === "lofi" ? ["#090d16", "#1e3a8a"] : ["#FFFDFE", "#FFD4E5"];
    var part = vibe === "impact" ? "embers" : vibe === "lofi" ? "bokeh" : "sakura";
    return lines.map(function (ln, idx) {
      return {
        id: "S" + (idx + 1), dur: 2.5, speed: 1, anim: "breathing", ease: "easeInOut",
        trans: idx === 0 ? "fade" : (vibe === "impact" ? "impact" : "flash"),
        bg: pal, text: ln, sub: "", kinetic: "pop", particles: part
      };
    });
  }

  return { setupAudio: setupAudio, getBassLevel: getBassLevel, drawMediaSmart: drawMediaSmart, drawImpactFrame: drawImpactFrame, applyEasing: applyEasing, encodeDNA: encodeDNA, decodeDNA: decodeDNA, lyricsToScenes: lyricsToScenes };
})();
                         
