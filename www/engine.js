(function (global) {
  "use strict";

  const AudioCtx = global.AudioContext || global.webkitAudioContext;

  function createEngine(opts) {
    const canvas = opts.canvas;
    const ctx = canvas.getContext("2d");
    const offCanvas = document.createElement("canvas");
    offCanvas.width = 270;
    offCanvas.height = 480;
    const offCtx = offCanvas.getContext("2d", { willReadFrequently: true });

    let actx = null;
    let synthTimer = null;
    let audioEl = null;

    const particles = Array.from({ length: 44 }, function (_, idx) {
      return {
        x: Math.random() * 1080,
        y: Math.random() * 1080,
        r: 2.5 + Math.random() * 5.5,
        vx: -0.55 - Math.random() * 0.85,
        vy: 0.75 + Math.random() * 1.45,
        a: Math.random() * Math.PI * 2,
        va: (Math.random() - 0.5) * 0.04,
        phase: idx * 0.35
      };
    });

    function ensureAudioContext() {
      if (!AudioCtx) return null;
      if (!actx) actx = new AudioCtx();
      if (actx.state === "suspended") {
        actx.resume().catch(function () {});
      }
      return actx;
    }

    function playTone(freq, dur, type, vol) {
      const c = ensureAudioContext();
      if (!c) return;
      try {
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, c.currentTime);
        gain.gain.setValueAtTime(vol || 0.05, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0008, c.currentTime + (dur || 0.12));
        osc.connect(gain);
        gain.connect(c.destination);
        osc.start();
        osc.stop(c.currentTime + (dur || 0.12));
      } catch (e) {}
    }

    function playUiClick() {
      playTone(540, 0.045, "triangle", 0.045);
    }

    function playStartupSound() {
      const notes = [440, 554.37, 659.25, 880];
      notes.forEach(function (f, i) {
        setTimeout(function () {
          playTone(f, 0.24, "sine", 0.055);
        }, i * 80);
      });
    }

    function setSynthPlaying(isPlaying, enabled) {
      if (synthTimer) {
        clearInterval(synthTimer);
        synthTimer = null;
      }
      if (!isPlaying || !enabled) return;
      const chord = [220, 261.63, 329.63, 293.66];
      let step = 0;
      synthTimer = setInterval(function () {
        playTone(chord[step % chord.length], 0.32, "sine", 0.05);
        if (step % 2 === 0) {
          playTone(82.41, 0.14, "triangle", 0.08);
        }
        step += 1;
      }, 480);
    }

    function setAudioFile(file) {
      if (!file) return null;
      audioEl = new Audio(URL.createObjectURL(file));
      return audioEl;
    }

    function syncAudioPlayback(isPlaying, currentTime, offsetSec, volume01) {
      if (!audioEl) return;
      audioEl.volume = Math.max(0, Math.min(1, volume01));
      if (isPlaying) {
        audioEl.currentTime = (Number(offsetSec) || 0) + currentTime;
        audioEl.play().catch(function () {});
      } else {
        audioEl.pause();
      }
    }

    function drawChromaMedia(el, x, y, w, h, mode, sens) {
      if (!mode || mode === "none") {
        ctx.drawImage(el, x, y, w, h);
        return;
      }
      offCtx.clearRect(0, 0, offCanvas.width, offCanvas.height);
      offCtx.drawImage(el, 0, 0, offCanvas.width, offCanvas.height);
      const imgData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
      const data = imgData.data;
      const threshold = 125 - (Number(sens) || 65);
      const whiteLimit = 255 - (Number(sens) || 65);

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (mode === "green" && g > 95 && g - Math.max(r, b) > threshold) {
          data[i + 3] = 0;
        } else if (mode === "white" && r > whiteLimit && g > whiteLimit && b > whiteLimit) {
          data[i + 3] = 0;
        }
      }
      offCtx.putImageData(imgData, 0, 0);
      ctx.drawImage(offCanvas, x, y, w, h);
    }

    function buildFilterString(lut, brightness, contrast) {
      const b = (Number(brightness) || 100) / 100;
      const c = (Number(contrast) || 100) / 100;
      const base = "brightness(" + b.toFixed(2) + ") contrast(" + c.toFixed(2) + ")";
      switch (lut) {
        case "pastel":
          return base + " saturate(1.18)";
        case "golden":
          return base + " sepia(0.28) saturate(1.32)";
        case "moody":
          return base + " saturate(0.85) brightness(0.9)";
        case "cyber":
          return base + " saturate(1.5) hue-rotate(-14deg)";
        case "bw":
          return base + " grayscale(1)";
        case "vintage":
          return base + " sepia(0.45) contrast(1.08)";
        default:
          return base;
      }
    }

    function drawParticles(kind, isPlaying, speed, width, height) {
      if (!kind || kind === "none") return;
      const spd = Number(speed) || 1;
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        if (isPlaying) {
          if (kind === "rain") {
            p.x = (p.x - 1.4 * spd + width) % width;
            p.y = (p.y + 8.5 * spd) % height;
          } else {
            p.x = (p.x + p.vx * spd + width) % width;
            p.y = (p.y + p.vy * spd) % height;
            p.a += p.va * spd;
          }
        }

        ctx.save();
        if (kind === "rain") {
          ctx.strokeStyle = "rgba(186, 230, 253, 0.35)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 3, p.y + 14);
          ctx.stroke();
        } else if (kind === "sakura") {
          ctx.fillStyle = "rgba(255, 130, 175, 0.78)";
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r, p.r * 0.62, p.a, 0, Math.PI * 2);
          ctx.fill();
        } else if (kind === "embers") {
          ctx.fillStyle = "rgba(255, 135, 35, 0.82)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    function drawSceneTexts(sc, width, height) {
      const pos = sc.textPos || "center";
      const mainY = pos === "top" ? height * 0.2 : pos === "bottom" ? height * 0.76 : height * 0.48;
      const subY = mainY + 46;
      const scaleFactor = Math.max(0.75, Math.min(1.2, width / 540));

      ctx.textAlign = "center";
      if (sc.text) {
        ctx.save();
        ctx.fillStyle = sc.textColor || "#ffffff";
        ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
        ctx.shadowBlur = 12;
        ctx.font = "900 " + Math.round(34 * scaleFactor) + "px system-ui, sans-serif";
        ctx.fillText(sc.text, width / 2, mainY);
        ctx.restore();
      }
      if (sc.sub) {
        ctx.save();
        ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
        ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
        ctx.shadowBlur = 8;
        ctx.font = "600 " + Math.round(18 * scaleFactor) + "px system-ui, sans-serif";
        ctx.fillText(sc.sub, width / 2, subY);
        ctx.restore();
      }
    }

    function renderFrame(state) {
      const project = state.project;
      const scenes = project.scenes || [];
      if (!scenes.length) return;

      const t = state.currentTime || 0;
      let sIdx = scenes.findIndex(function (s) {
        return t >= s.start && t < s.end;
      });
      if (sIdx < 0) sIdx = scenes.length - 1;

      const sc = scenes[sIdx];
      const spd = Number(sc.speed) || 1;
      const localT = Math.max(0, t - (sc.start || 0));
      const W = canvas.width;
      const H = canvas.height;

      let zoom = 1;
      let panX = 0;
      let shakeX = 0;
      let shakeY = 0;
      let slideY = 0;

      if (sc.anim === "zoom_in" || sc.anim === "parallax") {
        zoom = 1 + localT * 0.025 * spd;
      } else if (sc.anim === "zoom_out") {
        zoom = Math.max(1, 1.24 - localT * 0.028 * spd);
      } else if (sc.anim === "pan_left") {
        panX = -localT * 12 * spd;
      } else if (sc.anim === "pan_right") {
        panX = localT * 12 * spd;
      }

      if (sc.trans === "zoom_pop" && localT < 0.35) {
        zoom += (0.35 - localT) * 0.75;
      } else if (sc.trans === "shake" && localT < 0.35) {
        shakeX = (Math.random() - 0.5) * 16;
        shakeY = (Math.random() - 0.5) * 16;
      } else if (sc.trans === "slide_up" && localT < 0.35) {
        slideY = ((0.35 - localT) / 0.35) * H * 0.35;
      }

      ctx.save();
      ctx.translate(shakeX, shakeY + slideY);
      ctx.filter = buildFilterString(state.lut, state.brightness, state.contrast);

      const bgColors = Array.isArray(sc.bg) && sc.bg.length >= 2 ? sc.bg : ["#111827", "#1f2937"];
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, bgColors[0]);
      grad.addColorStop(1, bgColors[1]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const media = state.mediaStore[sIdx];
      if (media && media.bg) {
        ctx.save();
        ctx.translate(W / 2 + panX, H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);
        ctx.drawImage(media.bg, 0, 0, W, H);
        ctx.restore();
      }

      if (media && media.char) {
        const cScale = ((Number(state.charScale) || 100) / 100) * (sc.anim === "parallax" ? zoom + 0.04 : zoom);
        const cY = Number(state.charY) || 0;
        ctx.save();
        ctx.translate(W / 2, H * 0.55 + cY);
        ctx.scale(cScale, cScale);
        ctx.translate(-W / 2, -H * 0.55);
        drawChromaMedia(media.char, W * 0.08, H * 0.12, W * 0.84, H * 0.8, state.chromaMode, state.chromaSens);
        ctx.restore();
      }

      drawParticles(sc.particles || "none", state.playing, spd, W, H);

      const vig = (Number(state.vignette) || 0) / 100;
      if (vig > 0) {
        const vg = ctx.createRadialGradient(W / 2, H / 2, W * 0.24, W / 2, H / 2, H * 0.76);
        vg.addColorStop(0, "rgba(0, 0, 0, 0)");
        vg.addColorStop(1, "rgba(0, 0, 0, " + vig.toFixed(2) + ")");
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.filter = "none";
      drawSceneTexts(sc, W, H);

      if (sc.trans === "flash" && localT < 0.35 && sIdx > 0) {
        ctx.fillStyle = "rgba(255, 245, 250, " + (1 - localT / 0.35).toFixed(2) + ")";
        ctx.fillRect(0, 0, W, H);
      } else if (sc.trans === "fade" && localT < 0.45) {
        ctx.fillStyle = "rgba(0, 0, 0, " + (1 - localT / 0.45).toFixed(2) + ")";
        ctx.fillRect(0, 0, W, H);
      }

      const wm = state.watermark || project.watermark;
      if (wm) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.46)";
        ctx.font = "700 14px system-ui, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(wm, W - 18, H - 18);
      }

      ctx.restore();
  }
  
