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
    ctx.lineWidth = Math.max(4, size * 0.22);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawMiniBrat(ctx, x, y, ev, opts = {}) {
    const { scale = 1, rot = 0, mood = 'smug', bumps = 0, xray = false, afro = false, green = false } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);

    if (xray) {
      ctx.fillStyle = '#1A1A2E';
      ctx.strokeStyle = '#72EFDD';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, -14, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#E0FBFC';
      ctx.beginPath();
      ctx.arc(0, -16, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1A1A2E';
      ctx.beginPath();
      ctx.arc(-6, -17, 4, 0, Math.PI * 2);
      ctx.arc(6, -17, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-7, -6, 14, 7);
      ctx.restore();
      return;
    }

    // Body
    ctx.fillStyle = (ev && ev.avatar && ev.avatar.shirtColor) || '#FF6B6B';
    ctx.strokeStyle = '#1A1A2E';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(-18, 4, 36, 32, 10);
    ctx.fill();
    ctx.stroke();

    // Giant Charred Afro (when electroshocked!)
    if (afro) {
      ctx.fillStyle = '#1A1A2E';
      [[-20, -28], [-8, -42], [8, -44], [20, -32], [0, -34]].forEach(([ax, ay]) => {
        ctx.beginPath();
        ctx.arc(ax, ay, 15, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Head
    ctx.fillStyle = green ? '#95D5B2' : afro ? '#343A40' : '#FFD6B0';
    ctx.beginPath();
    ctx.arc(0, -14, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hair
    if (!afro) {
      ctx.fillStyle = (ev && ev.avatar && ev.avatar.hairColor) || '#1A1A2E';
      ctx.beginPath();
      ctx.arc(0, -20, 22, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    // Stacked Head Bumps
    for (let b = 0; b < Math.min(3, bumps); b++) {
      ctx.fillStyle = b === 0 ? '#FF4757' : '#FF758F';
      ctx.beginPath();
      ctx.ellipse(0, -38 - b * 9, 13 - b * 2.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Eyes & Mouth
    ctx.strokeStyle = '#1A1A2E';
    ctx.fillStyle = '#1A1A2E';
    ctx.lineWidth = 3;
    if (mood === 'hurt' || mood === 'dizzy') {
      ctx.beginPath();
      ctx.moveTo(-12, -18); ctx.lineTo(-4, -10); ctx.moveTo(-4, -18); ctx.lineTo(-12, -10);
      ctx.moveTo(4, -18); ctx.lineTo(12, -10); ctx.moveTo(12, -18); ctx.lineTo(4, -10);
      ctx.stroke();
      ctx.fillStyle = '#C1121F';
      ctx.beginPath();
      ctx.arc(0, -1, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (mood === 'panic') {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-8, -14, 6, 0, Math.PI * 2);
      ctx.arc(8, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1A1A2E';
      ctx.beginPath();
      ctx.arc(-8, -14, 2, 0, Math.PI * 2);
      ctx.arc(8, -14, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C1121F';
      ctx.beginPath();
      ctx.arc(0, -1, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-8, -14, 3, 0, Math.PI * 2);
      ctx.arc(8, -14, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-9, -2); ctx.quadraticCurveTo(0, -7, 9, -2);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawSchoolCampusMap(ctx, w, h) {
    ctx.fillStyle = '#B7E4C7';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#6C757D';
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, w - 10, h - 10);

    // Building
    ctx.fillStyle = '#FFE5B4';
    ctx.strokeStyle = '#1A1A2E';
    ctx.lineWidth = 3;
    ctx.fillRect(16, 16, w * 0.44, h * 0.17);
    ctx.strokeRect(16, 16, w * 0.44, h * 0.17);
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '900 12px "Noto Sans TC", sans-serif';
    ctx.fillText('🏫 教學大樓', 24, 39);

    // Podium
    ctx.fillStyle = '#FFD166';
    ctx.fillRect(w * 0.56, 16, w * 0.38, h * 0.14);
    ctx.strokeRect(w * 0.56, 16, w * 0.38, h * 0.14);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🎤 司令台', w * 0.64, 37);

    // Red Clay Track
    const cx = w * 0.45;
    const cy = h * 0.54;
    const rx = w * 0.34;
    const ry = h * 0.21;
    ctx.fillStyle = '#E07A5F';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.63, ry * 0.57, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.81, ry * 0.77, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 13px "Noto Sans TC", sans-serif';
    ctx.fillText('🏟️ 操場', cx - 22, cy + 4);

    // Eco Pond
    ctx.fillStyle = '#4CC9F0';
    ctx.beginPath();
    ctx.ellipse(w * 0.86, h * 0.51, w * 0.11, h * 0.095, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1A1A2E';
    ctx.font = '900 11px "Noto Sans TC", sans-serif';
    ctx.fillText('🐸生態池', w * 0.77, h * 0.52);

    // Gate & Tuck Shop
    ctx.fillStyle = '#ADB5BD';
    ctx.fillRect(16, h - 40, w * 0.28, 25);
    ctx.strokeRect(16, h - 40, w * 0.28, 25);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🚪 校門口', 24, h - 23);

    ctx.fillStyle = '#FFAFCC';
    ctx.fillRect(w * 0.66, h - 40, w * 0.28, 25);
    ctx.strokeRect(w * 0.66, h - 40, w * 0.28, 25);
    ctx.fillStyle = '#1A1A2E';
    ctx.fillText('🏪 合作社', w * 0.70, h - 23);
  }

  // ==================== 1. 國語課：8 張桌椅教室畫面・老師站身後彈射椅子撞黑板！ ====================
  function startChairLaunchGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🪑 國語課互動';
    ui.title.textContent = '拉弓彈射椅子撞黑板！';
    ui.stat.textContent = '拉弓蓄力 0%';
    ui.instruction.textContent = '👇 老師站屁孩背後！按住椅子往下往後拉弓，放手直接彈射撞向黑板！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);

    // Classroom Layout: Top Blackboard + 8 Desks & Chairs (2 rows x 4 cols)
    const boardY = 14;
    const boardH = 66;
    const boardLeft = 18;
    const boardW = w - 36;

    const cols = 4;
    const colGap = (w - 44) / cols;
    const desks = [];
    const naughtyIdx = 6; // Back row, 3rd desk (index 6 of 0..7)
    const rowYs = [h * 0.36, h * 0.62];

    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        desks.push({
          idx,
          x: 22 + colGap * (c + 0.5),
          y: rowYs[r],
          isNaughty: idx === naughtyIdx,
          shirt: ['#4CC9F0', '#FFD166', '#95D5B2', '#FFAFCC', '#BDB2FF', '#A0C4FF', '#FF6B6B', '#FDE4CF'][idx],
          ducked: false
        });
      }
    }

    const naughtyDesk = desks[naughtyIdx];
    const anchorX = naughtyDesk.x;
    const anchorY = naughtyDesk.y + 24;
    const teacherX = anchorX;
    const teacherY = Math.min(h - 32, anchorY + 54);
    const maxPull = Math.min(92, h * 0.21);

    let phase = 'aim'; // 'aim' | 'flying' | 'smashed'
    let dragging = false;
    let chairX = anchorX;
    let chairY = anchorY;
    let vx = 0;
    let vy = 0;
    let angle = 0;
    let boardCracked = false;
    let crackX = w * 0.5;
    let crackY = boardY + boardH * 0.55;
    let rafId = null;
    const particles = [];
    const popups = [];

    function spawnParticles(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 11,
          vy: (Math.random() - 0.2) * 9,
          size: 4 + Math.random() * 6,
          color,
          life: 1
        });
      }
    }

    function launchChair() {
      if (phase !== 'aim') return;
      phase = 'flying';
      dragging = false;
      let dx = anchorX - chairX;
      let dy = anchorY - chairY;
      // Guarantee brisk upward launch straight into the classroom blackboard!
      if (Math.hypot(dx, dy) < 22 || dy > -14) {
        dx = (w * 0.5 - anchorX) * 0.22;
        dy = -maxPull * 0.88;
      }
      vx = Math.max(-5.5, Math.min(5.5, dx * 0.14));
      vy = Math.min(-11.5, dy * 0.22 - 4.0);
      ui.stat.textContent = '🚀 直衝黑板！！';
      Game.audio.playSlingshotRelease();
      popups.push({ text: '咻——衝向黑板！！', x: anchorX, y: anchorY - 30, color: '#FFD93D', life: 1 });
    }

    const getPos = (e) => {
      const r = ui.canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const onDown = (e) => {
      if (phase !== 'aim') return;
      try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      dragging = true;
      onMove(e);
    };
    const onMove = (e) => {
      if (!dragging || phase !== 'aim') return;
      const p = getPos(e);
      let dx = p.x - anchorX;
      let dy = p.y - anchorY;
      const dist = Math.hypot(dx, dy);
      if (dist > maxPull) { dx = (dx / dist) * maxPull; dy = (dy / dist) * maxPull; }
      // Pull downward/backward like a slingshot behind the naughty kid!
      chairX = Math.max(30, Math.min(w - 30, anchorX + dx));
      chairY = Math.max(anchorY - 6, Math.min(h - 24, anchorY + Math.max(12, dy)));
      const power = Math.min(100, Math.round((Math.hypot(anchorX - chairX, anchorY - chairY) / maxPull) * 100));
      ui.stat.textContent = `拉弓蓄力 ${power}%`;
    };
    const onUp = () => { if (dragging && phase === 'aim') launchChair(); };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '老師站身後拉滿彈弓，連人帶椅呼嘯穿過全班直撞大黑板！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);

      // Wooden Classroom Floor
      ctx.fillStyle = '#F6E7CB';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(140, 90, 50, 0.16)';
      ctx.lineWidth = 2;
      for (let fy = 95; fy < h; fy += 34) {
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(w, fy); ctx.stroke();
      }

      // Front Wall & GIANT GREEN BLACKBOARD!
      ctx.fillStyle = '#E9ECEF';
      ctx.fillRect(0, 0, w, boardY + boardH + 14);
      ctx.fillStyle = '#1E4D3B';
      ctx.strokeStyle = '#8C5A32';
      ctx.lineWidth = 6;
      ctx.fillRect(boardLeft, boardY, boardW, boardH);
      ctx.strokeRect(boardLeft, boardY, boardW, boardH);
      // Chalk Tray & Eraser
      ctx.fillStyle = '#DDA15E';
      ctx.fillRect(boardLeft + 24, boardY + boardH + 1, 70, 7);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 16px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('📖 國語課・黑板（瞄準這裡！）', w / 2, boardY + 38);

      // Spiderweb Crack on Blackboard when Smashed!
      if (boardCracked) {
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3.5;
        for (let ray = 0; ray < 8; ray++) {
          const ang = (Math.PI * 2 * ray) / 8 + 0.2;
          ctx.beginPath();
          ctx.moveTo(crackX, crackY);
          ctx.lineTo(crackX + Math.cos(ang) * 24, crackY + Math.sin(ang) * 18);
          ctx.lineTo(crackX + Math.cos(ang + 0.18) * 44, crackY + Math.sin(ang + 0.18) * 28);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw ALL 8 Classroom Desks & Chairs!
      desks.forEach((d) => {
        // Wooden School Desk
        ctx.fillStyle = d.isNaughty ? '#FFD166' : '#DDA15E';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 3;
        ctx.fillRect(d.x - 24, d.y - 16, 48, 22);
        ctx.strokeRect(d.x - 24, d.y - 16, 48, 22);

        if (!d.isNaughty) {
          // Quiet Classmate Chair + Sitting Classmate
          ctx.fillStyle = '#C68B59';
          ctx.fillRect(d.x - 14, d.y + 10, 28, 16);
          ctx.strokeRect(d.x - 14, d.y + 10, 28, 16);

          // Tiny Sitting Classmate Watching!
          ctx.fillStyle = d.shirt;
          ctx.beginPath(); ctx.arc(d.x, d.y + 15, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFD6B0';
          ctx.beginPath(); ctx.arc(d.x, d.y + 4, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1A1A2E';
          ctx.beginPath(); ctx.arc(d.x, d.y + 1, 10, Math.PI, 0); ctx.fill();
          if (d.ducked) {
            drawComicText(ctx, '哇！', d.x, d.y - 18, 11, '#FF4757');
          }
        }
      });

      // Teacher Standing Directly Behind the Naughty Kid's Chair!
      ctx.save();
      ctx.translate(teacherX, teacherY);
      ctx.fillStyle = '#2B2D42';
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('👩‍🏫', 0, 1);
      ctx.restore();
      drawComicText(ctx, '老師站後面', teacherX, teacherY + 26, 11, '#FFFFFF');

      // Slingshot Elastic Bands & Upward Aiming Line toward Blackboard
      if (phase === 'aim') {
        ctx.strokeStyle = '#D62828';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(anchorX - 24, anchorY - 4);
        ctx.lineTo(chairX, chairY + 10);
        ctx.lineTo(anchorX + 24, anchorY - 4);
        ctx.stroke();

        // Dotted Trajectory Preview pointing UP to Blackboard!
        const pdx = anchorX - chairX;
        const pdy = Math.min(-24, anchorY - chairY);
        const pvx = Math.max(-5.5, Math.min(5.5, pdx * 0.14));
        const pvy = Math.min(-11.5, pdy * 0.22 - 4.0);
        ctx.fillStyle = '#FF4757';
        for (let step = 1; step <= 14; step++) {
          const px = chairX + pvx * step * 1.4;
          const py = chairY + pvy * step * 1.4;
          if (py < boardY + 12) break;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(2.5, 5.5 - step * 0.2), 0, Math.PI * 2);
          ctx.fill();
        }
        if (!dragging) {
          drawComicText(ctx, '👇 按住調皮小孩椅子往下拉！', w / 2, h * 0.92, 14, '#FFD93D');
        }
      }

      // Launch Physics Toward Blackboard!
      if (phase === 'flying') {
        chairX += vx;
        chairY += vy;
        angle += 0.24;
        if (chairX < 28 || chairX > w - 28) vx *= -0.8;

        // Nearby classmates duck in shock as chair zooms past!
        desks.forEach((d) => {
          if (!d.isNaughty && Math.hypot(d.x - chairX, d.y - chairY) < 62) {
            d.ducked = true;
          }
        });

        // SMASH DIRECTLY INTO THE BLACKBOARD!
        if (chairY <= boardY + boardH - 4) {
          chairY = boardY + boardH - 4;
          phase = 'smashed';
          boardCracked = true;
          crackX = Math.max(boardLeft + 34, Math.min(boardLeft + boardW - 34, chairX));
          crackY = boardY + boardH * 0.52;
          ui.stat.textContent = '💥 撞爆黑板！！';
          Game.audio.playCrash();
          Game.audio.playEraser();
          spawnParticles(crackX, crackY, '#FFFFFF', 26); // Huge chalk dust blast!
          spawnParticles(crackX, crackY, '#C68B59', 14); // Wooden chair splinters!
          spawnParticles(crackX, crackY, '#FFD93D', 12);
          popups.push({ text: '轟！！撞爆黑板！！💥', x: w / 2, y: boardY + boardH + 34, color: '#FF4757', life: 1.2 });
          setTimeout(() => {
            closeMinigame();
            onComplete({ summary: '老師站身後拉滿彈弓，連人帶椅呼嘯越過 7 位同學直撞爆大黑板！' });
          }, 900);
        }
      }

      // Draw Naughty Kid's Chair + Naughty Kid!
      ctx.save();
      ctx.translate(chairX, chairY);
      ctx.rotate(angle);
      ctx.fillStyle = '#C68B59';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3;
      ctx.fillRect(-17, -14, 34, 26);
      ctx.strokeRect(-17, -14, 34, 26);
      ctx.fillStyle = '#8C5A32';
      ctx.fillRect(-17, 10, 34, 7);
      ctx.strokeRect(-17, 10, 34, 7);
      ctx.restore();
      drawMiniBrat(ctx, chairX, chairY - 4, ev, {
        scale: 0.72,
        rot: angle,
        mood: phase === 'smashed' ? 'hurt' : dragging || phase === 'flying' ? 'panic' : 'smug'
      });

      particles.forEach((pt, idx) => {
        pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.22; pt.life -= 0.028;
        if (pt.life <= 0) { particles.splice(idx, 1); return; }
        ctx.globalAlpha = pt.life; ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.size, pt.size); ctx.globalAlpha = 1;
      });
      popups.forEach((pp, idx) => {
        pp.y -= 0.7; pp.life -= 0.02;
        if (pp.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, pp.life * 1.4); drawComicText(ctx, pp.text, pp.x, pp.y, 20, pp.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 2. 體育課：手指畫校園地圖路線罰跑 ====================
  function startMapRunGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🗺️ 體育課互動';
    ui.title.textContent = '手指畫校園地圖罰跑！';
    ui.stat.textContent = '已畫 0 公尺';
    ui.instruction.textContent = '✍️ 用手指在學校地圖隨便畫超長路線，放手立刻開跑！';
    ui.actionBtn.textContent = '🏃 路線畫好了！立刻罰跑！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    let phase = 'draw';
    let drawing = false;
    const path = [];
    let totalPx = 0;
    let runnerIdx = 0;
    let rafId = null;
    let stepTick = 0;
    let drownTimer = 0;
    let micWave = 0;
    let pondEvents = 0;
    let landmarkEvents = 0;
    const mapSparks = [];
    const mapPopups = [];

    // Interactive Campus Landmarks for Map Run!
    const runMarks = {
      building: { x: 16, y: 16, w: w * 0.44, h: h * 0.17, cd: 0 },
      podium: { x: w * 0.56, y: 16, w: w * 0.38, h: h * 0.14, cd: 0 },
      pond: { cx: w * 0.86, cy: h * 0.51, rx: w * 0.12, ry: h * 0.11, cd: 0 },
      track: { cx: w * 0.45, cy: h * 0.54, rx: w * 0.34, ry: h * 0.21, cd: 0 },
      gate: { x: 16, y: h - 40, w: w * 0.28, h: 25, cd: 0 },
      shop: { x: w * 0.66, y: h - 40, w: w * 0.28, h: 25, cd: 0 }
    };

    function addRunSpark(x, y, color, count = 8) {
      for (let i = 0; i < count; i++) {
        mapSparks.push({ x, y, vx: (Math.random() - 0.5) * 7, vy: (Math.random() - 0.5) * 7, size: 3 + Math.random() * 4, color, life: 1 });
      }
    }
    function addRunPop(text, x, y, color = '#FFD93D') {
      mapPopups.push({ text, x: Math.max(68, Math.min(w - 68, x)), y: Math.max(28, Math.min(h - 28, y)), color, life: 1 });
    }
    function ptInBox(px, py, box) {
      return px >= box.x - 10 && px <= box.x + box.w + 10 && py >= box.y - 10 && py <= box.y + box.h + 10;
    }

    const screams = [
      '老師對不起！我錯了嗚嗚！',
      '對不起！以後一定乖乖做操！',
      '老師原諒我…腳要斷了嗚嗚！',
      '對不起老師！不敢再搗蛋了！',
      '哈…哈…老師請大人有大量！'
    ];
    let scream = screams[0];

    const getPos = (e) => {
      const r = ui.canvas.getBoundingClientRect();
      return { x: Math.max(14, Math.min(w - 14, e.clientX - r.left)), y: Math.max(14, Math.min(h - 14, e.clientY - r.top)) };
    };

    function beginRun() {
      if (phase !== 'draw' || path.length < 3) return;
      phase = 'run';
      drawing = false;
      runnerIdx = 0;
      ui.actionBtn.classList.add('hidden');
      ui.instruction.textContent = '🏃 給我跑起來！！沒跑完不准停！';
      Game.audio.playTitForTat();
    }

    const onDown = (e) => {
      if (phase !== 'draw') return;
      try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      drawing = true;
      const p = getPos(e);
      if (path.length) totalPx += Math.hypot(p.x - path[path.length - 1].x, p.y - path[path.length - 1].y);
      path.push(p);
    };
    const onMove = (e) => {
      if (!drawing || phase !== 'draw') return;
      const p = getPos(e);
      const d = Math.hypot(p.x - path[path.length - 1].x, p.y - path[path.length - 1].y);
      if (d >= 7) {
        path.push(p);
        totalPx += d;
        ui.stat.textContent = `已畫 ${Math.round(totalPx * 1.5)} 公尺`;
        if (totalPx >= 60) ui.actionBtn.classList.remove('hidden');
      }
    };
    const onUp = () => {
      if (!drawing || phase !== 'draw') return;
      drawing = false;
      if (totalPx >= 150) beginRun();
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.actionBtn.onclick = beginRun;
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '繞遍全校狂奔 1,200 公尺直接趴地吐舌頭！' }); };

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
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.moveTo(path[0].x, path[0].y);
        for (let i = 1; i < path.length; i++) ctx.lineTo(path[i].x, path[i].y);
        ctx.stroke();
        ctx.restore();

        drawComicText(ctx, '🚩起點', path[0].x, path[0].y - 16, 12, '#FFD93D');
        drawComicText(ctx, '🏁終點', path[path.length - 1].x, path[path.length - 1].y - 16, 12, '#72EFDD');
      } else {
        drawComicText(ctx, '✍️ 用手指在地圖畫超長路線！', w / 2, h * 0.42, 17, '#FFD93D');
      }

      // Podium Broadcast Wave & Pond Drown Ripples on Map Run!
      if (micWave > 0) {
        micWave += 3.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 71, 87, 0.78)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(runMarks.podium.x + runMarks.podium.w / 2, runMarks.podium.y + runMarks.podium.h / 2, micWave, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        if (micWave > 92) micWave = 0;
      }

      if (phase === 'run' || phase === 'done') {
        const pt = path[Math.min(Math.floor(runnerIdx), path.length - 1)];
        if (phase === 'run') {
          // 50% slower than v4.0 (1/6 of original) + interactive campus landmark triggers!
          const pn = runMarks.pond;
          const inPond = Math.pow((pt.x - pn.cx) / pn.rx, 2) + Math.pow((pt.y - pn.cy) / pn.ry, 2) <= 1.1;
          if (pn.cd > 0) pn.cd--;
          if (inPond) {
            drownTimer = 28;
            if (Math.random() < 0.35) addRunSpark(pt.x, pt.y, '#90E0EF', 2);
            if (pn.cd === 0) {
              pondEvents++;
              landmarkEvents++;
              pn.cd = 90;
              Game.audio.playSplashKick();
              addRunSpark(pt.x, pt.y, '#4CC9F0', 14);
              addRunPop('🐸 跑進生態池溺水啦！咕嚕咕嚕！', pt.x, pt.y - 26, '#72EFDD');
            }
          } else if (drownTimer > 0) {
            drownTimer--;
          }

          // Building, Podium, Gate, Shop & Red Track Interactive Triggers!
          if (runMarks.building.cd > 0) runMarks.building.cd--;
          if (ptInBox(pt.x, pt.y, runMarks.building) && runMarks.building.cd === 0) {
            landmarkEvents++; runMarks.building.cd = 100;
            Game.audio.playCrash();
            addRunSpark(pt.x, pt.y, '#FFE5B4', 10);
            addRunPop('🏫 撞上教學大樓！全校笑死！', pt.x, pt.y + 24, '#FFD93D');
          }

          if (runMarks.podium.cd > 0) runMarks.podium.cd--;
          if (ptInBox(pt.x, pt.y, runMarks.podium) && runMarks.podium.cd === 0) {
            landmarkEvents++; runMarks.podium.cd = 100;
            micWave = 8;
            Game.audio.playRecorderBonk();
            addRunSpark(pt.x, pt.y, '#FFD93D', 10);
            addRunPop('🎤 司令台全校廣播：老師我錯了！', pt.x, pt.y + 24, '#FFD93D');
          }

          if (runMarks.gate.cd > 0) runMarks.gate.cd--;
          if (ptInBox(pt.x, pt.y, runMarks.gate) && runMarks.gate.cd === 0) {
            landmarkEvents++; runMarks.gate.cd = 100;
            Game.audio.playBucket();
            addRunSpark(pt.x, pt.y, '#ADB5BD', 10);
            addRunPop('🚪 想逃出校門？警衛攔下來繼續跑！', pt.x + 28, pt.y - 22, '#FFFFFF');
          }

          if (runMarks.shop.cd > 0) runMarks.shop.cd--;
          if (ptInBox(pt.x, pt.y, runMarks.shop) && runMarks.shop.cd === 0) {
            landmarkEvents++; runMarks.shop.cd = 100;
            Game.audio.playClick();
            addRunSpark(pt.x, pt.y, '#FF5D8F', 10);
            addRunPop('🏪 禁止偷買飲料！專心罰跑！', pt.x - 10, pt.y - 22, '#FFAFCC');
          }

          if (runMarks.track.cd > 0) runMarks.track.cd--;
          const tk = runMarks.track;
          const onTrack = Math.pow((pt.x - tk.cx) / tk.rx, 2) + Math.pow((pt.y - tk.cy) / tk.ry, 2) <= 1;
          if (onTrack) {
            if (Math.random() < 0.28) addRunSpark(pt.x, pt.y, '#E07A5F', 1);
            if (runMarks.track.cd === 0) {
              landmarkEvents++; runMarks.track.cd = 120;
              addRunPop('🏟️ 紅土操場狂奔吃紅土！', pt.x, pt.y - 24, '#FF9F1C');
            }
          }

          const baseStep = Math.max(0.13, path.length / 510);
          runnerIdx += inPond ? baseStep * 0.65 : baseStep;
          stepTick++;
          if (stepTick % 26 === 0) Game.audio.playClick();
          if (stepTick % 55 === 0) scream = screams[Math.floor(stepTick / 55) % screams.length];
          if (runnerIdx >= path.length - 1) {
            phase = 'done';
            Game.audio.playCrash();
            const meters = Math.max(400, Math.round(totalPx * 1.5));
            ui.stat.textContent = `跑完 ${meters} 公尺！觸發 ${landmarkEvents} 事件`;
            const extraMsg = pondEvents > 0 ? `、掉進生態池溺水 ${pondEvents} 次` : landmarkEvents > 0 ? `、途經 ${landmarkEvents} 個校園設施` : '';
            setTimeout(() => {
              closeMinigame();
              onComplete({ summary: `照老師手畫路線慢跑哀嚎 ${meters} 公尺${extraMsg}，最後累到趴地吐舌頭！` });
            }, 720);
          }
        }

        if (drownTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 18 + (28 - drownTimer) * 0.6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawMiniBrat(ctx, pt.x, pt.y + (phase === 'done' ? 0 : Math.sin(stepTick * 0.45) * 4), ev, {
          scale: 0.45,
          rot: phase === 'done' ? Math.PI / 2 : 0,
          mood: phase === 'done' || drownTimer > 0 ? 'hurt' : 'panic'
        });
        const activeSay = phase === 'done' ? '趴地吐舌頭…😵' : drownTimer > 0 ? '咕嚕咕嚕溺水對不起！🫧' : scream;
        drawComicText(ctx, activeSay, Math.max(78, Math.min(w - 78, pt.x)), Math.max(26, pt.y - 28), 12.5, drownTimer > 0 ? '#72EFDD' : '#FFFFFF');
      }

      mapSparks.forEach((s, idx) => {
        s.x += s.vx; s.y += s.vy; s.life -= 0.045;
        if (s.life <= 0) { mapSparks.splice(idx, 1); return; }
        ctx.globalAlpha = s.life; ctx.fillStyle = s.color; ctx.fillRect(s.x, s.y, s.size, s.size); ctx.globalAlpha = 1;
      });
      mapPopups.forEach((p, idx) => {
        p.y -= 0.7; p.life -= 0.018;
        if (p.life <= 0) { mapPopups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, p.life * 1.4); drawComicText(ctx, p.text, p.x, p.y, 15, p.color); ctx.globalAlpha = 1;
      });
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 3. 自然課：按住／狂點高壓放電充爆 100,000V ====================
  function startElectroShockGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '⚡ 自然課互動';
    ui.title.textContent = '高壓發電機電爆他！';
    ui.stat.textContent = '0 / 100,000 V';
    ui.instruction.textContent = '⚡ 長按畫面（或瘋狂連點）把電壓衝爆十萬伏特電出爆炸頭！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    let voltage = 0; // 0 .. 100
    let holding = false;
    let done = false;
    let rafId = null;
    let tick = 0;

    function checkVoltageComplete() {
      if (!done && voltage >= 100) {
        done = true;
        holding = false;
        Game.audio.playCrash();
        ui.stat.textContent = '⚡ 100,000 V 爆炸頭完成！';
        setTimeout(() => {
          closeMinigame();
          onComplete({ summary: '電壓衝破 100,000V！閃出 X 光骷髏直接炸出焦黑冒煙爆炸頭！' });
        }, 850);
      }
    }

    const onDown = (e) => {
      if (done) return;
      try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      holding = true;
      voltage = Math.min(100, voltage + 9); // Also rewards fast tapping!
      Game.audio.playZap();
      checkVoltageComplete();
    };
    const onUp = () => { holding = false; };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '承受十萬伏特高壓教學，當場電成焦黑冒煙巨型爆炸頭！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function drawBolt(x1, y1, x2, y2, thickness) {
      ctx.save();
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = thickness;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const steps = 6;
      for (let i = 1; i < steps; i++) {
        const t = i / steps;
        ctx.lineTo(x1 + (x2 - x1) * t + (Math.random() - 0.5) * 28, y1 + (y2 - y1) * t + (Math.random() - 0.5) * 20);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    function loop() {
      tick++;
      if (!done) {
        if (holding) {
          voltage = Math.min(100, voltage + 1.35);
          if (tick % 16 === 0) Game.audio.playZap();
        } else {
          voltage = Math.max(0, voltage - 0.25);
        }
        ui.stat.textContent = `${Math.round(voltage * 1000).toLocaleString()} V`;
        checkVoltageComplete();
      }

      // Lab Background
      ctx.fillStyle = holding && tick % 4 < 2 ? '#1D3557' : '#264653';
      ctx.fillRect(0, 0, w, h);

      // Tesla Electrodes Left & Right
      ctx.fillStyle = '#ADB5BD';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 4;
      ctx.fillRect(14, h * 0.36, 26, 70); ctx.strokeRect(14, h * 0.36, 26, 70);
      ctx.fillRect(w - 40, h * 0.36, 26, 70); ctx.strokeRect(w - 40, h * 0.36, 26, 70);
      ctx.fillStyle = '#FF4757';
      ctx.beginPath(); ctx.arc(27, h * 0.34, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(w - 27, h * 0.34, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Brat in Center getting electrocuted!
      const jx = (holding ? (Math.random() - 0.5) * 14 : 0);
      const jy = (holding ? (Math.random() - 0.5) * 10 : 0);
      const showXray = holding && !done && tick % 6 < 3;
      drawMiniBrat(ctx, w / 2 + jx, h * 0.48 + jy, ev, {
        scale: 1.55,
        xray: showXray,
        afro: done,
        mood: holding ? 'panic' : done ? 'hurt' : 'smug'
      });

      if (holding || done) {
        drawBolt(40, h * 0.34, w / 2 - 20, h * 0.44, 5 + voltage * 0.04);
        drawBolt(w - 40, h * 0.34, w / 2 + 20, h * 0.44, 5 + voltage * 0.04);
      }

      // Voltage Gauge Bar
      const bx = 24, by = 22, bw = w - 48, bh = 22;
      ctx.fillStyle = '#1A1A2E';
      ctx.fillRect(bx, by, bw, bh);
      ctx.fillStyle = voltage > 75 ? '#FF4757' : '#FFD93D';
      ctx.fillRect(bx + 3, by + 3, (bw - 6) * (voltage / 100), bh - 6);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx, by, bw, bh);
      drawComicText(ctx, `⚡ ${Math.round(voltage * 1000).toLocaleString()} V`, w / 2, by + bh + 18, 16, '#FFD93D');

      // Big Press-and-Hold Red Electric Button at Bottom
      const btnY = h * 0.82;
      ctx.fillStyle = holding ? '#FF4757' : '#FFD93D';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(w * 0.14, btnY - 30, w * 0.72, 60, 18);
      ctx.fill();
      ctx.stroke();
      drawComicText(ctx, done ? '⚡ 焦黑爆炸頭完成！！' : holding ? '⚡ 滋滋滋！繼續按住！' : '👇 長按或狂點高壓放電！', w / 2, btnY, 18, done || holding ? '#FFFFFF' : '#1A1A2E');

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 4. 音樂課：直笛連敲閃躲屁孩頭（敲中 5 下！） ====================
  function startRecorderBonkGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🎵 音樂課互動';
    ui.title.textContent = '拿直笛狠敲他頭！';
    ui.stat.textContent = '敲中 0 / 5';
    ui.instruction.textContent = '🎯 屁孩會左右閃躲！抓準位置點擊或往下滑動直笛敲爆他的頭（5 下）！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    const GOAL = 5;
    let hits = 0;
    let done = false;
    let bratX = w * 0.5;
    let bratVx = 3.2;
    let hurtTimer = 0;
    let swingAnim = 0;
    let swingX = w * 0.5;
    let swingY = h * 0.5;
    let rafId = null;
    const popups = [];

    const onDown = (e) => {
      if (done) return;
      const r = ui.canvas.getBoundingClientRect();
      const px = e.clientX - r.left;
      const py = e.clientY - r.top;
      swingAnim = 1;
      swingX = px;
      swingY = py;

      // Generous hit box around the dodging brat!
      if (Math.abs(px - bratX) <= 68 && Math.abs(py - h * 0.58) <= 85) {
        hits++;
        hurtTimer = 18;
        bratVx = (bratVx >= 0 ? -1 : 1) * (3.2 + hits * 0.55);
        Game.audio.playRecorderBonk();
        ui.stat.textContent = `敲中 ${hits} / ${GOAL}`;
        popups.push({ text: hits >= GOAL ? '咚！！音準滿分！' : '嗶——咚！！🎵', x: bratX, y: h * 0.36, color: '#FFD93D', life: 1 });
        if (hits >= GOAL) {
          done = true;
          setTimeout(() => {
            closeMinigame();
            onComplete({ summary: '用直笛精準連敲 5 下天靈蓋，直接敲出三層音準大腫包！' });
          }, 700);
        }
      } else {
        Game.audio.playClick();
        popups.push({ text: '閃過了！快瞄頭！', x: px, y: py - 24, color: '#FFFFFF', life: 1 });
      }
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '用直笛狠敲 5 下頭頂，當場幫他校正絕對音感！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#FFF0F6';
      ctx.fillRect(0, 0, w, h);

      // Music Staff Lines Background
      ctx.strokeStyle = 'rgba(26,26,46,0.16)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo(0, 56 + i * 16); ctx.lineTo(w, 56 + i * 16); ctx.stroke();
      }

      if (!done) {
        if (hurtTimer > 0) {
          hurtTimer--;
        } else {
          bratX += bratVx;
          if (bratX < 52 || bratX > w - 52) bratVx *= -1;
        }
      }

      // Draw Dodging Brat + Target Reticle
      drawMiniBrat(ctx, bratX, h * 0.58, ev, { scale: 1.45, mood: hurtTimer > 0 || done ? 'hurt' : 'smug', bumps: Math.min(3, hits) });
      if (!done) {
        ctx.strokeStyle = '#FF4757';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(bratX, h * 0.53, 44, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        drawComicText(ctx, '👇 敲這裡！', bratX, h * 0.34, 15, '#FF4757');
      }

      // Swinging Soprano Recorder!
      if (swingAnim > 0) {
        ctx.save();
        ctx.translate(swingX + 32, swingY - 24);
        ctx.rotate(-0.8 + (1 - swingAnim) * 1.4);
        ctx.fillStyle = '#FFFDF5';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.roundRect(-85, -10, 110, 20, 6);
        ctx.fill();
        ctx.stroke();
        for (let hIdx = 0; hIdx < 5; hIdx++) {
          ctx.fillStyle = '#1A1A2E';
          ctx.beginPath(); ctx.arc(-60 + hIdx * 14, 0, 3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        swingAnim = Math.max(0, swingAnim - 0.08);
      }

      popups.forEach((pp, idx) => {
        pp.y -= 1; pp.life -= 0.025;
        if (pp.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, pp.life * 1.5); drawComicText(ctx, pp.text, pp.x, pp.y, 20, pp.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 5. 數學課：巨型三角板瞄準重砸鎮壓（砸中 3 次！） ====================
  function startSetSquareDropGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '📐 數學課互動';
    ui.title.textContent = '巨型三角板精準鎮壓！';
    ui.stat.textContent = '鎮壓 0 / 3';
    ui.instruction.textContent = '📐 大三角板在頭頂左右擺盪！對準屁孩頭頂瞬間點擊放手重砸（3 次）！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    const GOAL = 3;
    let hits = 0;
    let triX = w * 0.25;
    let triVx = 4.4;
    let triY = h * 0.2;
    let stateMode = 'swing'; // 'swing' | 'drop' | 'reset' | 'done'
    let squish = 1;
    let rafId = null;
    const popups = [];

    const onDown = () => {
      if (stateMode !== 'swing') return;
      stateMode = 'drop';
      Game.audio.playClick();
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '巨型木製大三角板連砸 3 次，當場用 90° 直角物理壓扁！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      // Grid paper math background
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(58, 134, 255, 0.16)';
      ctx.lineWidth = 1.5;
      for (let gx = 0; gx < w; gx += 24) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
      for (let gy = 0; gy < h; gy += 24) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

      const targetX = w * 0.5;
      const targetY = h * 0.72;

      if (stateMode === 'swing') {
        triX += triVx;
        if (triX < 58 || triX > w - 58) triVx *= -1;
        squish += (1 - squish) * 0.12;
      } else if (stateMode === 'drop') {
        triY += 20;
        if (triY >= targetY - 26) {
          const hit = Math.abs(triX - targetX) <= 72;
          if (hit) {
            hits++;
            squish = 0.42;
            Game.audio.playCrash();
            ui.stat.textContent = `鎮壓 ${hits} / ${GOAL}`;
            popups.push({ text: '轟！！90° 暴擊！📐', x: targetX, y: targetY - 64, color: '#FF4757', life: 1 });
          } else {
            Game.audio.playBucket();
            popups.push({ text: '砸偏了！對準中間！', x: triX, y: targetY - 50, color: '#3A86FF', life: 1 });
          }
          stateMode = hits >= GOAL ? 'done' : 'reset';
          if (stateMode === 'done') {
            setTimeout(() => {
              closeMinigame();
              onComplete({ summary: '巨型木製 90° 大三角板精準重砸 3 次，把屁孩壓成二維平面圖形！' });
            }, 720);
          } else {
            setTimeout(() => {
              triY = h * 0.2;
              triVx = (triVx >= 0 ? 1 : -1) * (4.4 + hits * 1.1);
              stateMode = 'swing';
            }, 340);
          }
        }
      }

      // Vertical Alignment Guide
      ctx.strokeStyle = Math.abs(triX - targetX) <= 68 ? '#2EC4B6' : 'rgba(255,71,87,0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(targetX, h * 0.14); ctx.lineTo(targetX, targetY); ctx.stroke();
      ctx.setLineDash([]);

      // Draw Brat (Squishes flat when hit!)
      ctx.save();
      ctx.translate(targetX, targetY + 20);
      ctx.scale(1 / Math.sqrt(squish), squish);
      drawMiniBrat(ctx, 0, -20, ev, { scale: 1.4, mood: squish < 0.7 ? 'hurt' : 'smug', bumps: hits });
      ctx.restore();

      // Draw Giant Wooden 90° Set Square
      ctx.save();
      ctx.translate(triX, triY);
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-48, -36); ctx.lineTo(52, 26); ctx.lineTo(-48, 26); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.moveTo(-34, -12); ctx.lineTo(14, 15); ctx.lineTo(-34, 15); ctx.closePath();
      ctx.fill(); ctx.stroke();
      drawComicText(ctx, '90°', -24, 2, 13, '#C1121F');
      ctx.restore();

      if (stateMode === 'swing') {
        drawComicText(ctx, '👇 對準中間立刻點擊砸下！', w / 2, h * 0.91, 16, '#FFD93D');
      }

      popups.forEach((pp, idx) => {
        pp.y -= 1; pp.life -= 0.024;
        if (pp.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, pp.life * 1.5); drawComicText(ctx, pp.text, pp.x, pp.y, 21, pp.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 6. 社會課：手指瘋狂狂滑旋轉巨型地球儀 ====================
  function startGlobeSpinGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🌍 社會課互動';
    ui.title.textContent = '狂轉巨型地球儀甩爆！';
    ui.stat.textContent = '0 / 10,000 RPM';
    ui.instruction.textContent = '🌪️ 用手指在地球儀上瘋狂左右來回狂滑，衝破 10,000 RPM 把他轉到吐！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    let rpm = 0;
    let angle = 0;
    let dragging = false;
    let lastX = 0;
    let done = false;
    let flyX = 0;
    let flyY = 0;
    let flyVx = 11.5;
    let flyVy = -13.5;
    let flyRot = 0;
    let flyScale = 1;
    let flyFinished = false;
    const flyTrail = [];
    let rafId = null;

    function checkGlobeComplete() {
      if (!done && rpm >= 10000) {
        done = true;
        dragging = false;
        const cx = w / 2, cy = h * 0.52, gr = Math.min(w, h) * 0.3;
        flyX = cx + Math.cos(angle) * (gr * 0.65);
        flyY = cy + Math.sin(angle * 0.5) * 26;
        flyVx = 10.5;
        flyVy = -12.5;
        flyRot = angle * 1.6;
        Game.audio.playBossKO();
        ui.stat.textContent = '🚀 10,000 RPM 甩飛出地球！';
      }
    }

    const onDown = (e) => {
      if (done) return;
      try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      dragging = true;
      lastX = e.clientX;
      rpm = Math.min(10000, rpm + 850); // Quick tap also boosts spin
      Game.audio.playSpinWhirl();
      checkGlobeComplete();
    };
    const onMove = (e) => {
      if (!dragging || done) return;
      const dx = Math.abs(e.clientX - lastX);
      if (dx >= 10) {
        rpm = Math.min(10000, rpm + dx * 34);
        lastX = e.clientX;
        if (Math.random() < 0.25) Game.audio.playClick();
        checkGlobeComplete();
      }
    };
    const onUp = () => { dragging = false; };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '地球儀飆破 10,000 RPM 光速自轉，把屁孩甩到臉發綠眼冒螺旋！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      if (!done) {
        checkGlobeComplete();
        if (!done) {
          rpm = Math.max(0, rpm - 12);
          ui.stat.textContent = `${Math.round(rpm).toLocaleString()} / 10,000 RPM`;
        }
      }
      angle += 0.03 + (rpm / 10000) * 0.55;

      ctx.fillStyle = '#E0FBFC';
      ctx.fillRect(0, 0, w, h);

      // Progress Bar
      const bw = w - 48;
      ctx.fillStyle = '#1A1A2E';
      ctx.fillRect(24, 18, bw, 20);
      ctx.fillStyle = rpm > 7000 ? '#FF4757' : '#2EC4B6';
      ctx.fillRect(27, 21, (bw - 6) * (rpm / 10000), 14);

      // Giant Spinning Globe
      const cx = w / 2, cy = h * 0.52, gr = Math.min(w, h) * 0.3;
      // Stand
      ctx.strokeStyle = '#8C5A32';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(cx, cy, gr + 16, -0.4, Math.PI + 0.4); ctx.stroke();
      ctx.fillStyle = '#8C5A32';
      ctx.fillRect(cx - 42, cy + gr + 16, 84, 16);

      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, gr, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#3A86FF';
      ctx.fillRect(cx - gr, cy - gr, gr * 2, gr * 2);
      // Scrolling Continents
      const offset = ((angle * 60) % (gr * 2)) - gr;
      ctx.fillStyle = '#52B788';
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.ellipse(cx + offset + k * gr * 1.4, cy - 22, 34, 22, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + offset + k * gr * 1.4 + 42, cy + 28, 28, 20, -0.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, gr, 0, Math.PI * 2); ctx.stroke();

      // Brat Stuck to the Spinning Globe -> Rockets COMPLETELY OUT OF FRAME at 10,000 RPM!
      if (!done) {
        const bx = cx + Math.cos(angle) * (gr * 0.65);
        const by = cy + Math.sin(angle * 0.5) * 26;
        drawMiniBrat(ctx, bx, by, ev, { scale: 0.95, rot: angle * 1.6, mood: rpm > 3500 ? 'dizzy' : 'panic', green: rpm > 4500 });
      } else {
        flyX += flyVx;
        flyY += flyVy;
        flyRot += 0.52;
        flyScale = Math.max(0.15, flyScale * 0.965);
        flyTrail.push({ x: flyX, y: flyY, alpha: 0.9 });
        if (flyTrail.length > 22) flyTrail.shift();

        // Sparkling Comet Trail!
        flyTrail.forEach((tr, idx) => {
          ctx.fillStyle = idx % 2 === 0 ? `rgba(255,217,61,${tr.alpha})` : `rgba(255,71,87,${tr.alpha})`;
          ctx.beginPath(); ctx.arc(tr.x, tr.y, 4 + idx * 0.35, 0, Math.PI * 2); ctx.fill();
          tr.alpha *= 0.92;
        });

        drawMiniBrat(ctx, flyX, flyY, ev, { scale: flyScale, rot: flyRot, mood: 'dizzy', green: true });
        drawComicText(ctx, '🚀 離心力甩飛出畫面啦！！', w / 2, h * 0.25, 20, '#FF4757');

        if (!flyFinished && (flyX > w + 55 || flyY < -55)) {
          flyFinished = true;
          drawComicText(ctx, '✨', w - 26, 36, 32, '#FFD93D');
          setTimeout(() => {
            closeMinigame();
            onComplete({ summary: '巨型地球儀飆破 10,000 RPM，屁孩被離心力直接甩飛出畫面外！' });
          }, 420);
        }
      }

      drawComicText(ctx, done ? '啊——我飛出地球了——✨' : '👈 左右瘋狂滑動加速轉！ 👉', w / 2, h * 0.9, 16, '#FFD93D');
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 7. 下課偷藏鞋：拿他的運動鞋左右狂滑反搧耳光（6 下！） ====================
  function startShoeSlapGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '👟 下課突發互動';
    ui.title.textContent = '拿他球鞋狂搧耳光！';
    ui.stat.textContent = '鞋印 0 / 6';
    ui.instruction.textContent = '👟 拿起屁孩自己的運動鞋！左右狂滑（或連點）賞滿 6 記鞋底耳光！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    const GOAL = 6;
    let slaps = 0;
    let done = false;
    let dragging = false;
    let lastX = 0;
    let joltDir = 0;
    let shoeAnim = 0;
    let shoeDir = 1;
    let lastTime = 0;
    let rafId = null;
    const prints = [];
    const popups = [];

    function doShoeHit(dir) {
      if (done) return;
      const now = performance.now();
      if (now - lastTime < 85) return;
      lastTime = now;
      slaps++;
      joltDir = dir * 24;
      shoeAnim = 1;
      shoeDir = dir;
      Game.audio.playSlap(slaps + 3);
      ui.stat.textContent = `鞋印 ${slaps} / ${GOAL}`;
      prints.push({ x: w / 2 + (dir > 0 ? -18 : 18) + (Math.random() - 0.5) * 18, y: h * 0.5 + (Math.random() - 0.5) * 20, rot: dir * -0.3 });
      popups.push({ text: slaps >= GOAL ? '啪！！鞋底印滿臉！👟' : '啪！！臭球鞋耳光！', x: w / 2, y: h * 0.25, color: '#FF4757', life: 1 });
      if (slaps >= GOAL) {
        done = true;
        setTimeout(() => {
          closeMinigame();
          onComplete({ summary: '用屁孩自己的運動鞋左右狂搧 6 下，兩邊臉頰印滿超清晰鞋底紋！' });
        }, 720);
      }
    }

    const onDown = (e) => {
      if (done) return;
      try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      dragging = true;
      lastX = e.clientX;
    };
    const onMove = (e) => {
      if (!dragging || done) return;
      const dx = e.clientX - lastX;
      if (Math.abs(dx) >= 38) {
        doShoeHit(Math.sign(dx));
        lastX = e.clientX;
      }
    };
    const onUp = (e) => {
      if (!dragging) return;
      dragging = false;
      if (!done && Math.abs(e.clientX - lastX) < 25) doShoeHit(slaps % 2 === 0 ? 1 : -1);
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '用屁孩自己的球鞋反搧 6 記耳光，免費印上頂級鞋底紋！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#FFF0F3';
      ctx.fillRect(0, 0, w, h);

      joltDir *= 0.78;
      drawMiniBrat(ctx, w / 2 + joltDir, h * 0.56, ev, { scale: 2.0, rot: joltDir * 0.015, mood: slaps > 0 ? 'hurt' : 'smug', bumps: Math.min(3, Math.floor(slaps / 2)) });

      // Sneaker Sole Tread Prints on Cheek!
      prints.forEach((pr) => {
        ctx.save();
        ctx.translate(pr.x + joltDir, pr.y);
        ctx.rotate(pr.rot);
        ctx.fillStyle = 'rgba(58, 134, 255, 0.8)';
        ctx.strokeStyle = '#1A1A2E';
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.roundRect(-22, -11, 44, 22, 10); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        [-10, 0, 10].forEach((lx) => { ctx.beginPath(); ctx.moveTo(lx, -8); ctx.lineTo(lx, 8); ctx.stroke(); });
        ctx.restore();
      });

      // Swinging Sneaker Graphic
      if (shoeAnim > 0) {
        ctx.save();
        ctx.translate(w / 2 + shoeDir * (1 - shoeAnim) * 90, h * 0.48);
        ctx.rotate(shoeDir * 0.4);
        ctx.font = '68px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👟', 0, 18);
        ctx.restore();
        shoeAnim = Math.max(0, shoeAnim - 0.12);
      }

      drawComicText(ctx, done ? '鞋底紋身大成功！👟' : '👈 左右狂滑揮球鞋搧耳光！ 👉', w / 2, h * 0.89, 15, '#FFD93D');
      popups.forEach((pp, idx) => {
        pp.y -= 1; pp.life -= 0.025;
        if (pp.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, pp.life * 1.5); drawComicText(ctx, pp.text, pp.x, pp.y, 21, pp.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 8. 上學導護：斑馬線抓準時機揮導護旗桿敲頭（攔截 3 次！） ====================
  function startFlagpoleInterceptGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🚩 導護互動';
    ui.title.textContent = '斑馬線揮旗桿攔截！';
    ui.stat.textContent = '攔截 0 / 3';
    ui.instruction.textContent = '🚦 紅燈了屁孩還硬闖！等他衝進黃色攔截區瞬間點擊揮下導護旗桿（3 次）！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    const GOAL = 3;
    let hits = 0;
    let done = false;
    let bratX = -30;
    let bratSpeed = 4.2;
    let flagSwing = 0;
    let stunned = 0;
    let rafId = null;
    const zoneLeft = w * 0.36;
    const zoneRight = w * 0.72;
    const popups = [];

    const onDown = () => {
      if (done || flagSwing > 0.3) return;
      flagSwing = 1;
      if (bratX >= zoneLeft - 18 && bratX <= zoneRight + 18 && stunned === 0) {
        hits++;
        stunned = 28;
        Game.audio.playBucket();
        ui.stat.textContent = `攔截 ${hits} / ${GOAL}`;
        popups.push({ text: '咚！！紅燈給我停下！🚩', x: bratX, y: h * 0.42, color: '#FFD93D', life: 1 });
        if (hits >= GOAL) {
          done = true;
          setTimeout(() => {
            closeMinigame();
            onComplete({ summary: '紅燈硬闖被導護旗桿精準連劈 3 次天靈蓋，當場乖乖立正停好！' });
          }, 750);
        }
      } else {
        Game.audio.playClick();
        popups.push({ text: '揮空了！等他衝進黃區！', x: w * 0.54, y: h * 0.36, color: '#FFFFFF', life: 1 });
      }
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '被亮黃色導護旗桿精準攔截敲頭 3 次，徹底記住紅燈停！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      // Asphalt Crosswalk Road
      ctx.fillStyle = '#495057';
      ctx.fillRect(0, 0, w, h);
      // White Zebra Stripes
      ctx.fillStyle = '#F8F9FA';
      for (let sy = 40; sy < h - 40; sy += 46) {
        ctx.fillRect(w * 0.25, sy, w * 0.5, 22);
      }

      // Red Traffic Light at Top
      ctx.fillStyle = '#1A1A2E';
      ctx.beginPath(); ctx.roundRect(w / 2 - 42, 12, 84, 34, 10); ctx.fill();
      ctx.fillStyle = '#FF4757';
      ctx.beginPath(); ctx.arc(w / 2 - 18, 29, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#343A40';
      ctx.beginPath(); ctx.arc(w / 2 + 18, 29, 11, 0, Math.PI * 2); ctx.fill();

      // Yellow Intercept Zone
      ctx.fillStyle = 'rgba(255, 217, 61, 0.28)';
      ctx.strokeStyle = '#FFD93D';
      ctx.lineWidth = 4;
      ctx.fillRect(zoneLeft, h * 0.42, zoneRight - zoneLeft, h * 0.34);
      ctx.strokeRect(zoneLeft, h * 0.42, zoneRight - zoneLeft, h * 0.34);
      drawComicText(ctx, '⚡ 旗桿攔截區 ⚡', (zoneLeft + zoneRight) / 2, h * 0.45, 13, '#FFD93D');

      if (!done) {
        if (stunned > 0) {
          stunned--;
          if (stunned === 0) {
            bratX = -30;
            bratSpeed = 4.2 + hits * 1.1;
          }
        } else {
          // Speed drops to HALF (50%) when the brat enters the crossing-guard intercept zone!
          const inInterceptZone = bratX >= zoneLeft && bratX <= zoneRight;
          bratX += inInterceptZone ? bratSpeed * 0.5 : bratSpeed;
          if (bratX > w + 36) bratX = -30;
        }
      }

      // Running Brat
      drawMiniBrat(ctx, bratX, h * 0.62, ev, { scale: 1.15, rot: stunned > 0 ? -0.35 : 0.12, mood: stunned > 0 ? 'hurt' : 'smug', bumps: hits });

      // Crossing Guard Yellow Flagpole Swinging Down!
      ctx.save();
      ctx.translate(w * 0.78, h * 0.72);
      const poleAngle = flagSwing > 0 ? -1.45 - (1 - flagSwing) * 0.4 : -0.45;
      ctx.rotate(poleAngle);
      ctx.strokeStyle = '#8C5A32';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -155); ctx.stroke();
      ctx.fillStyle = '#FFD93D';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(0, -155); ctx.lineTo(-56, -130); ctx.lineTo(0, -108); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();
      if (flagSwing > 0) flagSwing = Math.max(0, flagSwing - 0.08);

      drawComicText(ctx, '👇 衝進黃區立刻點擊揮桿！', w / 2, h * 0.9, 16, '#FFD93D');
      popups.forEach((pp, idx) => {
        pp.y -= 1; pp.life -= 0.025;
        if (pp.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, pp.life * 1.5); drawComicText(ctx, pp.text, pp.x, pp.y, 20, pp.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 9. 走廊奔跑：生態池岸邊蓄力飛腳踹下水！ ====================
  function startEcoPondKickGame(ev, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🐸 生態池互動';
    ui.title.textContent = '抓準蓄力一腳踹下生態池！';
    ui.stat.textContent = '等待出腳';
    ui.instruction.textContent = '🦶 等蓄力條衝進紅色「MAX 飛踹區」立刻點擊螢幕一腳踹下生態池！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    let phase = 'gauge'; // 'gauge' | 'flying' | 'splash'
    let gauge = 0;
    let gaugeDir = 1;
    let bx = w * 0.24;
    let by = h * 0.56;
    let vx = 0;
    let vy = 0;
    let rot = 0;
    let splashR = 0;
    let rafId = null;

    const onDown = () => {
      if (phase !== 'gauge') return;
      phase = 'flying';
      const power = Math.max(0.55, gauge);
      vx = 6.2 + power * 4.5;
      vy = -(8.0 + power * 4.2);
      ui.stat.textContent = power > 0.78 ? '🔥 MAX 超級飛腳！' : '🦶 一腳踹飛！';
      Game.audio.playSplashKick();
    };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.skipBtn.onclick = () => { closeMinigame(); onComplete({ summary: '一記超級飛腳踹進生態池炸出大水花，浮起來頭頂荷葉跟綠青蛙！' }); };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.skipBtn.onclick = null;
    };

    function loop() {
      ctx.clearRect(0, 0, w, h);
      // Sky
      ctx.fillStyle = '#CAF0F8';
      ctx.fillRect(0, 0, w, h);

      // Stone Shore on Left
      const waterY = h * 0.72;
      ctx.fillStyle = '#ADB5BD';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 4;
      ctx.fillRect(0, waterY - 22, w * 0.36, h - waterY + 22);
      ctx.strokeRect(0, waterY - 22, w * 0.36, h - waterY + 22);

      // Ecological Pond Water on Right
      ctx.fillStyle = '#00B4D8';
      ctx.fillRect(w * 0.36, waterY, w * 0.64, h - waterY);
      ctx.strokeStyle = '#1A1A2E';
      ctx.beginPath(); ctx.moveTo(w * 0.36, waterY); ctx.lineTo(w, waterY); ctx.stroke();

      // Lily Pads & Frog in Pond!
      ctx.fillStyle = '#52B788';
      ctx.beginPath(); ctx.ellipse(w * 0.64, waterY + 18, 28, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(w * 0.84, waterY + 34, 24, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '24px sans-serif';
      ctx.fillText('🐸', w * 0.78, waterY + 28);

      // Detailed Female Teacher Leg Wearing Skirt Hem + Chic Flat Shoe (女生的腳穿平底鞋)!
      ctx.save();
      const hipX = w * 0.04;
      const hipY = h * 0.50;
      const kickRot = phase === 'gauge' ? 0.52 - gauge * 0.32 : -0.58;
      ctx.translate(hipX, hipY);
      ctx.rotate(kickRot);
      // Pleated Skirt Hem
      ctx.fillStyle = '#2B2D42';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-14, -18); ctx.lineTo(18, -14); ctx.lineTo(16, 22); ctx.lineTo(-14, 24); ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Slender Female Calf & Ankle
      ctx.fillStyle = '#FFD6B0';
      ctx.beginPath();
      ctx.moveTo(16, -12);
      ctx.quadraticCurveTo(44, -11, 66, -4);
      ctx.lineTo(64, 14);
      ctx.quadraticCurveTo(42, 16, 14, 18);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Stylish Women's Flat Ballet / Mary Jane Shoe (Wine-Red Flat Shoe with Bow!)
      ctx.fillStyle = '#9B2226';
      ctx.beginPath();
      ctx.moveTo(58, 12);
      ctx.quadraticCurveTo(64, -2, 74, 2);
      ctx.quadraticCurveTo(84, 6, 94, 4);
      ctx.quadraticCurveTo(108, 6, 108, 16);
      ctx.quadraticCurveTo(104, 22, 80, 21);
      ctx.lineTo(58, 19);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      // Flat Thin Black Sole
      ctx.fillStyle = '#1A1A2E';
      ctx.fillRect(58, 17, 49, 4);
      // Mary Jane Strap & Gold Bow Accent
      ctx.strokeStyle = '#9B2226';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(70, 2); ctx.lineTo(72, 17); ctx.stroke();
      ctx.fillStyle = '#FFD93D';
      ctx.strokeStyle = '#1A1A2E';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(92, 6, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.ellipse(100, 12, 5, 2, 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Speed Arc when Adult Shoe Kicks!
      if (phase === 'flying') {
        ctx.save();
        ctx.strokeStyle = '#FF4757';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(hipX + 46, hipY, 72, -0.9, 0.4);
        ctx.stroke();
        ctx.restore();
      }

      if (phase === 'gauge') {
        gauge += gaugeDir * 0.032;
        if (gauge >= 1) { gauge = 1; gaugeDir = -1; }
        if (gauge <= 0) { gauge = 0; gaugeDir = 1; }
      } else if (phase === 'flying') {
        bx += vx;
        by += vy;
        vy += 0.42;
        rot += 0.24;
        if (by >= waterY + 4 && bx >= w * 0.36) {
          phase = 'splash';
          splashR = 12;
          setTimeout(() => {
            closeMinigame();
            onComplete({ summary: '超級斯巴達飛腳直踹生態池炸出滔天水花，浮起來頭頂荷葉與青蛙！' });
          }, 820);
        }
      } else if (phase === 'splash') {
        splashR += 4.5;
      }

      if (phase !== 'splash') {
        drawMiniBrat(ctx, bx, by, ev, { scale: 0.95, rot, mood: phase === 'flying' ? 'panic' : 'smug' });
      } else {
        // Huge Comic Water Splash + Brat Floating with Frog!
        ctx.fillStyle = 'rgba(202, 240, 248, 0.92)';
        ctx.strokeStyle = '#0077B6';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(bx, waterY, Math.min(72, splashR), Math.PI, 0);
        ctx.fill(); ctx.stroke();
        drawMiniBrat(ctx, bx, waterY + 8, ev, { scale: 0.85, mood: 'hurt' });
        drawComicText(ctx, '噗通！！落水啦！💦', bx, waterY - 70, 22, '#FFD93D');
      }

      // Power Gauge Bar at Top
      const gx = 28, gy = 26, gw = w - 56, gh = 26;
      ctx.fillStyle = '#1A1A2E';
      ctx.fillRect(gx, gy, gw, gh);
      // Red MAX Zone
      ctx.fillStyle = '#FF4757';
      ctx.fillRect(gx + gw * 0.72, gy + 3, gw * 0.25, gh - 6);
      // Moving Marker
      ctx.fillStyle = '#FFD93D';
      ctx.fillRect(gx + 3, gy + 3, (gw - 6) * gauge, gh - 6);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.strokeRect(gx, gy, gw, gh);
      drawComicText(ctx, 'MAX', gx + gw * 0.84, gy + gh / 2, 12, '#FFFFFF');

      if (phase === 'gauge') {
        drawComicText(ctx, '👇 點擊螢幕一腳踹下水！', w / 2, h * 0.9, 17, '#FFD93D');
      }

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // ==================== 10. 恐龍家長終極暴走：繩子綁椅子校園拖行大暴走 ====================
  function startBossChairDragGame(boss, onComplete) {
    closeMinigame();
    const ui = getEls();
    ui.badge.textContent = '🪑 終極處刑';
    ui.title.textContent = '繩子拖恐龍家長暴走！';
    ui.stat.textContent = '10.0 秒';
    ui.instruction.textContent = '🔥 手指在校園瘋狂拖曳甩尾！撞牆、磨地板出火花、給暴衝野孩子撞飛！';
    ui.actionBtn.classList.add('hidden');
    ui.overlay.classList.remove('hidden');

    const { ctx, w, h } = setupCanvas(ui.canvas, ui.wrap);
    const DURATION = 10.0;
    const startTime = performance.now();
    let rafId = null;
    let finished = false;

    const teacher = { x: w * 0.5, y: h * 0.45, tx: w * 0.5, ty: h * 0.45 };
    const chair = { x: w * 0.5, y: h * 0.66, vx: 0, vy: 0, rot: 0, hitCooldown: 0 };
    const ropeLen = 58;

    let wallHits = 0;
    let kidHits = 0;
    let propHits = 0;
    let pondHits = 0;
    let drownTimer = 0;
    let micWave = 0;
    let dustCd = 0;
    const skidMarks = [];
    const sparks = [];
    const popups = [];

    // ALL Interactive Campus Landmarks + Obstacles!
    const landmarks = {
      building: { x: 16, y: 16, w: w * 0.44, h: h * 0.17, cd: 0 },
      podium: { x: w * 0.56, y: 16, w: w * 0.38, h: h * 0.14, cd: 0 },
      pond: { cx: w * 0.86, cy: h * 0.51, rx: w * 0.12, ry: h * 0.11, cd: 0 },
      track: { cx: w * 0.45, cy: h * 0.54, rx: w * 0.34, ry: h * 0.21 },
      gate: { x: 16, y: h - 40, w: w * 0.28, h: 25, cd: 0 },
      shop: { x: w * 0.66, y: h - 40, w: w * 0.28, h: 25, cd: 0 }
    };

    const obstacles = [
      { x: w * 0.28, y: h * 0.34, r: 22, label: '柱子' },
      { x: w * 0.72, y: h * 0.72, r: 24, label: '花圃' }
    ];

    const wildKids = [];
    const kidColors = ['#FF6B6B', '#4EA8DE', '#FF9F1C', '#9B5DE5', '#2EC4B6'];
    for (let i = 0; i < 5; i++) {
      const ang = (Math.PI * 2 * i) / 5 + 0.4;
      wildKids.push({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * (0.2 + Math.random() * 0.6),
        vx: Math.cos(ang) * (2.8 + Math.random() * 1.4),
        vy: Math.sin(ang) * (2.8 + Math.random() * 1.4),
        color: kidColors[i],
        cd: 0
      });
    }

    function addSpark(x, y, color, count = 10) {
      for (let i = 0; i < count; i++) {
        sparks.push({ x, y, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9, size: 3 + Math.random() * 5, color, life: 1 });
      }
    }
    function addPop(text, x, y, color = '#FFD93D') {
      popups.push({ text, x: Math.max(55, Math.min(w - 55, x)), y: Math.max(30, Math.min(h - 30, y)), color, life: 1 });
    }

    let pointerDown = false;
    const updateTarget = (e) => {
      const r = ui.canvas.getBoundingClientRect();
      teacher.tx = Math.max(22, Math.min(w - 22, e.clientX - r.left));
      teacher.ty = Math.max(22, Math.min(h - 22, e.clientY - r.top));
    };
    const onDown = (e) => { pointerDown = true; try { ui.canvas.setPointerCapture(e.pointerId); } catch (_) {} updateTarget(e); };
    const onMove = (e) => { if (pointerDown) updateTarget(e); };
    const onUp = () => { pointerDown = false; };

    ui.canvas.addEventListener('pointerdown', onDown);
    ui.canvas.addEventListener('pointermove', onMove);
    ui.canvas.addEventListener('pointerup', onUp);
    ui.canvas.addEventListener('pointercancel', onUp);
    ui.skipBtn.onclick = () => {
      if (finished) return;
      finished = true;
      closeMinigame();
      onComplete({ wallHits: Math.max(4, wallHits), kidHits: Math.max(3, kidHits), propHits: Math.max(2, propHits), pondHits });
    };

    activeCleanup = () => {
      if (rafId) cancelAnimationFrame(rafId);
      ui.canvas.removeEventListener('pointerdown', onDown);
      ui.canvas.removeEventListener('pointermove', onMove);
      ui.canvas.removeEventListener('pointerup', onUp);
      ui.canvas.removeEventListener('pointercancel', onUp);
      ui.skipBtn.onclick = null;
    };

    function hitRect(cx, cy, r, box) {
      return cx + r > box.x && cx - r < box.x + box.w && cy + r > box.y && cy - r < box.y + box.h;
    }

    function loop() {
      const elapsed = (performance.now() - startTime) / 1000;
      const remain = Math.max(0, DURATION - elapsed);
      ui.stat.textContent = `${remain.toFixed(1)} 秒｜互動 ${wallHits + kidHits + propHits + pondHits}`;

      if (remain <= 0 && !finished) {
        finished = true;
        Game.audio.playBossKO();
        closeMinigame();
        onComplete({ wallHits, kidHits, propHits, pondHits });
        return;
      }

      teacher.x += (teacher.tx - teacher.x) * 0.28;
      teacher.y += (teacher.ty - teacher.y) * 0.28;

      const dx = teacher.x - chair.x;
      const dy = teacher.y - chair.y;
      const dist = Math.hypot(dx, dy) || 1;
      if (dist > ropeLen) {
        const pull = (dist - ropeLen) * 0.14;
        chair.vx += (dx / dist) * pull;
        chair.vy += (dy / dist) * pull;
      }

      // Check Ecological Pond Drowning Interaction!
      const pn = landmarks.pond;
      const inPond = Math.pow((chair.x - pn.cx) / pn.rx, 2) + Math.pow((chair.y - pn.cy) / pn.ry, 2) <= 1.05;
      if (pn.cd > 0) pn.cd--;
      if (inPond) {
        drownTimer = 26;
        chair.vx *= 0.84; // Viscous water slowdown!
        chair.vy *= 0.84;
        if (Math.random() < 0.45) addSpark(chair.x, chair.y, '#90E0EF', 2);
        if (pn.cd === 0) {
          pondHits++;
          pn.cd = 45;
          Game.audio.playSplashKick();
          addSpark(chair.x, chair.y, '#4CC9F0', 18);
          addPop('🐸 掉進生態池溺水！咕嚕咕嚕！', pn.cx - 24, pn.cy - 26, '#72EFDD');
        }
      } else if (drownTimer > 0) {
        drownTimer--;
      }

      chair.vx *= 0.935;
      chair.vy *= 0.935;
      chair.x += chair.vx;
      chair.y += chair.vy;
      const speed = Math.hypot(chair.vx, chair.vy);
      chair.rot += speed * 0.045;
      if (chair.hitCooldown > 0) chair.hitCooldown--;
      if (micWave > 0) micWave += 4;
      if (micWave > 95) micWave = 0;

      // Interactive Landmarks: 教學大樓 / 司令台 / 校門口 / 合作社 / 操場紅土!
      if (landmarks.building.cd > 0) landmarks.building.cd--;
      if (hitRect(chair.x, chair.y, 18, landmarks.building) && landmarks.building.cd === 0) {
        propHits++; landmarks.building.cd = 38;
        chair.vy = Math.abs(chair.vy) * 0.8 + 4.5;
        Game.audio.playCrash();
        addSpark(chair.x, chair.y, '#FFE5B4', 14);
        addPop('🏫 撞裂教學大樓！全校圍觀！', landmarks.building.x + 80, landmarks.building.y + 42, '#FFD93D');
      }

      if (landmarks.podium.cd > 0) landmarks.podium.cd--;
      if (hitRect(chair.x, chair.y, 18, landmarks.podium) && landmarks.podium.cd === 0) {
        propHits++; landmarks.podium.cd = 42;
        chair.vy = Math.abs(chair.vy) * 0.8 + 4.5;
        micWave = 8;
        Game.audio.playRecorderBonk();
        addSpark(chair.x, chair.y, '#FFD93D', 14);
        addPop('🎤 全校廣播：恐龍家長來道歉啦！', landmarks.podium.x + 40, landmarks.podium.y + 40, '#FFD93D');
      }

      if (landmarks.gate.cd > 0) landmarks.gate.cd--;
      if (hitRect(chair.x, chair.y, 18, landmarks.gate) && landmarks.gate.cd === 0) {
        propHits++; landmarks.gate.cd = 40;
        chair.vy = -Math.abs(chair.vy) * 0.8 - 4.5;
        Game.audio.playBucket();
        addSpark(chair.x, chair.y, '#ADB5BD', 14);
        addPop('🚪 撞凹校門！警衛喊禁止停車！', landmarks.gate.x + 65, landmarks.gate.y - 22, '#FFFFFF');
      }

      if (landmarks.shop.cd > 0) landmarks.shop.cd--;
      if (hitRect(chair.x, chair.y, 18, landmarks.shop) && landmarks.shop.cd === 0) {
        propHits++; landmarks.shop.cd = 40;
        chair.vy = -Math.abs(chair.vy) * 0.8 - 4.5;
        Game.audio.playCrash();
        addSpark(chair.x, chair.y, '#FF5D8F', 12);
        addSpark(chair.x, chair.y, '#FFD93D', 12);
        addPop('🏪 撞翻合作社！零食飲料滿天飛！', landmarks.shop.x + 12, landmarks.shop.y - 24, '#FFAFCC');
      }

      // Red Clay Track Dust Storm!
      if (dustCd > 0) dustCd--;
      const tk = landmarks.track;
      const onTrack = Math.pow((chair.x - tk.cx) / tk.rx, 2) + Math.pow((chair.y - tk.cy) / tk.ry, 2) <= 1;
      if (onTrack && speed > 4.5) {
        addSpark(chair.x, chair.y, '#E07A5F', 2);
        if (dustCd === 0) {
          propHits++; dustCd = 55;
          addPop('🏟️ 吃滿嘴操場紅土！咳咳！', chair.x, chair.y - 26, '#FF9F1C');
        }
      }

      if (speed > 4.2) {
        skidMarks.push({ x: chair.x, y: chair.y, alpha: 0.55 });
        if (skidMarks.length > 75) skidMarks.shift();
        if (Math.random() < 0.35) addSpark(chair.x, chair.y, '#FFD93D', 2);
      }

      const pad = 26;
      let hitWall = false;
      if (chair.x < pad) { chair.x = pad; chair.vx = Math.abs(chair.vx) * 0.88 + 3; hitWall = true; }
      if (chair.x > w - pad) { chair.x = w - pad; chair.vx = -Math.abs(chair.vx) * 0.88 - 3; hitWall = true; }
      if (chair.y < pad) { chair.y = pad; chair.vy = Math.abs(chair.vy) * 0.88 + 3; hitWall = true; }
      if (chair.y > h - pad) { chair.y = h - pad; chair.vy = -Math.abs(chair.vy) * 0.88 - 3; hitWall = true; }

      if (hitWall && chair.hitCooldown === 0) {
        wallHits++;
        chair.hitCooldown = 14;
        Game.audio.playCrash();
        addSpark(chair.x, chair.y, '#FF4757', 12);
        addPop(wallHits % 2 === 0 ? '撞牆！！咚！' : '磨地板火花！💥', chair.x, chair.y - 22, '#FF4757');
      }

      obstacles.forEach((ob) => {
        const ox = chair.x - ob.x, oy = chair.y - ob.y;
        const od = Math.hypot(ox, oy) || 1;
        if (od < ob.r + 22) {
          const nx = ox / od, ny = oy / od;
          chair.x = ob.x + nx * (ob.r + 22);
          chair.y = ob.y + ny * (ob.r + 22);
          chair.vx = nx * Math.max(5, speed * 0.9);
          chair.vy = ny * Math.max(5, speed * 0.9);
          if (chair.hitCooldown === 0) {
            wallHits++; chair.hitCooldown = 14; Game.audio.playCrash();
            addSpark(chair.x, chair.y, '#FFD93D', 12);
            addPop(`撞${ob.label}！哐當！`, ob.x, ob.y - 26, '#FFD93D');
          }
        }
      });

      wildKids.forEach((kid) => {
        kid.x += kid.vx; kid.y += kid.vy;
        if (kid.x < 20 || kid.x > w - 20) kid.vx *= -1;
        if (kid.y < 20 || kid.y > h - 20) kid.vy *= -1;
        if (kid.cd > 0) kid.cd--;
        const kd = Math.hypot(kid.x - chair.x, kid.y - chair.y);
        if (kd < 36 && kid.cd === 0) {
          kidHits++; kid.cd = 28;
          const nx = (chair.x - kid.x) / (kd || 1), ny = (chair.y - kid.y) / (kd || 1);
          chair.vx += nx * 7; chair.vy += ny * 7;
          kid.vx = -nx * 3.8; kid.vy = -ny * 3.8;
          Game.audio.playKidCollide();
          addSpark(kid.x, kid.y, '#72EFDD', 14);
          addPop('野孩子正面撞飛！！', chair.x, chair.y - 28, '#72EFDD');
        }
      });

      ctx.clearRect(0, 0, w, h);
      drawSchoolCampusMap(ctx, w, h);

      // Podium Broadcast Shockwave Ring!
      if (micWave > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 71, 87, 0.75)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(landmarks.podium.x + landmarks.podium.w / 2, landmarks.podium.y + landmarks.podium.h / 2, micWave, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Ecological Pond Splash Bubbles when Boss is Drowning!
      if (drownTimer > 0) {
        ctx.save();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(chair.x, chair.y, 26 + (26 - drownTimer), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      skidMarks.forEach((sm) => {
        ctx.fillStyle = `rgba(120, 60, 20, ${sm.alpha})`;
        ctx.beginPath(); ctx.arc(sm.x, sm.y, 6, 0, Math.PI * 2); ctx.fill();
        sm.alpha *= 0.985;
      });

      obstacles.forEach((ob) => {
        ctx.fillStyle = ob.label === '花圃' ? '#FF9F1C' : '#ADB5BD';
        ctx.strokeStyle = '#1A1A2E'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(ob.x, ob.y, ob.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        drawComicText(ctx, ob.label, ob.x, ob.y, 11, '#FFFFFF');
      });

      wildKids.forEach((kid) => {
        ctx.save(); ctx.translate(kid.x, kid.y);
        ctx.fillStyle = kid.color; ctx.strokeStyle = '#1A1A2E'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 11px "Noto Sans TC", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('野孩', 0, 4); ctx.restore();
      });

      // Rope
      ctx.save();
      ctx.strokeStyle = '#1A1A2E'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(teacher.x, teacher.y); ctx.lineTo(chair.x, chair.y); ctx.stroke();
      ctx.strokeStyle = '#DDA15E'; ctx.lineWidth = 4; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(teacher.x, teacher.y); ctx.lineTo(chair.x, chair.y); ctx.stroke();
      ctx.restore();

      // Boss on Chair
      ctx.save();
      ctx.translate(chair.x, chair.y);
      ctx.rotate(chair.rot);
      ctx.fillStyle = '#C68B59'; ctx.strokeStyle = '#1A1A2E'; ctx.lineWidth = 3.5;
      ctx.fillRect(-19, -19, 38, 38); ctx.strokeRect(-19, -19, 38, 38);
      ctx.fillStyle = '#FFD1A9'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#D4A373'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-16, -16); ctx.lineTo(16, 16); ctx.moveTo(16, -16); ctx.lineTo(-16, 16); ctx.stroke();
      ctx.fillStyle = '#FF4757'; ctx.beginPath(); ctx.arc(-6, 3, 4, 0, Math.PI * 2); ctx.arc(6, 3, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      drawComicText(ctx, drownTimer > 0 ? '咕嚕咕嚕溺水啦！🫧' : '救命啊啊！', chair.x, chair.y - 28, 12, drownTimer > 0 ? '#72EFDD' : '#FFFFFF');

      // Teacher
      ctx.save();
      ctx.translate(teacher.x, teacher.y);
      ctx.fillStyle = '#2B2D42'; ctx.strokeStyle = '#FFD93D'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.font = '900 18px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('👩‍🏫', 0, 1);
      ctx.restore();

      if (!pointerDown && elapsed < 2.2) drawComicText(ctx, '👆 按住拖曳甩尾撞牆！', w / 2, h * 0.88, 16, '#FFD93D');

      sparks.forEach((s, idx) => {
        s.x += s.vx; s.y += s.vy; s.life -= 0.05;
        if (s.life <= 0) { sparks.splice(idx, 1); return; }
        ctx.globalAlpha = s.life; ctx.fillStyle = s.color; ctx.fillRect(s.x, s.y, s.size, s.size); ctx.globalAlpha = 1;
      });
      popups.forEach((p, idx) => {
        p.y -= 1; p.life -= 0.024;
        if (p.life <= 0) { popups.splice(idx, 1); return; }
        ctx.globalAlpha = Math.min(1, p.life * 1.5); drawComicText(ctx, p.text, p.x, p.y, 17, p.color); ctx.globalAlpha = 1;
      });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);
  }

  // Unified Dispatcher for all 9 Subject/Campus Special Mini-Games!
  const SUBJECT_MINIGAMES = {
    chairlaunch: startChairLaunchGame,
    maprun: startMapRunGame,
    electroshock: startElectroShockGame,
    recorderbonk: startRecorderBonkGame,
    setsquare: startSetSquareDropGame,
    globespin: startGlobeSpinGame,
    shoeslap: startShoeSlapGame,
    flagpole: startFlagpoleInterceptGame,
    ecopond: startEcoPondKickGame
  };

  Game.minigames = {
    SUBJECT_MINIGAMES,
    startChairLaunchGame,
    startMapRunGame,
    startElectroShockGame,
    startRecorderBonkGame,
    startSetSquareDropGame,
    startGlobeSpinGame,
    startShoeSlapGame,
    startFlagpoleInterceptGame,
    startEcoPondKickGame,
    startBossChairDragGame,
    closeMinigame
  };
})(window);
