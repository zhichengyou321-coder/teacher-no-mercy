(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  let activeCleanup = null;

  function getEls() {
    return {
      overlay: document.getElementById('overlay-minigame'),
      badge: document.getElementById('mg-badge'),
      title: document.getElementById('mg-title'),
      stat: document.getElementById('mg-stat-pill'),
      instruction: document.getElementById('mg-instruction'),
      wrap: document.getElementById('mg-canvas-wrap'),
      canvas: document.getElementById('minigame-canvas'),
      actionBtn: document.getElementById('btn-mg-action'),
      skipBtn: document.getElementById('btn-mg-skip')
    };
  }

  function setupCanvas(canvas, wrap) {
    const rect = wrap.getBoundingClientRect();
    const w = Math.max(280, Math.floor(rect.width));
    const h = Math.max(300, Math.floor(rect.height));
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function closeMinigame() {
    if (activeCleanup) {
      activeCleanup();
      activeCleanup = null;
    }
    const ui = getEls();
    ui.overlay.classList.add('hidden');
    ui.actionBtn.classList.add('hidden');
  }

  function drawComicText(ctx, text, x, y, size, fill = '#FFD93D', stroke = '#1A1A2E') {
    ctx.save();
    ctx.font = `900 ${size}px "Noto Sans TC", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(4, size * 0.2);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // ==================== MINIGAME 1: ANGRY BIRDS CHAIR LAUNCH ====================
  function startChairLaunchGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🪑 國語課必殺';
    ui.title.textContent = '拖曳彈射椅子出教室！';
    ui.stat.textContent = '拉弓準備中';
    ui.instruction.textContent = '👉 按住椅子往左後方拖曳拉弓，放手把屁孩連椅彈出窗外！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);

    const anchorX = w * 0.25;
    const anchorY = h * 0.62;
    const groundY = h * 0.84;
    const wallX = w * 0.56;
    const winTop = h * 0.22;
    const winBot = h * 0.58;
    const maxPull = Math.min(95, w * 0.24);

    let phase = 'aim'; // 'aim' | 'flying' | 'done'
    let dragging = false;
    let chairX = anchorX;
    let chairY = anchorY;
    let vx = 0;
    let vy = 0;
    let angle = 0;
    let windowBroken = false;
    let bounceCount = 0;
    let rafId = null;
    const particles = [];
    const popups = [];

    function spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.3) * 9,
          vy: (Math.random() - 0.7) * 9,
          size: 4 + Math.random() * 6,
          color,
          life: 1
        });
      }
    }

    function addPopup(text, x, y, color = '#FFD93D') {
      popups.push({ text, x, y, color, life: 1 });
    }

    function launchChair() {
      if (phase !== 'aim') return;
      phase = 'flying';
      dragging = false;

      let dx = anchorX - chairX;
      let dy = anchorY - chairY;
      // Guarantee satisfying arc right out the classroom window even on light pulls!
      const pullMag = Math.hypot(dx, dy);
      if (pullMag < 28 || dx < 18) {
        dx = maxPull * 0.82;
        dy = -maxPull * 0.48;
      }
      vx = Math.max(8.5, dx * 0.195);
      vy = Math.min(-6.5, dy * 0.195 - 2.6);

      ui.stat.textContent = '🚀 發射中！';
      Game.audio.playSlingshotRelease();
      addPopup('咻——！！', anchorX + 20, anchorY - 40, '#FFD93D');
    }

    function getPos(e) {
      const r = ui.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    const onDown = (e) => {
      if (phase !== 'aim') return;
      ui.canvas.setPointerCapture(e.pointerId);
      dragging = true;
      onMove(e);
    };

    const onMove = (e) => {
      if (!dragging || phase !== 'aim') return;
      const p = getPos(e);
      let dx = p.x - anchorX;
      let dy = p.y - anchorY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxPull) {
        dx = (dx / dist) * maxPull;
        dy = (dy / dist) * maxPull;
      }
      // Keep pull mostly to the left/down for intuitive slingshot feel
      chairX = Math.min(anchorX + 12, anchorX + dx);
      chairY = Math.max(anchorY - 35, Math.min(groundY - 22, anchorY + dy));
      const power = Math.min(100, Math.round((Math.hypot(anchorX - chairX, anchorY - chairY) / maxPull) * 100));
      ui.stat.textContent = `蓄力 ${power}%`;
    };

    const onUp = () => {
      if (!dragging || phase !== 'aim') return;
      launchChair();
    };

    const onSkip = () => {
      closeMinigame();
      onComplete({ distance: 42 });
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = onSkip;

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function drawChairAndBrat(x, y, rot, screaming) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      // Wooden School Chair
      ctx.fillStyle = '#C68B59';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3;
      // Backrest
      ctx.fillRect(-20, -24, 8, 36);
      ctx.strokeRect(-20, -24, 8, 36);
      // Seat
      ctx.fillRect(-20, 6, 36, 8);
      ctx.strokeRect(-20, 6, 36, 8);
      // Legs
      ctx.beginPath();
      ctx.moveTo(-16, 14); ctx.lineTo(-18, 32);
      ctx.moveTo(12, 14); ctx.lineTo(14, 32);
      ctx.stroke();

      // Brat Sitting on Chair
      ctx.fillStyle = ev.avatar.shirtColor || '#FF6B6B';
      ctx.beginPath();
      ctx.roundRect(-10, -14, 22, 22, 6);
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.fillStyle = '#FFD6B0';
      ctx.beginPath();
      ctx.arc(2, -26, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spiky Hair
      ctx.fillStyle = ev.avatar.hairColor || '#1A1A2E';
      ctx.beginPath();
      ctx.arc(2, -31, 14, Math.PI, 0);
      ctx.fill();

      // Face
      ctx.fillStyle = '#1A1A2E';
      if (screaming) {
        ctx.beginPath();
        ctx.arc(-3, -27, 2.5, 0, Math.PI * 2);
        ctx.arc(8, -27, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#C1121F';
        ctx.beginPath();
        ctx.arc(3, -18, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillRect(-5, -28, 5, 2.5);
        ctx.fillRect(5, -28, 5, 2.5);
        ctx.beginPath();
        ctx.arc(3, -20, 4, 0, Math.PI);
        ctx.stroke();
      }
      ctx.restore();
    }

    function loop() {
      ctx.clearRect(0, 0, w, h);

      // Left Half: Classroom Background
      ctx.fillStyle = '#FFF5D6';
      ctx.fillRect(0, 0, wallX, groundY);
      // Mini Chalkboard on classroom wall
      ctx.fillStyle = '#1E4D3B';
      ctx.strokeStyle = '#8C5A32';
      ctx.lineWidth = 4;
      ctx.fillRect(14, h * 0.14, wallX * 0.65, h * 0.24);
      ctx.strokeRect(14, h * 0.14, wallX * 0.65, h * 0.24);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '900 13px "Noto Sans TC", sans-serif';
      ctx.fillText('國語課：坐好！', 24, h * 0.26);

      // Right Half: Outdoor Sunny Sky & Schoolyard!
      ctx.fillStyle = '#90E0EF';
      ctx.fillRect(wallX, 0, w - wallX, groundY);
      // Fluffy Cloud
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(w * 0.78, h * 0.15, 18, 0, Math.PI * 2);
      ctx.arc(w * 0.85, h * 0.14, 22, 0, Math.PI * 2);
      ctx.arc(w * 0.91, h * 0.17, 15, 0, Math.PI * 2);
      ctx.fill();
      // Outdoor Bush Target
      ctx.fillStyle = '#40916C';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w * 0.84, groundY - 12, 34, Math.PI, 0);
      ctx.arc(w * 0.93, groundY - 6, 26, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // Floor / Grass
      ctx.fillStyle = '#DDA15E';
      ctx.fillRect(0, groundY, wallX, h - groundY);
      ctx.fillStyle = '#52B788';
      ctx.fillRect(wallX, groundY, w - wallX, h - groundY);
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, groundY); ctx.lineTo(w, groundY);
      ctx.stroke();

      // Classroom Wall with Open Window!
      ctx.fillStyle = '#E9ECEF';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 4;
      ctx.fillRect(wallX - 10, 0, 20, winTop);
      ctx.strokeRect(wallX - 10, 0, 20, winTop);
      ctx.fillRect(wallX - 10, winBot, 20, groundY - winBot);
      ctx.strokeRect(wallX - 10, winBot, 20, groundY - winBot);

      // Window Glass (before smash!)
      if (!windowBroken) {
        ctx.fillStyle = 'rgba(180, 240, 255, 0.55)';
        ctx.fillRect(wallX - 5, winTop, 10, winBot - winTop);
        ctx.strokeStyle = '#4CC9F0';
        ctx.lineWidth = 2;
        ctx.strokeRect(wallX - 5, winTop, 10, winBot - winTop);
        drawComicText(ctx, '窗外 ➡', wallX + 38, (winTop + winBot) / 2, 14, '#FFFFFF');
      }

      // Giant Wooden Slingshot Back Fork
      ctx.strokeStyle = '#7F4F24';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(anchorX, groundY);
      ctx.lineTo(anchorX, anchorY + 26);
      ctx.lineTo(anchorX - 14, anchorY - 4);
      ctx.moveTo(anchorX, anchorY + 26);
      ctx.lineTo(anchorX + 14, anchorY - 4);
      ctx.stroke();

      // Elastic Bands & Parabolic Trajectory Preview during Aim
      if (phase === 'aim') {
        ctx.strokeStyle = '#D62828';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(anchorX - 12, anchorY - 2);
        ctx.lineTo(chairX, chairY + 6);
        ctx.lineTo(anchorX + 12, anchorY - 2);
        ctx.stroke();

        // Dotted Trajectory Preview
        const pdx = Math.max(18, anchorX - chairX);
        const pdy = anchorY - chairY;
        const pvx = Math.max(8.5, pdx * 0.195);
        const pvy = Math.min(-6.5, pdy * 0.195 - 2.6);
        ctx.fillStyle = '#FF4757';
        for (let step = 1; step <= 14; step++) {
          const t = step * 2.2;
          const px = chairX + pvx * t;
          const py = chairY + pvy * t + 0.5 * 0.36 * t * t;
          if (py > groundY) break;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2.5, 5.5 - step * 0.25), 0, Math.PI * 2);
          ctx.fill();
        }

        if (!dragging) {
          drawComicText(ctx, '⬅ 往後拉！', anchorX + 4, anchorY - 62, 16, '#FFD93D');
        }
      }

      // Physics Update when Flying!
      if (phase === 'flying') {
        chairX += vx;
        chairY += vy;
        vy += 0.36;
        angle += 0.19;

        // Window Smash!
        if (!windowBroken && chairX >= wallX - 14) {
          windowBroken = true;
          Game.audio.playCrash();
          spawnParticles(wallX, chairY, '#90E0EF', 18);
          spawnParticles(wallX, chairY, '#FFD93D', 10);
          addPopup('飛出教室！！💥', wallX + 12, Math.max(55, chairY - 30), '#FF4757');
        }

        // Ground Bounce!
        if (chairY >= groundY - 18) {
          chairY = groundY - 18;
          vy = -Math.abs(vy) * 0.45;
          vx *= 0.68;
          bounceCount++;
          Game.audio.playCrash();
          spawnParticles(chairX, groundY - 8, '#52B788', 12);
          if (bounceCount === 1) {
            addPopup('咚！！落地！', Math.min(w - 60, chairX), groundY - 56, '#FFD93D');
          }
        }

        if (chairX > w + 45 || bounceCount >= 2 || (Math.abs(vx) < 0.6 && bounceCount >= 1)) {
          phase = 'done';
          ui.stat.textContent = '🏆 完美彈飛！';
          addPopup('滾去樹叢反省！', w * 0.62, h * 0.36, '#FFD93D');
          setTimeout(() => {
            closeMinigame();
            onComplete({ distance: Math.round(35 + Math.random() * 25) });
          }, 850);
        }
      }

      drawChairAndBrat(chairX, chairY, angle, dragging || phase !== 'aim');

      // Particles & Popups
      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.vy += 0.22;
        pt.life -= 0.03;
        if (pt.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        ctx.globalAlpha = 1;
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const pp = popups[i];
        pp.y -= 0.9;
        pp.life -= 0.02;
        if (pp.life <= 0) {
          popups.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.min(1, pp.life * 1.6);
        drawComicText(ctx, pp.text, pp.x, pp.y, 22, pp.color);
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINIGAME 2: PE CAMPUS MAP ROUTE RUN ====================
  function drawSchoolCampusMap(ctx, w, h) {
    // Grass base
    ctx.fillStyle = '#B7E4C7';
    ctx.fillRect(0, 0, w, h);

    // Outer School Wall
    ctx.strokeStyle = '#6C757D';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    // School Building (Top-Left)
    ctx.fillStyle = '#FFE5B4';
    ctx.strokeStyle = '#1A1A2E';
    ctx.lineWidth = 3;
    ctx.fillRect(18, 18, w * 0.44, h * 0.19);
    ctx.strokeRect(18, 18, w * 0.44, h * 0.19);
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '900 12px "Noto Sans TC", sans-serif';
    ctx.fillText('🏫 教學大樓', 28, 42);

    // Podium / 司令台 (Top-Right)
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(w * 0.56, 18, w * 0.38, h * 0.14);
    ctx.strokeRect(w * 0.56, 18, w * 0.38, h * 0.14);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🎤 司令台', w * 0.64, 40);

    // Red Clay Running Track / 操場 (Center)
    const cx = w * 0.45;
    const cy = h * 0.55;
    const rx = w * 0.34;
    const ry = h * 0.22;
    ctx.fillStyle = '#E07A5F';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner Grass Field
    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.64, ry * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Track Dashed Lane Line
    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.82, ry * 0.78, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 13px "Noto Sans TC", sans-serif';
    ctx.fillText('🏟️ 操場', cx - 22, cy + 4);

    // Ecological Pond / 生態池 (Right)
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.ellipse(w * 0.86, h * 0.52, w * 0.11, h * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '900 11px "Noto Sans TC", sans-serif';
    ctx.fillText('🐸生態池', w * 0.77, h * 0.53);

    // School Gate (Bottom-Left) & Tuck Shop (Bottom-Right)
    ctx.fillStyle = '#ADB5BD';
    ctx.fillRect(18, h - 42, w * 0.28, 26);
    ctx.strokeRect(18, h - 42, w * 0.28, 26);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🚪 校門口', 26, h - 25);

    ctx.fillStyle = '#FFAFCC';
    ctx.fillRect(w * 0.66, h - 42, w * 0.28, 26);
    ctx.strokeRect(w * 0.66, h - 42, w * 0.28, 26);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🏪 合作社', w * 0.70, h - 25);
  }

  function startMapRunGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🗺️ 體育課必殺';
    ui.title.textContent = '手指畫校園路線罰跑！';
    ui.stat.textContent = '已畫 0 公尺';
    ui.instruction.textContent = '✍️ 用手指在學校地圖隨便畫超長路線，畫完放手或按起跑！';
    ui.actionBtn.textContent = '🏃 路線畫好了！立刻罰跑！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);

    let phase = 'draw'; // 'draw' | 'run' | 'done'
    let drawing = false;
    const path = [];
    let totalPx = 0;
    let runnerIdx = 0;
    let rafId = null;
    let stepTick = 0;
    const screams = ['老師我腳要斷了！', '為什麼畫這麼彎嗚嗚！', '喘不過氣啦！', '我不敢搗蛋了！'];
    let currentScream = screams[0];

    function getPos(e) {
      const r = ui.canvas.getBoundingClientRect();
      return {
        x: Math.max(14, Math.min(w - 14, e.clientX - r.left)),
        y: Math.max(14, Math.min(h - 14, e.clientY - r.top))
      };
    }

    function beginRunning() {
      if (phase !== 'draw' || path.length < 4) return;
      phase = 'run';
      drawing = false;
      runnerIdx = 0;
      ui.actionBtn.classList.add('hidden');
      ui.instruction.textContent = '🏃 跑起來！！沒跑完不准停下來！！';
      Game.audio.playTitForTat();
    }

    const onDown = (e) => {
      if (phase !== 'draw') return;
      ui.canvas.setPointerCapture(e.pointerId);
      drawing = true;
      const p = getPos(e);
      if (path.length === 0) {
        path.push(p);
      } else {
        const last = path[path.length - 1];
        totalPx += Math.hypot(p.x - last.x, p.y - last.y);
        path.push(p);
      }
    };

    const onMove = (e) => {
      if (!drawing || phase !== 'draw') return;
      const p = getPos(e);
      const last = path[path.length - 1];
      const d = Math.hypot(p.x - last.x, p.y - last.y);
      if (d >= 7) {
        path.push(p);
        totalPx += d;
        const meters = Math.round(totalPx * 1.4);
        ui.stat.textContent = `已畫 ${meters} 公尺`;
        if (totalPx >= 75) {
          ui.actionBtn.classList.remove('hidden');
        }
      }
    };

    const onUp = () => {
      if (!drawing || phase !== 'draw') return;
      drawing = false;
      // Auto-start if user drew a generous continuous route!
      if (totalPx >= 180) {
        beginRunning();
      }
    };

    const onSkip = () => {
      closeMinigame();
      onComplete({ meters: Math.max(800, Math.round(totalPx * 1.4)) });
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.actionBtn.onclick = beginRunning;
    ui.skipBtn.onclick = onSkip;

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.actionBtn.onclick = null;
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      drawSchoolCampusMap(ctx, w, h);

      // Draw User's Red Running Route
      if (path.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();

        ctx.strokeStyle = '#FF4757';
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();
        ctx.restore();

        // Start & Finish Flags
        const startPt = path[0];
        const endPt = path[path.length - 1];
        drawComicText(ctx, '🚩起點', startPt.x, startPt.y - 16, 12, '#FFD93D');
        drawComicText(ctx, '🏁終點', endPt.x, endPt.y - 16, 12, '#72EFDD');
      } else {
        drawComicText(ctx, '✍️ 在地圖上畫出罰跑路線！', w / 2, h * 0.42, 18, '#FFD93D');
      }

      // Runner Animation
      if (phase === 'run' || phase === 'done') {
        const pt = path[Math.min(Math.floor(runnerIdx), path.length - 1)];
        if (phase === 'run') {
          const speed = Math.max(0.7, path.length / 105);
          runnerIdx += speed;
          stepTick++;
          if (stepTick % 14 === 0) {
            Game.audio.playClick();
          }
          if (stepTick % 35 === 0) {
            currentScream = screams[Math.floor(Math.random() * screams.length)];
          }
          if (runnerIdx >= path.length - 1) {
            phase = 'done';
            Game.audio.playCrash();
            const meters = Math.max(400, Math.round(totalPx * 1.4));
            ui.stat.textContent = `跑完 ${meters} 公尺！`;
            setTimeout(() => {
              closeMinigame();
              onComplete({ meters });
            }, 850);
          }
        }

        // Draw Tiny Exhausted Running Brat
        ctx.save();
        ctx.translate(pt.x, pt.y);
        if (phase === 'done') {
          // Collapsed Faceplant!
          ctx.rotate(Math.PI / 2);
        } else {
          ctx.translate(0, Math.sin(stepTick * 0.7) * 4);
        }
        ctx.fillStyle = ev.avatar.shirtColor || '#4EA8DE';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 6, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#FFD6B0';
        ctx.beginPath();
        ctx.arc(0, -8, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#1A1A2E';
        ctx.beginPath();
        ctx.arc(-4, -9, 2, 0, Math.PI * 2);
        ctx.arc(4, -9, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        const bubbleMsg = phase === 'done' ? '趴地吐舌頭…😵' : currentScream;
        drawComicText(ctx, bubbleMsg, Math.max(70, Math.min(w - 70, pt.x)), Math.max(26, pt.y - 28), 13, '#FFFFFF');
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  // ==================== MINIGAME 3: BOSS CAMPUS CHAIR DRAG RAMPAGE ====================
  function startBossChairDragGame(boss, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🪑 終極處刑';
    ui.title.textContent = '繩子拖恐龍家長暴走！';
    ui.stat.textContent = '10.0 秒';
    ui.instruction.textContent = '🔥 手指在校園瘋狂拖曳甩尾！撞牆、磨地板、撞暴衝野孩子！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);

    const DURATION = 10.0;
    const startTime = performance.now();
    let rafId = null;
    let finished = false;

    // Teacher (dragged by player)
    const teacher = { x: w * 0.5, y: h * 0.45, tx: w * 0.5, ty: h * 0.45 };
    // Tied-up Boss on Chair (spring-inertia physics!)
    const chair = { x: w * 0.5, y: h * 0.65, vx: 0, vy: 0, rot: 0, hitCooldown: 0 };
    const ropeLen = 58;

    let wallHits = 0;
    let kidHits = 0;
    const skidMarks = [];
    const sparks = [];
    const popups = [];

    // Campus Obstacles (Pillars & Planter)
    const obstacles = [
      { x: w * 0.28, y: h * 0.34, r: 22, label: '柱子' },
      { x: w * 0.74, y: h * 0.68, r: 24, label: '花圃' }
    ];

    // 5 Wild Running Kids zooming around the campus!
    const wildKids = [];
    const kidColors = ['#FF6B6B', '#4EA8DE', '#FF9F1C', '#9B5DE5', '#2EC4B6'];
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5 + 0.4;
      wildKids.push({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * (0.2 + Math.random() * 0.6),
        vx: Math.cos(ang) * (2.6 + Math.random() * 1.4),
        vy: Math.sin(ang) * (2.6 + Math.random() * 1.4),
        color: kidColors[i],
        cd: 0
      });
    }

    function addSpark(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        sparks.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 9,
          vy: (Math.random() - 0.5) * 9,
          size: 3 + Math.random() * 5,
          color,
          life: 1
        });
      }
    }

    function addPop(text, x, y, color = '#FFD93D') {
      popups.push({
        text,
        x: Math.max(55, Math.min(w - 55, x)),
        y: Math.max(30, Math.min(h - 30, y)),
        color,
        life: 1
      });
    }

    function updateTarget(e) {
      const r = ui.canvas.getBoundingClientRect();
      teacher.tx = Math.max(22, Math.min(w - 22, e.clientX - r.left));
      teacher.ty = Math.max(22, Math.min(h - 22, e.clientY - r.top));
    }

    let pointerDown = false;
    const onDown = (e) => {
      pointerDown = true;
      ui.canvas.setPointerCapture(e.pointerId);
      updateTarget(e);
    };
    const onMove = (e) => {
      if (pointerDown) updateTarget(e);
    };
    const onUp = () => {
      pointerDown = false;
    };

    const onSkip = () => {
      if (finished) return;
      finished = true;
      closeMinigame();
      onComplete({ wallHits: Math.max(3, wallHits), kidHits: Math.max(2, kidHits) });
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = onSkip;

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      const elapsed = (performance.now() - startTime) / 1000;
      const remain = Math.max(0, DURATION - elapsed);
      ui.stat.textContent = `${remain.toFixed(1)} 秒｜撞擊 ${wallHits + kidHits}`;

      if (remain <= 0 && !finished) {
        finished = true;
        Game.audio.playBossKO();
        closeMinigame();
        onComplete({ wallHits, kidHits });
        return;
      }

      // Move Teacher smoothly toward finger/mouse (if idle, gently patrol so wild kids still collide!)
      teacher.x += (teacher.tx - teacher.x) * 0.28;
      teacher.y += (teacher.ty - teacher.y) * 0.28;

      // Rope Spring-Whip Physics for Boss Chair!
      const dx = teacher.x - chair.x;
      const dy = teacher.y - chair.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > ropeLen) {
        const pull = (dist - ropeLen) * 0.14;
        chair.vx += (dx / dist) * pull;
        chair.vy += (dy / dist) * pull;
      }

      chair.vx *= 0.935;
      chair.vy *= 0.935;
      chair.x += chair.vx;
      chair.y += chair.vy;
      const speed = Math.hypot(chair.vx, chair.vy);
      chair.rot += speed * 0.045;
      if (chair.hitCooldown > 0) chair.hitCooldown--;

      // Floor Grinding Skid Marks & Friction Sparks when whipping fast!
      if (speed > 4.2) {
        skidMarks.push({ x: chair.x, y: chair.y, alpha: 0.55 });
        if (skidMarks.length > 75) skidMarks.shift();
        if (Math.random() < 0.35) {
          addSpark(chair.x, chair.y, '#FFD93D', 2);
        }
      }

      // Outer School Wall Collisions!
      const pad = 26;
      let hitWallNow = false;
      if (chair.x < pad) { chair.x = pad; chair.vx = Math.abs(chair.vx) * 0.88 + 3; hitWallNow = true; }
      if (chair.x > w - pad) { chair.x = w - pad; chair.vx = -Math.abs(chair.vx) * 0.88 - 3; hitWallNow = true; }
      if (chair.y < pad) { chair.y = pad; chair.vy = Math.abs(chair.vy) * 0.88 + 3; hitWallNow = true; }
      if (chair.y > h - pad) { chair.y = h - pad; chair.vy = -Math.abs(chair.vy) * 0.88 - 3; hitWallNow = true; }

      if (hitWallNow && chair.hitCooldown === 0) {
        wallHits++;
        chair.hitCooldown = 14;
        Game.audio.playCrash();
        addSpark(chair.x, chair.y, '#FF4757', 12);
        addPop(wallHits % 2 === 0 ? '撞牆！！咚！' : '磨地板火花！💥', chair.x, chair.y - 22, '#FF4757');
      }

      // Campus Pillar / Planter Collisions
      obstacles.forEach((ob) => {
        const ox = chair.x - ob.x;
        const oy = chair.y - ob.y;
        const od = Math.hypot(ox, oy) || 1;
        const minDist = ob.r + 22;
        if (od < minDist) {
          const nx = ox / od;
          const ny = oy / od;
          chair.x = ob.x + nx * minDist;
          chair.y = ob.y + ny * minDist;
          chair.vx = nx * Math.max(5, speed * 0.9);
          chair.vy = ny * Math.max(5, speed * 0.9);
          if (chair.hitCooldown === 0) {
            wallHits++;
            chair.hitCooldown = 14;
            Game.audio.playCrash();
            addSpark(chair.x, chair.y, '#FFD93D', 12);
            addPop(`撞${ob.label}！哐當！`, ob.x, ob.y - 26, '#FFD93D');
          }
        }
      });

      // Update & Collide Wild Running Kids!
      wildKids.forEach((kid) => {
        kid.x += kid.vx;
        kid.y += kid.vy;
        if (kid.x < 20 || kid.x > w - 20) kid.vx *= -1;
        if (kid.y < 20 || kid.y > h - 20) kid.vy *= -1;
        if (kid.cd > 0) kid.cd--;

        const kd = Math.hypot(kid.x - chair.x, kid.y - chair.y);
        if (kd < 36 && kid.cd === 0) {
          kidHits++;
          kid.cd = 28;
          const nx = (chair.x - kid.x) / (kd || 1);
          const ny = (chair.y - kid.y) / (kd || 1);
          chair.vx += nx * 7;
          chair.vy += ny * 7;
          kid.vx = -nx * 3.8;
          kid.vy = -ny * 3.8;
          Game.audio.playKidCollide();
          addSpark(kid.x, kid.y, '#72EFDD', 14);
          addPop('野孩子正面撞飛！！', chair.x, chair.y - 28, '#72EFDD');
        }
      });

      // ==================== RENDER ARENA ====================
      ctx.clearRect(0, 0, w, h);
      drawSchoolCampusMap(ctx, w, h);

      // Skid Marks on Campus Floor
      skidMarks.forEach((sm) => {
        ctx.fillStyle = `rgba(120, 60, 20, ${sm.alpha})`;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, 6, 0, Math.PI * 2);
        ctx.fill();
        sm.alpha *= 0.985;
      });

      // Obstacles (Pillars & Planter)
      obstacles.forEach((ob) => {
        ctx.fillStyle = ob.label === '花圃' ? '#FF9F1C' : '#ADB5BD';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        drawComicText(ctx, ob.label, ob.x, ob.y, 11, '#FFFFFF');
      });

      // Wild Running Kids!
      wildKids.forEach((kid) => {
        ctx.save();
        ctx.translate(kid.x, kid.y);
        ctx.fillStyle = kid.color;
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 11px "Noto Sans TC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('野孩', 0, 4);
        ctx.restore();
      });

      // Braided Rope Connecting Teacher & Boss Chair
      ctx.save();
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(teacher.x, teacher.y);
      ctx.lineTo(chair.x, chair.y);
      ctx.stroke();

      ctx.strokeStyle = '#DDA15E';
      ctx.lineWidth = 4;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(teacher.x, teacher.y);
      ctx.lineTo(chair.x, chair.y);
      ctx.stroke();
      ctx.restore();

      // Tied-up Boss on Wooden Chair!
      ctx.save();
      ctx.translate(chair.x, chair.y);
      ctx.rotate(chair.rot);
      // Wooden chair base
      ctx.fillStyle = '#C68B59';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3.5;
      ctx.fillRect(-19, -19, 38, 38);
      ctx.strokeRect(-19, -19, 38, 38);
      // Boss head tied onto chair
      ctx.fillStyle = '#FFD1A9';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rope X across boss
      ctx.strokeStyle = '#D4A373';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -16); ctx.lineTo(16, 16);
      ctx.moveTo(16, -16); ctx.lineTo(-16, 16);
      ctx.stroke();
      // Swollen dizzy face
      ctx.fillStyle = '#FF4757';
      ctx.beginPath();
      ctx.arc(-6, 3, 4, 0, Math.PI * 2);
      ctx.arc(6, 3, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      drawComicText(ctx, '救命啊啊！', chair.x, chair.y - 28, 12, '#FFFFFF');

      // Running Teacher Avatar (Player Finger Point)
      ctx.save();
      ctx.translate(teacher.x, teacher.y);
      ctx.fillStyle = '#2B2D42';
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 18px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👩‍🏫', 0, 1);
      ctx.restore();

      if (!pointerDown && elapsed < 2.2) {
        drawComicText(ctx, '👆 按住拖曳甩尾撞牆！', w / 2, h * 0.88, 16, '#FFD93D');
      }

      // Sparks & Popups
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.05;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
        ctx.globalAlpha = 1;
      }

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 1;
        p.life -= 0.024;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.globalAlpha = Math.min(1, p.life * 1.5);
        drawComicText(ctx, p.text, p.x, p.y, 17, p.color);
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
  }

  Game.minigames = {
    startChairLaunchGame,
    startMapRunGame,
    startBossChairDragGame,
    closeMinigame
  };
})(window);
