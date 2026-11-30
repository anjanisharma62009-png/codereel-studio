// ============================================================================
// CodeReel Studio V5 Pro — Render Engine, FX & Video Exporter (File 4 of 5)
// ============================================================================

window.CodeReelEngine = (function () {
  const cv = document.getElementById("cv");
  const ctx = cv.getContext("2d");

  const offCv = document.createElement("canvas");
  const offCtx = offCv.getContext("2d", { willReadFrequently: true });

  // Particle Pool
  const particles = Array.from({ length: 48 }, () => ({
    x: Math.random() * 1000,
    y: Math.random() * 1000,
    r: 2.5 + Math.random() * 5.5,
    vx: -0.6 - Math.random() * 0.9,
    vy: 0.9 + Math.random() * 1.8,
    a: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.04
  }));

  function getVal(id, fallback) {
    const el = document.getElementById(id);
    return el ? el.value : fallback;
  }

  function buildFilterString(projectLut) {
    const lut = getVal("lutSelect", projectLut || "none");
    const br = +getVal("brightness", 100);
    const ct = +getVal("contrast", 100);
    let base = `brightness(${br}%) contrast(${ct}%)`;

    if (lut === "pastel") return `${base} brightness(1.06) saturate(1.18)`;
    if (lut === "golden") return `${base} sepia(0.28) saturate(1.32)`;
    if (lut === "moody") return `${base} contrast(1.18) brightness(0.88) saturate(0.9)`;
    if (lut === "cyber") return `${base} contrast(1.15) saturate(1.55) hue-rotate(-12deg)`;
    if (lut === "bw") return `${base} grayscale(1) contrast(1.15)`;
    if (lut === "vintage") return `${base} sepia(0.45) contrast(0.95) brightness(0.95)`;
    return base;
  }

  function drawCover(el, W, H) {
    const iw = el.videoWidth || el.naturalWidth || el.width || W;
    const ih = el.videoHeight || el.naturalHeight || el.height || H;
    if (!iw || !ih) return;
    const scale = Math.max(W / iw, H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    ctx.drawImage(el, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  function drawChroma(el, x, y, w, h) {
    const mode = getVal("chromaMode", "none");
    if (mode === "none") {
      ctx.drawImage(el, x, y, w, h);
      return;
    }

    const cw = 270;
    const ch = 480;
    offCv.width = cw;
    offCv.height = ch;
    offCtx.clearRect(0, 0, cw, ch);
    offCtx.drawImage(el, 0, 0, cw, ch);

    const img = offCtx.getImageData(0, 0, cw, ch);
    const d = img.data;
    const sens = +getVal("chromaSens", 65);

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      if (mode === "green" && g > 95 && g - Math.max(r, b) > (128 - sens)) {
        d[i + 3] = 0;
      } else if (mode === "white" && r > (255 - sens) && g > (255 - sens) && b > (255 - sens)) {
        d[i + 3] = 0;
      }
    }

    offCtx.putImageData(img, 0, 0);
    ctx.drawImage(offCv, x, y, w, h);
  }

  function drawParticles(type, W, H, spd, playing) {
    if (!type || type === "none") return;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (playing) {
        if (type === "rain") {
          p.x = (p.x - 1.5 * spd + W) % W;
          p.y = (p.y + 9 * spd) % H;
        } else if (type === "embers") {
          p.x = (p.x + Math.sin(p.a) * 0.8 + W) % W;
          p.y = (p.y - (1.2 + p.r * 0.25) * spd + H) % H;
          p.a += 0.04;
        } else {
          p.x = (p.x + p.vx * spd + W) % W;
          p.y = (p.y + p.vy * spd) % H;
          p.a += p.spin;
        }
      }

      if (type === "rain") {
        ctx.strokeStyle = "rgba(180, 215, 255, 0.45)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 4, p.y + 18);
        ctx.stroke();
      } else if (type === "sakura") {
        ctx.fillStyle = "rgba(255, 130, 178, 0.82)";
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r * 1.2, p.r * 0.65, p.a, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === "embers") {
        ctx.fillStyle = "rgba(255, 135, 35, 0.85)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (type === "bokeh") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawTextOverlay(sc, W, H, localT) {
    if (!sc.text && !sc.sub) return;
    const pos = sc.textPos || "center";
    const baseY = pos === "top" ? H * 0.2 : pos === "bottom" ? H * 0.78 : H * 0.49;
    const slideOffset = sc.trans === "slide_up" && localT < 0.4 ? (1 - localT / 0.4) * 40 : 0;
    const alpha = Math.min(1, localT / 0.25);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.textAlign = "center";
    ctx.shadowColor = "rgba(0, 0, 0, 0.75)";
    ctx.shadowBlur = 14;

    if (sc.text) {
      ctx.fillStyle = sc.textColor || "#ffffff";
      ctx.font = `900 ${Math.round(W * 0.068)}px system-ui, sans-serif`;
      ctx.fillText(sc.text, W / 2, baseY + slideOffset);
    }
    if (sc.sub) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
      ctx.font = `600 ${Math.round(W * 0.036)}px system-ui, sans-serif`;
      ctx.fillText(sc.sub, W / 2, baseY + Math.round(W * 0.075) + slideOffset);
    }
    ctx.restore();
  }

  function render(project, mediaStore, t, playing) {
    const W = cv.width;
    const H = cv.height;
    if (!project || !project.scenes || !project.scenes.length) return 0;

    let sIdx = project.scenes.findIndex((s) => t >= s.start && t < s.end);
    if (sIdx < 0) sIdx = project.scenes.length - 1;
    const sc = project.scenes[sIdx];
    const spd = sc.speed || 1;
    const localT = Math.max(0, t - sc.start);

    // Camera Animation & Transition Transforms
    let zoom = 1, panX = 0, shakeX = 0, shakeY = 0, slideY = 0;
    if (sc.anim === "zoom_in" || sc.anim === "parallax") zoom = 1 + localT * 0.025 * spd;
    if (sc.anim === "zoom_out") zoom = Math.max(1, 1.24 - localT * 0.03 * spd);
    if (sc.anim === "pan_left") panX = -localT * 14 * spd;
    if (sc.anim === "pan_right") panX = localT * 14 * spd;

    if (sc.trans === "zoom_pop" && localT < 0.35) zoom += (0.35 - localT) * 0.85;
    if (sc.trans === "shake" && localT < 0.38) {
      shakeX = (Math.random() - 0.5) * 18;
      shakeY = (Math.random() - 0.5) * 18;
    }
    if (sc.trans === "slide_up" && localT < 0.35) {
      slideY = (1 - localT / 0.35) * 60;
    }

    ctx.save();
    ctx.translate(shakeX, shakeY + slideY);
    ctx.filter = buildFilterString(project.lut);

    // 1. Gradient Background
    const bgColors = sc.bg && sc.bg.length >= 2 ? sc.bg : ["#111118", "#000000"];
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, bgColors[0]);
    grad.addColorStop(1, bgColors[1]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 2. Uploaded Background Image/Video
    const m = mediaStore[sIdx];
    if (m && m.bg) {
      ctx.save();
      ctx.translate(W / 2 + panX, H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);
      drawCover(m.bg, W, H);
      ctx.restore();
    }

    // 3. Uploaded Character Layer (with 3D Parallax & Chroma Key)
    if (m && m.char) {
      const cScale = (+getVal("charScale", 100) / 100) * (sc.anim === "parallax" ? zoom + 0.06 : zoom);
      const cY = +getVal("charY", 0);
      ctx.save();
      ctx.translate(W / 2, H * 0.54 + cY);
      ctx.scale(cScale, cScale);
      ctx.translate(-W / 2, -H * 0.54);
      drawChroma(m.char, W * 0.08, H * 0.12, W * 0.84, H * 0.8);
      ctx.restore();
    }

    // 4. Particle Layer
    drawParticles(sc.particles, W, H, spd, playing);

    // 5. Vignette
    const vig = +getVal("vignette", 20) / 100;
    if (vig > 0) {
      const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.25, W / 2, H / 2, H * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, `rgba(0,0,0,${vig})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);
    }

    // 6. Typography (No Color Filter)
    ctx.filter = "none";
    drawTextOverlay(sc, W, H, localT);

    // 7. Flash / Fade Transitions
    if (sc.trans === "flash" && localT < 0.35 && sIdx > 0) {
      ctx.fillStyle = `rgba(255, 245, 250, ${1 - localT / 0.35})`;
      ctx.fillRect(0, 0, W, H);
    }
    if (sc.trans === "fade" && localT < 0.45) {
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - localT / 0.45})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 8. Watermark
    const wm = getVal("wmText", project.watermark || "");
    if (wm) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.48)";
      ctx.font = "700 14px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(wm, W - 18, H - 18);
    }

    ctx.restore();
    return sIdx;
  }

  function exportCanvas(durationSec, fps, onStart, onDone) {
    try {
      if (typeof MediaRecorder === "undefined" || !cv.captureStream) {
        alert("Video export is device WebView par support nahi karta. Chrome browser mein try karein.");
        return;
      }
      const stream = cv.captureStream(fps || 30);
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
        ? "video/webm;codecs=vp9"
        : "video/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];

      rec.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `CodeReel_V5_${Date.now()}.webm`;
        a.click();
        if (onDone) onDone();
      };

      if (onStart) onStart();
      rec.start();
      setTimeout(() => {
        if (rec.state !== "inactive") rec.stop();
      }, Math.max(1, durationSec) * 1000);
    } catch (err) {
      alert("Export Error: " + err.message);
      if (onDone) onDone();
    }
  }

  return { render, exportCanvas, canvas: cv };
})();
