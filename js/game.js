(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  const BOSS_THRESHOLD = 5;
  const SLAP_DURATION_SEC = 4.5;

  const state = {
    periodIdx: 0,
    bossProgress: 0,
    bossIndex: 0,
    currentEvent: null,
    eventResolved: false,
    lastBratIds: [],
    lastAngelIds: [],
    eventCount: 0,

    // Boss Battle State
    activeBoss: null,
    bossRoundIdx: 0,
    bossHp: 100,
    teacherRage: 0,
    bossPhase: 'roast', // 'roast' | 'ready' | 'slap' | 'victory'
    slapCount: 0,
    slapTimeLeft: SLAP_DURATION_SEC,
    slapTimerId: null,
    slapAnimFrame: null,
    lastSlapTime: 0,
    slapAltDir: 1,

    // Session Codex Stats & Last Disciplined Characters (for Apology Corners)
    lastPunishedBrat: null,
    lastDefeatedBoss: null,
    stats: {
      brats: 0,
      angels: 0,
      slaps: 0,
      bosses: 0
    },
    codexLog: []
  };

  // DOM Cache
  const $ = (id) => document.getElementById(id);
  const el = {};

  function cacheDOM() {
    const ids = [
      'game-container',
      'fx-speedlines',
      'fx-flash',
      'comic-reaction-layer',
      'fx-popup-layer',
      'screen-title',
      'title-hero-art',
      'btn-start-game',
      'btn-share-title',
      'screen-classroom',
      'hud-boss-count',
      'hud-boss-fill',
      'btn-summon-boss',
      'btn-open-codex',
      'btn-share-hud',
      'btn-toggle-sound',
      'stage-status-tag',
      'student-bubble',
      'student-name-tag',
      'student-type-badge',
      'student-quote',
      'student-avatar',
      'projectile-layer',
      'desk-items',
      'student-apology-corner',
      'student-apology-text',
      'student-apology-art',
      'teacher-banner',
      'teacher-tag',
      'teacher-reply-text',
      'deck-punish',
      'deck-reward',
      'deck-next-bar',
      'btn-next-student',
      'overlay-boss-intro',
      'boss-intro-name',
      'boss-intro-sub',
      'boss-intro-art',
      'btn-enter-boss',
      'screen-boss',
      'boss-name-label',
      'boss-hp-text',
      'boss-hp-fill',
      'teacher-rage-text',
      'teacher-rage-fill',
      'boss-speech-wrap',
      'boss-quote',
      'boss-arena',
      'boss-avatar',
      'slap-marks-layer',
      'slap-trail-canvas',
      'slap-hud',
      'slap-count-num',
      'slap-timer-num',
      'swipe-guide-arrow',
      'boss-victory-apologies',
      'victory-student-corner',
      'victory-student-apology-text',
      'victory-student-apology-art',
      'victory-parent-corner',
      'victory-parent-apology-text',
      'victory-parent-apology-art',
      'boss-roast-banner',
      'roast-crit-tag',
      'roast-cutin-text',
      'boss-deck',
      'boss-roast-options',
      'boss-slap-trigger',
      'btn-start-slap',
      'boss-victory-box',
      'boss-victory-text',
      'btn-back-classroom',
      'btn-share-victory',
      'modal-share',
      'btn-close-share',
      'share-local-tip',
      'btn-share-line',
      'btn-share-native',
      'btn-share-copy',
      'share-toast',
      'modal-codex',
      'btn-close-codex',
      'stat-brats',
      'stat-angels',
      'stat-slaps',
      'stat-bosses',
      'codex-list',
      'codex-apology-footer',
      'codex-apology-chars',
      'codex-apology-line'
    ];
    ids.forEach((id) => {
      el[id] = $(id);
    });
  }

  // ==================== FX & JUICE HELPERS ====================
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function triggerShake(level = 'sm') {
    const cls = level === 'lg' ? 'shake-lg' : 'shake-sm';
    el['game-container'].classList.remove('shake-sm', 'shake-lg');
    void el['game-container'].offsetWidth;
    el['game-container'].classList.add(cls);
  }

  function triggerFlash(color = 'white') {
    const cls = `flash-${color}`;
    el['fx-flash'].className = 'fx-layer';
    void el['fx-flash'].offsetWidth;
    el['fx-flash'].classList.add(cls);
  }

  function setSpeedlines(active, rage = false) {
    if (active) {
      el['fx-speedlines'].classList.remove('hidden');
      el['fx-speedlines'].classList.toggle('rage-mode', rage);
    } else {
      el['fx-speedlines'].classList.add('hidden');
      el['fx-speedlines'].classList.remove('rage-mode');
    }
  }

  function spawnPopupText(text, xPct = 50, yPct = 42, color = '#FFD93D', sizePx = 36) {
    const node = document.createElement('div');
    node.className = 'comic-sfx-pop';
    node.textContent = text;
    node.style.left = `${xPct}%`;
    node.style.top = `${yPct}%`;
    node.style.color = color;
    node.style.fontSize = `${sizePx}px`;
    el['fx-popup-layer'].appendChild(node);
    setTimeout(() => node.remove(), 820);
  }

  let reactionTimers = [];
  let reactionSideToggle = 0;

  function clearComicReactions() {
    reactionTimers.forEach((id) => clearTimeout(id));
    reactionTimers = [];
    el['comic-reaction-layer'].innerHTML = '';
  }

  function spawnComicReaction(poolKey, count = 1, mode = 'classroom') {
    const pool = Game.data.COMIC_REACTIONS[poolKey] || Game.data.COMIC_REACTIONS.punish;
    const picked = shuffle(pool).slice(0, count);
    const baseDelay = mode === 'slap' ? 60 : 340;

    picked.forEach((entry, i) => {
      const tid = setTimeout(() => {
        const bubble = document.createElement('div');
        const isLeft = poolKey === 'punish' ? true : reactionSideToggle % 2 === 0;
        reactionSideToggle++;

        bubble.className = `comic-reaction-bubble ${isLeft ? 'side-left' : 'side-right'} tone-${entry.tone || 'yellow'}`;

        // Smart safe-zone vertical placement so left/right bubbles stagger cleanly without stacking
        let topPct = isLeft ? 32 : 44;
        if (mode === 'slap') {
          topPct = isLeft ? 19 : 66;
        } else if (mode === 'roast') {
          topPct = isLeft ? 34 : 44;
        }
        bubble.style.top = `${topPct}%`;

        bubble.innerHTML = `
          <div class="reaction-speaker">${entry.speaker}</div>
          <div class="reaction-text">${entry.text}</div>
        `;
        el['comic-reaction-layer'].appendChild(bubble);

        // Keep at most 2 active bubbles on screen so it looks crisp like a comic page
        while (el['comic-reaction-layer'].children.length > 2) {
          el['comic-reaction-layer'].firstChild.remove();
        }

        const rmTid = setTimeout(() => bubble.remove(), 2450);
        reactionTimers.push(rmTid);
      }, baseDelay + i * 320);
      reactionTimers.push(tid);
    });
  }

  function updateHud() {
    const clamped = Math.min(state.bossProgress, BOSS_THRESHOLD);
    el['hud-boss-count'].textContent = `${clamped} / ${BOSS_THRESHOLD}`;
    el['hud-boss-fill'].style.width = `${(clamped / BOSS_THRESHOLD) * 100}%`;
  }

  function recordCodex(name, quote, badge) {
    const exists = state.codexLog.some((item) => item.name === name && item.quote === quote);
    if (!exists) {
      state.codexLog.unshift({ name, quote, badge });
    }
  }

  // ==================== SCREEN SWITCHING ====================
  function showScreen(screenId) {
    ['screen-title', 'screen-classroom', 'screen-boss'].forEach((id) => {
      el[id].classList.toggle('active', id === screenId);
    });
  }

  // ==================== CLASSROOM GAMEPLAY ====================
  function pickNextClassroomEvent() {
    state.eventCount++;
    // First event is always the iconic "你怎麼不滾回去啦！" brat!
    if (state.eventCount === 1) {
      const first = Game.data.BRAT_EVENTS[0];
      state.lastBratIds.push(first.id);
      return first;
    }

    // ~26% chance of Angel student (and guaranteed at least 1 angel on event 3 so players see both loops fast!)
    const shouldBeAngel = state.eventCount === 3 || Math.random() < 0.27;

    if (shouldBeAngel) {
      const pool = Game.data.ANGEL_EVENTS.filter((e) => !state.lastAngelIds.includes(e.id));
      const chosen = pool.length ? pickRandom(pool) : pickRandom(Game.data.ANGEL_EVENTS);
      state.lastAngelIds = [chosen.id, ...state.lastAngelIds].slice(0, 2);
      return chosen;
    }

    const pool = Game.data.BRAT_EVENTS.filter((e) => !state.lastBratIds.includes(e.id));
    const chosen = pool.length ? pickRandom(pool) : pickRandom(Game.data.BRAT_EVENTS);
    state.lastBratIds = [chosen.id, ...state.lastBratIds].slice(0, 4);
    return chosen;
  }

  function loadNextStudent() {
    setSpeedlines(false);
    clearComicReactions();
    state.eventResolved = false;

    const ev = pickNextClassroomEvent();
    state.currentEvent = ev;

    // Update Period
    el['stage-status-tag'].textContent = Game.data.PERIODS[state.periodIdx % Game.data.PERIODS.length];
    state.periodIdx++;

    // Reset Bubble & UI
    el['teacher-banner'].classList.add('hidden');
    el['student-apology-corner'].classList.add('hidden');
    el['deck-next-bar'].classList.add('hidden');
    el['projectile-layer'].innerHTML = '';

    const isBrat = ev.type === 'brat';
    el['student-bubble'].className = `comic-bubble ${isBrat ? 'bubble-rude' : 'bubble-angel'}`;
    el['student-name-tag'].textContent = ev.name;
    el['student-type-badge'].textContent = isBrat ? '⚠️ 白目欠教訓' : '✨ 乖寶寶天使';
    el['student-type-badge'].className = `type-pill ${isBrat ? 'pill-rude' : 'pill-angel'}`;
    el['student-quote'].textContent = ev.quote;
    el['desk-items'].textContent = ev.desk;

    // Render Avatar
    el['student-avatar'].className = 'character-sprite anim-enter';
    el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, isBrat ? 'rude' : 'angel');

    // Show Matching Deck
    el['deck-punish'].classList.toggle('hidden', !isBrat);
    el['deck-reward'].classList.toggle('hidden', isBrat);
    setDeckDisabled(false);
    updateHud();
  }

  function setDeckDisabled(disabled) {
    document.querySelectorAll('.action-card').forEach((btn) => {
      btn.disabled = disabled;
    });
  }

  function spawnSparkles(emojis) {
    for (let i = 0; i < 8; i++) {
      const sp = document.createElement('div');
      sp.className = 'fx-sparkle';
      sp.textContent = pickRandom(emojis);
      sp.style.left = `${30 + Math.random() * 40}%`;
      sp.style.top = `${32 + Math.random() * 30}%`;
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
      const dist = 55 + Math.random() * 55;
      sp.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      sp.style.setProperty('--dy', `${Math.sin(angle) * dist}px`);
      el['projectile-layer'].appendChild(sp);
    }
  }

  function handleClassroomAction(action) {
    if (state.eventResolved || !state.currentEvent) return;
    state.eventResolved = true;
    setDeckDisabled(true);

    const ev = state.currentEvent;
    const isBrat = ev.type === 'brat';

    state.bossProgress++;

    if (isBrat) {
      state.stats.brats++;
      state.lastPunishedBrat = ev;
      recordCodex(ev.name, ev.quote, '💥 已教訓');
      let replyText = '';
      let mood = 'bonked';

      if (action === 'chalk') {
        Game.audio.playChalk();
        // Flying chalk projectile
        const chalk = document.createElement('div');
        chalk.className = 'fx-chalk-missile';
        el['projectile-layer'].appendChild(chalk);
        replyText = pickRandom(Game.data.PUNISH_REPLIES.chalk);
        mood = 'bonked';

        setTimeout(() => {
          triggerFlash('white');
          triggerShake('lg');
          el['student-avatar'].className = 'character-sprite anim-hit';
          el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, mood);
          spawnPopupText('咚！！爆頭！', 52, 38, '#FFD93D', 38);
          spawnSparkles(['💥', '⭐', '💨']);
        }, 170);
      } else if (action === 'trashsquat') {
        Game.audio.playBucket();
        triggerFlash('white');
        triggerShake('sm');
        mood = 'trashsquat';
        replyText = pickRandom(Game.data.PUNISH_REPLIES.trashsquat);
        el['student-avatar'].className = 'character-sprite anim-bucket';
        el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, mood);
        spawnPopupText('垃圾桶旁半蹲！', 50, 36, '#80ED99', 34);
        spawnSparkles(['🗑️', '💨', '💦']);
      } else if (action === 'roastback') {
        Game.audio.playRoastCrit(true);
        setSpeedlines(true, false);
        triggerFlash('red');
        triggerShake('lg');
        mood = 'roasted';
        replyText = ev.roastBack;
        el['student-avatar'].className = 'character-sprite anim-roast';
        el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, mood);
        spawnPopupText(ev.sfxWord || '嗆爆教做人！', 50, 38, '#FF4757', 38);
        spawnSparkles(['🔥', '⚡', '💀']);
      } else if (action === 'slapstudent') {
        state.stats.slaps++;
        Game.audio.playSlap(5);
        triggerFlash('red');
        triggerShake('lg');
        mood = 'slapped';
        replyText = pickRandom(Game.data.PUNISH_REPLIES.slapstudent);

        // Slap Swipe Arc + Giant Red Comic Handprint right on the brat's cheek!
        const arc = document.createElement('div');
        arc.className = 'fx-slap-arc';
        el['projectile-layer'].appendChild(arc);

        const palm = document.createElement('div');
        palm.className = 'fx-student-palm';
        palm.innerHTML = Game.characters.getPalmMarkSVG();
        el['projectile-layer'].appendChild(palm);

        el['student-avatar'].className = 'character-sprite anim-slapped';
        el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, mood);
        spawnPopupText('啪！！清醒了沒！', 50, 36, '#FF4757', 38);
        spawnSparkles(['💥', '⭐', '💫']);
      }

      el['teacher-tag'].textContent = '👩‍🏫 老師反擊！';
      el['teacher-reply-text'].textContent = replyText;
      el['teacher-banner'].classList.remove('hidden');
      spawnComicReaction('punish', 1, 'classroom');

      // Show Polite Apologizing Student in Bottom-Right Corner (always clear of teacher banner!)
      setTimeout(() => {
        if (!state.eventResolved || state.currentEvent !== ev) return;
        const bannerH = el['teacher-banner'].offsetHeight || 96;
        el['student-apology-corner'].style.bottom = `${bannerH + 18}px`;
        el['student-apology-art'].innerHTML = Game.characters.getApologizingStudentSVG(ev.avatar);
        el['student-apology-text'].textContent = ev.apology;
        el['student-apology-corner'].classList.remove('hidden');
      }, 620);
    } else {
      // ANGEL REWARD!
      state.stats.angels++;
      recordCodex(ev.name, ev.quote, '⭐ 已獎勵');
      Game.audio.playReward();
      triggerFlash('gold');
      el['student-avatar'].className = 'character-sprite anim-blessed';
      el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, 'blessed');

      const rewardPopMap = {
        goldcard: '⭐ 黃金榮譽卡！',
        homeworkpass: '🎟️ 免寫作業！',
        snack: '🍬 頂級零食！',
        headpat: '💖 天使光環！'
      };
      spawnPopupText(rewardPopMap[action] || '✨ 乖寶寶讚啦！', 50, 36, '#FFD93D', 34);
      spawnSparkles(['✨', '⭐', '💖', '🌟']);

      const replyList = Game.data.REWARD_REPLIES[action] || Game.data.REWARD_REPLIES.goldcard;
      el['teacher-tag'].textContent = '💖 老師大力獎勵！';
      el['teacher-reply-text'].textContent = pickRandom(replyList);
      el['teacher-banner'].classList.remove('hidden');

      spawnComicReaction('reward', 2, 'classroom');
    }

    updateHud();

    // Show Next Button smoothly
    setTimeout(() => {
      el['deck-punish'].classList.add('hidden');
      el['deck-reward'].classList.add('hidden');
      if (state.bossProgress >= BOSS_THRESHOLD) {
        el['btn-next-student'].textContent = '⚠️ 走廊傳來高跟鞋聲…（恐龍家長來襲！）';
        el['btn-next-student'].classList.remove('btn-yellow');
        el['btn-next-student'].classList.add('btn-red');
      } else {
        el['btn-next-student'].textContent = '👉 爽啦！下一位同學進來！';
        el['btn-next-student'].classList.remove('btn-red');
        el['btn-next-student'].classList.add('btn-yellow');
      }
      el['deck-next-bar'].classList.remove('hidden');
    }, 360);
  }

  // ==================== BOSS BATTLE SYSTEM ====================
  function triggerBossIntro() {
    setSpeedlines(false);
    clearComicReactions();
    const boss = Game.data.BOSSES[state.bossIndex % Game.data.BOSSES.length];
    state.activeBoss = boss;
    state.bossIndex++;

    Game.audio.playBossAlarm();
    triggerShake('lg');

    el['boss-intro-name'].textContent = boss.name;
    el['boss-intro-sub'].textContent = boss.introSub;
    el['boss-intro-art'].innerHTML = Game.characters.getBossSVG(boss.id, 'arrogant', 0);
    el['overlay-boss-intro'].classList.remove('hidden');
  }

  function startBossBattle() {
    el['overlay-boss-intro'].classList.add('hidden');
    showScreen('screen-boss');

    const boss = state.activeBoss;
    state.bossRoundIdx = 0;
    state.bossHp = 100;
    state.teacherRage = 0;
    state.bossPhase = 'roast';
    state.slapCount = 0;

    el['boss-name-label'].textContent = `🦖 ${boss.name}・厚臉皮裝甲`;
    el['boss-speech-wrap'].classList.remove('hidden');
    el['slap-hud'].classList.add('hidden');
    el['boss-roast-banner'].classList.add('hidden');
    el['boss-slap-trigger'].classList.add('hidden');
    el['boss-victory-box'].classList.add('hidden');
    el['boss-victory-apologies'].classList.add('hidden');
    el['boss-deck'].classList.remove('hidden');
    el['boss-roast-options'].classList.remove('hidden');
    el['slap-marks-layer'].innerHTML = '';
    el['boss-arena'].classList.remove('slap-active');
    el['boss-avatar'].className = 'boss-sprite';

    updateBossBars();
    renderBossRound();
  }

  function updateBossBars() {
    el['boss-hp-text'].textContent = `${Math.max(0, state.bossHp)}%`;
    el['boss-hp-fill'].style.width = `${Math.max(0, state.bossHp)}%`;
    el['teacher-rage-text'].textContent = `${Math.min(100, state.teacherRage)}%`;
    el['teacher-rage-fill'].style.width = `${Math.min(100, state.teacherRage)}%`;
  }

  function renderBossRound() {
    const boss = state.activeBoss;
    const round = boss.rounds[state.bossRoundIdx];

    el['boss-quote'].textContent = round.quote;
    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(boss.id, 'arrogant', 0);
    el['boss-roast-banner'].classList.add('hidden');

    const container = el['boss-roast-options'];
    container.innerHTML = '';

    shuffle(round.options).forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'roast-btn';
      btn.innerHTML = `<span class="roast-tag">${opt.tag}</span><span>${opt.text}</span>`;
      btn.addEventListener('click', () => handleRoastChoice(opt));
      container.appendChild(btn);
    });
  }

  function handleRoastChoice(opt) {
    if (state.bossPhase !== 'roast') return;
    // Lock buttons briefly during reaction
    el['boss-roast-options'].querySelectorAll('button').forEach((b) => {
      b.disabled = true;
    });

    const boss = state.activeBoss;
    const isCrit = !!opt.crit;

    Game.audio.playRoastCrit(isCrit);
    triggerShake(isCrit ? 'lg' : 'sm');
    triggerFlash(isCrit ? 'red' : 'white');
    setSpeedlines(true, isCrit);

    // Update HP & Rage
    state.bossHp = Math.max(0, state.bossHp - 50);
    state.teacherRage = Math.min(100, state.teacherRage + 50);
    updateBossBars();

    // Boss Shocked Reaction!
    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(boss.id, 'shocked', 0);
    el['boss-quote'].textContent = opt.bossReact;
    el['roast-crit-tag'].textContent = isCrit ? '💥 證據暴擊 200%！！厚臉皮碎裂！' : '🔥 犀利打臉！臉皮龜裂！';
    el['roast-cutin-text'].textContent = opt.text;
    el['boss-roast-banner'].classList.remove('hidden');

    spawnPopupText(isCrit ? '💥 邏輯爆擊！！' : '🔥 嗆到語塞！', 50, 36, isCrit ? '#FF4757' : '#FFD93D', 38);
    spawnComicReaction('roast', 1, 'roast');

    setTimeout(() => {
      setSpeedlines(false);
      state.bossRoundIdx++;
      if (state.bossRoundIdx < boss.rounds.length) {
        renderBossRound();
      } else {
        // Thick skin shattered -> Ready for PHYSICAL SLAP PHASE!
        state.bossPhase = 'ready';
        el['boss-roast-options'].classList.add('hidden');
        el['boss-slap-trigger'].classList.remove('hidden');
        setSpeedlines(true, true);
        spawnPopupText('⚡ 怒氣 100% MAX！', 50, 34, '#FFD93D', 36);
      }
    }, 1550);
  }

  // ==================== PHASE 2: SWIPE-TO-SLAP ENGINE ====================
  const trailPoints = [];
  let pointerActive = false;
  let lastSwipeX = 0;
  let lastSwipeY = 0;
  let swipeMovedDistance = 0;

  function resizeSlapCanvas() {
    const canvas = el['slap-trail-canvas'];
    const rect = el['boss-arena'].getBoundingClientRect();
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function renderSlapTrailLoop() {
    const canvas = el['slap-trail-canvas'];
    const ctx = canvas.getContext('2d');
    const rect = el['boss-arena'].getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width, rect.height);

    const now = performance.now();
    // Keep points younger than 180ms
    while (trailPoints.length && now - trailPoints[0].t > 180) {
      trailPoints.shift();
    }

    if (trailPoints.length > 1) {
      for (let i = 1; i < trailPoints.length; i++) {
        const p0 = trailPoints[i - 1];
        const p1 = trailPoints[i];
        const age = 1 - (now - p1.t) / 180;
        if (age <= 0) continue;

        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.lineCap = 'round';
        ctx.lineWidth = Math.max(3, 22 * age);
        ctx.strokeStyle = `rgba(255, 71, 87, ${age * 0.9})`;
        ctx.stroke();

        ctx.lineWidth = Math.max(2, 10 * age);
        ctx.strokeStyle = `rgba(255, 217, 61, ${age})`;
        ctx.stroke();
      }
    }

    if (state.bossPhase === 'slap') {
      state.slapAnimFrame = requestAnimationFrame(renderSlapTrailLoop);
    } else {
      ctx.clearRect(0, 0, rect.width, rect.height);
    }
  }

  function startSlapPhase() {
    state.bossPhase = 'slap';
    state.slapCount = 0;
    state.slapTimeLeft = SLAP_DURATION_SEC;
    trailPoints.length = 0;

    el['boss-speech-wrap'].classList.add('hidden');
    el['boss-roast-banner'].classList.add('hidden');
    el['boss-slap-trigger'].classList.add('hidden');
    el['boss-deck'].classList.add('hidden');
    el['slap-hud'].classList.remove('hidden');
    el['boss-arena'].classList.add('slap-active');
    el['slap-count-num'].textContent = '0';
    el['slap-timer-num'].textContent = SLAP_DURATION_SEC.toFixed(1);

    setSpeedlines(true, true);
    resizeSlapCanvas();
    state.slapAnimFrame = requestAnimationFrame(renderSlapTrailLoop);

    const startTime = performance.now();
    if (state.slapTimerId) clearInterval(state.slapTimerId);
    state.slapTimerId = setInterval(() => {
      const elapsed = (performance.now() - startTime) / 1000;
      const remain = Math.max(0, SLAP_DURATION_SEC - elapsed);
      state.slapTimeLeft = remain;
      el['slap-timer-num'].textContent = remain.toFixed(1);
      if (remain <= 0) {
        clearInterval(state.slapTimerId);
        state.slapTimerId = null;
        finishSlapPhase();
      }
    }, 50);
  }

  function executeSlap(dir, localX, localY) {
    if (state.bossPhase !== 'slap') return;
    const now = performance.now();
    // Prevent accidental double-fire within 65ms
    if (now - state.lastSlapTime < 65) return;
    state.lastSlapTime = now;

    state.slapCount++;
    state.stats.slaps++;
    el['slap-count-num'].textContent = state.slapCount;

    // Audio & Juice
    Game.audio.playSlap(state.slapCount);
    triggerShake('lg');
    triggerFlash(state.slapCount % 2 === 0 ? 'red' : 'white');

    // Update Boss SVG to swollen slapped expression!
    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(
      state.activeBoss.id,
      'slapped',
      state.slapCount
    );

    // Snap face left or right
    const slapClass = dir >= 0 ? 'slap-right' : 'slap-left';
    el['boss-avatar'].classList.remove('slap-left', 'slap-right');
    void el['boss-avatar'].offsetWidth;
    el['boss-avatar'].classList.add(slapClass);
    setTimeout(() => {
      if (state.bossPhase === 'slap') {
        el['boss-avatar'].classList.remove('slap-left', 'slap-right');
      }
    }, 120);

    // Stamp Bright Red Comic Palm Print!
    const mark = document.createElement('div');
    mark.className = 'palm-mark';
    mark.innerHTML = Game.characters.getPalmMarkSVG();
    const rect = el['boss-arena'].getBoundingClientRect();
    const clampedX = Math.max(rect.width * 0.28, Math.min(rect.width * 0.72, localX));
    const clampedY = Math.max(rect.height * 0.30, Math.min(rect.height * 0.62, localY));
    mark.style.left = `${clampedX}px`;
    mark.style.top = `${clampedY}px`;
    mark.style.setProperty('--rot', `${(dir >= 0 ? -18 : 18) + (Math.random() * 20 - 10)}deg`);
    el['slap-marks-layer'].appendChild(mark);
    while (el['slap-marks-layer'].children.length > 10) {
      el['slap-marks-layer'].firstChild.remove();
    }

    // Comic Onomatopoeia Pop
    const words = ['啪！！', '超爽！！', '醒了沒！！', '啪啪啪！！', '如來神掌！', '這掌算我的！'];
    const word = state.slapCount >= 10 && state.slapCount % 5 === 0
      ? `🔥 ${state.slapCount} 連環巴掌！！`
      : pickRandom(words);
    spawnPopupText(
      word,
      38 + Math.random() * 24,
      24 + Math.random() * 18,
      state.slapCount % 2 === 0 ? '#FFD93D' : '#FF4757',
      32 + Math.min(12, state.slapCount)
    );

    if (state.slapCount === 1 || state.slapCount % 3 === 0) {
      spawnComicReaction('slap', 1, 'slap');
    }
  }

  function finishSlapPhase() {
    state.bossPhase = 'victory';
    pointerActive = false;
    el['slap-hud'].classList.add('hidden');
    el['boss-arena'].classList.remove('slap-active');

    // Guarantee at least 1 mighty finishing slap even if player didn't touch!
    const totalSlaps = Math.max(1, state.slapCount);
    if (state.slapCount === 0) {
      state.stats.slaps++;
    }

    // ULTIMATE KO LAUNCH!
    Game.audio.playBossKO();
    triggerFlash('gold');
    triggerShake('lg');
    el['slap-marks-layer'].innerHTML = '';
    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(state.activeBoss.id, 'slapped', totalSlaps + 4);
    el['boss-avatar'].classList.remove('slap-left', 'slap-right');
    el['boss-avatar'].classList.add('boss-ko-fly');

    spawnPopupText('🌟 轟出校門！！', 50, 38, '#FFD93D', 42);
    spawnComicReaction('slap', 2, 'slap');

    state.stats.bosses++;
    state.lastDefeatedBoss = state.activeBoss;
    recordCodex(
      `🦖 ${state.activeBoss.name}`,
      `被老師怒嗆後，狂賞 ${totalSlaps} 記耳光轟飛出校門！`,
      '🏆 已超渡'
    );

    setTimeout(() => {
      setSpeedlines(false);
      el['boss-deck'].classList.remove('hidden');
      el['boss-victory-text'].textContent =
        `共賞了 ${totalSlaps} 記響亮耳光！${state.activeBoss.koMessage}`;
      el['boss-victory-box'].classList.remove('hidden');

      // Show Polite Apologizing Parent (and Disciplined Student if any!) in the bottom corners!
      el['victory-parent-apology-art'].innerHTML = Game.characters.getApologizingBossSVG(state.activeBoss.id);
      el['victory-parent-apology-text'].textContent = state.activeBoss.apology;

      if (state.lastPunishedBrat) {
        el['victory-student-apology-art'].innerHTML = Game.characters.getApologizingStudentSVG(
          state.lastPunishedBrat.avatar
        );
        el['victory-student-apology-text'].textContent = state.lastPunishedBrat.apology;
        el['victory-student-corner'].classList.remove('hidden');
      } else {
        el['victory-student-corner'].classList.add('hidden');
      }
      el['boss-victory-apologies'].classList.remove('hidden');
    }, 850);
  }

  // Pointer Listeners for Slap Arena (Mobile Touch + Desktop Mouse)
  function bindSlapControls() {
    const arena = el['boss-arena'];

    const getLocalPos = (e) => {
      const rect = arena.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    arena.addEventListener('pointerdown', (e) => {
      if (state.bossPhase !== 'slap') return;
      arena.setPointerCapture(e.pointerId);
      pointerActive = true;
      const pos = getLocalPos(e);
      lastSwipeX = pos.x;
      lastSwipeY = pos.y;
      swipeMovedDistance = 0;
      trailPoints.push({ x: pos.x, y: pos.y, t: performance.now() });
    });

    arena.addEventListener('pointermove', (e) => {
      if (!pointerActive || state.bossPhase !== 'slap') return;
      const pos = getLocalPos(e);
      trailPoints.push({ x: pos.x, y: pos.y, t: performance.now() });

      const dx = pos.x - lastSwipeX;
      const dy = pos.y - lastSwipeY;
      const dist = Math.hypot(dx, dy);
      swipeMovedDistance += dist;

      // Trigger slap whenever swipe crosses 44px threshold!
      if (Math.abs(dx) >= 44 || dist >= 64) {
        const dir = dx !== 0 ? Math.sign(dx) : state.slapAltDir;
        state.slapAltDir = -dir;
        executeSlap(dir, pos.x, pos.y);
        lastSwipeX = pos.x;
        lastSwipeY = pos.y;
      }
    });

    const endPointer = (e) => {
      if (!pointerActive) return;
      pointerActive = false;
      // Fallback: if player quickly tapped the boss face without swiping, still reward with a crisp slap!
      if (state.bossPhase === 'slap' && swipeMovedDistance < 28) {
        const pos = getLocalPos(e);
        state.slapAltDir *= -1;
        executeSlap(state.slapAltDir, pos.x, pos.y);
      }
    };

    arena.addEventListener('pointerup', endPointer);
    arena.addEventListener('pointercancel', endPointer);
  }

  // ==================== SHARE MODAL (LINE & NATIVE SHARE) ====================
  function getSharePayload() {
    const url = global.location.href;
    const text =
      '《教室無雙：老師不忍了！》🔥 現實不能對白目學生丟粉筆、搧恐龍家長耳光，來這裡通通加倍奉還！免下載手機點開就能玩 👉';
    return { title: '教室無雙：老師不忍了！', text, url };
  }

  function openShareModal() {
    Game.audio.playClick();
    el['share-toast'].classList.add('hidden');
    const isLocal =
      global.location.protocol === 'file:' ||
      global.location.hostname === '127.0.0.1' ||
      global.location.hostname === 'localhost';
    el['share-local-tip'].classList.toggle('hidden', !isLocal);
    el['btn-share-native'].classList.toggle('hidden', typeof navigator.share !== 'function');
    el['modal-share'].classList.remove('hidden');
  }

  function showShareToast(msg) {
    el['share-toast'].textContent = msg;
    el['share-toast'].classList.remove('hidden');
  }

  function bindShareEvents() {
    [el['btn-share-title'], el['btn-share-hud'], el['btn-share-victory']].forEach((btn) => {
      if (btn) btn.addEventListener('click', openShareModal);
    });

    el['btn-close-share'].addEventListener('click', () => {
      Game.audio.playClick();
      el['modal-share'].classList.add('hidden');
    });
    el['modal-share'].addEventListener('click', (e) => {
      if (e.target === el['modal-share']) {
        el['modal-share'].classList.add('hidden');
      }
    });

    // Direct LINE Share
    el['btn-share-line'].addEventListener('click', () => {
      Game.audio.playClick();
      const { text, url } = getSharePayload();
      const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
        url
      )}&text=${encodeURIComponent(text)}`;
      global.open(lineUrl, '_blank', 'noopener,noreferrer');
    });

    // Mobile Native Web Share API
    el['btn-share-native'].addEventListener('click', async () => {
      Game.audio.playClick();
      if (!navigator.share) return;
      try {
        await navigator.share(getSharePayload());
        showShareToast('✅ 分享完成！快揪同事一起紓壓！');
      } catch (_) {}
    });

    // Copy Link + Funny Text
    el['btn-share-copy'].addEventListener('click', async () => {
      Game.audio.playClick();
      const { text, url } = getSharePayload();
      const fullText = `${text} ${url}`;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullText);
        } else {
          const ta = document.createElement('textarea');
          ta.value = fullText;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          ta.remove();
        }
        showShareToast('✅ 已複製推坑文案與網址！直接貼進 LINE 群組吧！');
      } catch (_) {
        showShareToast('⚠️ 請直接複製瀏覽器上方網址傳到 LINE！');
      }
    });
  }

  // ==================== CODEX MODAL ====================
  function openCodex() {
    Game.audio.playClick();
    el['stat-brats'].textContent = state.stats.brats;
    el['stat-angels'].textContent = state.stats.angels;
    el['stat-slaps'].textContent = state.stats.slaps;
    el['stat-bosses'].textContent = state.stats.bosses;

    const list = el['codex-list'];
    if (!state.codexLog.length) {
      list.innerHTML = '<div class="codex-entry">還沒開始教訓學生呢，快回教室拿粉筆！</div>';
    } else {
      list.innerHTML = state.codexLog
        .map(
          (item) => `
          <div class="codex-entry">
            <div class="codex-entry-top">
              <span>${item.name}</span>
              <span>${item.badge}</span>
            </div>
            <div class="codex-entry-quote">${item.quote}</div>
          </div>`
        )
        .join('');
    }
    // Show Polite Bowing Apology Corner Footer in Codex if any brat or boss has been disciplined
    if (state.lastPunishedBrat || state.lastDefeatedBoss) {
      let charsHtml = '';
      if (state.lastPunishedBrat) {
        charsHtml += `<div class="codex-mini-art">${Game.characters.getApologizingStudentSVG(
          state.lastPunishedBrat.avatar
        )}</div>`;
      }
      if (state.lastDefeatedBoss) {
        charsHtml += `<div class="codex-mini-art">${Game.characters.getApologizingBossSVG(
          state.lastDefeatedBoss.id
        )}</div>`;
      }
      el['codex-apology-chars'].innerHTML = charsHtml;
      el['codex-apology-line'].textContent =
        state.lastDefeatedBoss && state.lastPunishedBrat
          ? '「老師對不起！我們母子／父子一起向您鞠躬賠罪，以後一定乖乖聽話！」'
          : state.lastDefeatedBoss
          ? state.lastDefeatedBoss.apology
          : state.lastPunishedBrat.apology;
      el['codex-apology-footer'].classList.remove('hidden');
    } else {
      el['codex-apology-footer'].classList.add('hidden');
    }

    el['modal-codex'].classList.remove('hidden');
  }

  // ==================== INIT & EVENT BINDING ====================
  function init() {
    cacheDOM();

    // Render Title Screen Hero SVG
    el['title-hero-art'].innerHTML = Game.characters.getTitleTeacherSVG();

    // Start Game Button
    el['btn-start-game'].addEventListener('click', () => {
      Game.audio.init();
      Game.audio.playClick();
      showScreen('screen-classroom');
      loadNextStudent();
    });

    // Classroom Action Buttons (Punish & Reward)
    document.querySelectorAll('.action-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleClassroomAction(btn.dataset.action);
      });
    });

    // Next Student / Boss Trigger Button
    el['btn-next-student'].addEventListener('click', () => {
      Game.audio.playClick();
      if (state.bossProgress >= BOSS_THRESHOLD) {
        state.bossProgress = 0;
        updateHud();
        triggerBossIntro();
      } else {
        loadNextStudent();
      }
    });

    // Quick Summon Boss Button (Anytime instant catharsis!)
    el['btn-summon-boss'].addEventListener('click', () => {
      Game.audio.playClick();
      state.bossProgress = 0;
      updateHud();
      triggerBossIntro();
    });

    // Boss Intro -> Start Boss Fight
    el['btn-enter-boss'].addEventListener('click', () => {
      Game.audio.playClick();
      startBossBattle();
    });

    // Start Slap Phase Button
    el['btn-start-slap'].addEventListener('click', () => {
      Game.audio.playRoastCrit(true);
      startSlapPhase();
    });

    // Back to Classroom After Boss KO
    el['btn-back-classroom'].addEventListener('click', () => {
      Game.audio.playClick();
      showScreen('screen-classroom');
      loadNextStudent();
    });

    // Codex Modal
    el['btn-open-codex'].addEventListener('click', openCodex);
    el['btn-close-codex'].addEventListener('click', () => {
      Game.audio.playClick();
      el['modal-codex'].classList.add('hidden');
    });
    el['modal-codex'].addEventListener('click', (e) => {
      if (e.target === el['modal-codex']) {
        el['modal-codex'].classList.add('hidden');
      }
    });

    // Sound Toggle
    el['btn-toggle-sound'].addEventListener('click', () => {
      const muted = Game.audio.toggleMute();
      el['btn-toggle-sound'].textContent = muted ? '🔇' : '🔊';
      if (!muted) Game.audio.playClick();
    });

    bindSlapControls();
    bindShareEvents();
    global.addEventListener('resize', () => {
      if (state.bossPhase === 'slap') resizeSlapCanvas();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
