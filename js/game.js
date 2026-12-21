(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  const BOSS_THRESHOLD = 5;
  const SLAP_DURATION_SEC = 9.0;
  const SLAP_DRAG_GOAL = 15;

  const state = {
    bratCursor: 0,
    bossProgress: 0,
    bossIndex: 0,
    currentEvent: null,
    eventResolved: false,
    lastAngelIds: [],
    eventCount: 0,

    // Boss Battle State
    activeBoss: null,
    bossRoundIdx: 0,
    bossHp: 100,
    teacherRage: 0,
    bossPhase: 'roast', // 'roast' | 'ready' | 'slap' | 'dragready' | 'drag' | 'victory'
    slapCount: 0,
    slapUnlockedChimePlayed: false,
    slapTimeLeft: SLAP_DURATION_SEC,
    slapTimerId: null,
    slapAnimFrame: null,
    lastSlapTime: 0,
    slapAltDir: 1,

    // Session Codex Stats & Last Disciplined Characters (for Dynamic Injury Apology Corners)
    lastPunishedBrat: null,
    lastPunishedInjury: 'default',
    lastDefeatedBoss: null,
    lastBossWasDragged: false,
    stats: {
      brats: 0,
      angels: 0,
      slaps: 0,
      bosses: 0
    },
    codexLog: []
  };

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
      'btn-open-schedule',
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
      'btn-special-punish',
      'special-action-icon',
      'special-action-title',
      'special-action-desc',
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
      'slap-goal-pill',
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
      'boss-drag-trigger',
      'btn-start-drag',
      'boss-victory-box',
      'boss-victory-text',
      'btn-back-classroom',
      'btn-share-victory',
      'modal-schedule',
      'btn-close-schedule',
      'schedule-grid',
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

        let topPct = isLeft ? 32 : 44;
        if (mode === 'slap') {
          topPct = isLeft ? 22 : 66;
        } else if (mode === 'roast') {
          topPct = isLeft ? 34 : 44;
        }
        bubble.style.top = `${topPct}%`;

        bubble.innerHTML = `
          <div class="reaction-speaker">${entry.speaker}</div>
          <div class="reaction-text">${entry.text}</div>
        `;
        el['comic-reaction-layer'].appendChild(bubble);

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

  function showScreen(screenId) {
    ['screen-title', 'screen-classroom', 'screen-boss'].forEach((id) => {
      el[id].classList.toggle('active', id === screenId);
    });
  }

  // ==================== CLASSROOM GAMEPLAY ====================
  function pickNextClassroomEvent() {
    state.eventCount++;
    // Mix in refreshing Angel students every ~4th event (and guaranteed on event 4)
    const shouldBeAngel = state.eventCount % 4 === 0;
    if (shouldBeAngel) {
      const pool = Game.data.ANGEL_EVENTS.filter((e) => !state.lastAngelIds.includes(e.id));
      const chosen = pool.length ? pickRandom(pool) : pickRandom(Game.data.ANGEL_EVENTS);
      state.lastAngelIds = [chosen.id, ...state.lastAngelIds].slice(0, 2);
      return chosen;
    }

    // Rotate cleanly through all 6 subjects + 3 campus events in order!
    const ev = Game.data.BRAT_EVENTS[state.bratCursor % Game.data.BRAT_EVENTS.length];
    state.bratCursor++;
    return ev;
  }

  function loadStudentEvent(ev) {
    setSpeedlines(false);
    clearComicReactions();
    state.eventResolved = false;
    state.currentEvent = ev;

    el['stage-status-tag'].textContent = ev.subject || '📚 上課時間';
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

    el['student-avatar'].className = 'character-sprite anim-enter';
    el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, isBrat ? 'rude' : 'angel');

    if (isBrat && ev.special) {
      el['special-action-icon'].textContent = ev.special.icon;
      el['special-action-title'].textContent = ev.special.title;
      el['special-action-desc'].textContent = ev.special.desc;
    }

    el['deck-punish'].classList.toggle('hidden', !isBrat);
    el['deck-reward'].classList.toggle('hidden', isBrat);
    setDeckDisabled(false);
    updateHud();
  }

  function loadNextStudent() {
    loadStudentEvent(pickNextClassroomEvent());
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

  function finishBratResolution(ev, injuryType, replyText, avatarMood, animClass, popupWord, popupColor) {
    state.stats.brats++;
    state.bossProgress++;
    state.lastPunishedBrat = ev;
    state.lastPunishedInjury = injuryType;
    recordCodex(`${ev.subject}・${ev.name}`, ev.quote, '💥 已教訓');

    el['student-avatar'].className = `character-sprite ${animClass}`;
    el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, avatarMood);
    if (popupWord) {
      spawnPopupText(popupWord, 50, 36, popupColor || '#FFD93D', 36);
    }

    el['teacher-tag'].textContent = '👩‍🏫 老師反擊！';
    el['teacher-reply-text'].textContent = replyText;
    el['teacher-banner'].classList.remove('hidden');
    spawnComicReaction('punish', 1, 'classroom');
    updateHud();

    // Reveal Dynamic Injury-Matched Battered Apologizing Student in Bottom-Right Corner!
    setTimeout(() => {
      if (!state.eventResolved || state.currentEvent !== ev) return;
      const bannerH = el['teacher-banner'].offsetHeight || 96;
      el['student-apology-corner'].style.bottom = `${bannerH + 18}px`;
      el['student-apology-art'].innerHTML = Game.characters.getApologizingStudentSVG(ev.avatar, injuryType);
      el['student-apology-text'].textContent = ev.apology;
      el['student-apology-corner'].classList.remove('hidden');
    }, 560);

    // Reveal Next Button
    setTimeout(() => {
      el['deck-punish'].classList.add('hidden');
      el['deck-reward'].classList.add('hidden');
      if (state.bossProgress >= BOSS_THRESHOLD) {
        el['btn-next-student'].textContent = '⚠️ 走廊傳來高跟鞋聲…（恐龍家長來襲！）';
        el['btn-next-student'].classList.remove('btn-yellow');
        el['btn-next-student'].classList.add('btn-red');
      } else {
        el['btn-next-student'].textContent = '👉 爽啦！下一節課／下一位同學！';
        el['btn-next-student'].classList.remove('btn-red');
        el['btn-next-student'].classList.add('btn-yellow');
      }
      el['deck-next-bar'].classList.remove('hidden');
    }, 360);
  }

  function handleClassroomAction(action) {
    if (state.eventResolved || !state.currentEvent) return;
    state.eventResolved = true;
    setDeckDisabled(true);

    const ev = state.currentEvent;
    const isBrat = ev.type === 'brat';

    if (!isBrat) {
      // ANGEL REWARD!
      state.stats.angels++;
      state.bossProgress++;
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
      updateHud();

      setTimeout(() => {
        el['deck-punish'].classList.add('hidden');
        el['deck-reward'].classList.add('hidden');
        if (state.bossProgress >= BOSS_THRESHOLD) {
          el['btn-next-student'].textContent = '⚠️ 走廊傳來高跟鞋聲…（恐龍家長來襲！）';
          el['btn-next-student'].classList.remove('btn-yellow');
          el['btn-next-student'].classList.add('btn-red');
        } else {
          el['btn-next-student'].textContent = '👉 好療癒！下一節課繼續！';
          el['btn-next-student'].classList.remove('btn-red');
          el['btn-next-student'].classList.add('btn-yellow');
        }
        el['deck-next-bar'].classList.remove('hidden');
      }, 360);
      return;
    }

    // ==================== BRAT PUNISHMENTS ====================
    if (action === 'special' && ev.special) {
      const sp = ev.special;

      // Interactive Mini-game 1: Angry Birds Chair Launch!
      if (sp.id === 'chairlaunch') {
        Game.audio.playClick();
        Game.minigames.startChairLaunchGame(ev, (res) => {
          triggerFlash('white');
          triggerShake('lg');
          spawnSparkles(['🪑', '🌿', '💥']);
          finishBratResolution(
            ev,
            'chairlaunch',
            `${sp.reply}（整張椅子飛出窗外 ${res.distance} 公尺墜落樹叢！）`,
            'bonked',
            'anim-hit',
            sp.sfxWord,
            '#FFD93D'
          );
        });
        return;
      }

      // Interactive Mini-game 2: PE Campus Map Draw-Route Run!
      if (sp.id === 'maprun') {
        Game.audio.playClick();
        Game.minigames.startMapRunGame(ev, (res) => {
          triggerFlash('white');
          triggerShake('sm');
          spawnSparkles(['💦', '🏁', '🏃']);
          finishBratResolution(
            ev,
            'maprun',
            `${sp.reply}（全校狂奔 ${res.meters} 公尺直接趴地吐舌頭！）`,
            'roasted',
            'anim-roast',
            sp.sfxWord,
            '#72EFDD'
          );
        });
        return;
      }

      // Natural Science: High-Voltage Cartoon Electric Shock!
      if (sp.id === 'electroshock') {
        Game.audio.playZap();
        triggerFlash('white');
        triggerShake('lg');
        const bolts = document.createElement('div');
        bolts.className = 'fx-lightning-bolts';
        el['projectile-layer'].appendChild(bolts);
        el['student-avatar'].className = 'character-sprite anim-zapped';
        el['student-avatar'].innerHTML = Game.characters.getStudentSVG(ev.avatar, 'zapped_xray');
        spawnPopupText('⚡ 滋滋滋滋！！', 50, 34, '#72EFDD', 38);

        setTimeout(() => {
          bolts.remove();
          triggerFlash('gold');
          spawnSparkles(['⚡', '💨', '💥']);
          finishBratResolution(ev, 'electroshock', sp.reply, 'zapped', 'anim-hit', sp.sfxWord, '#FFD93D');
        }, 560);
        return;
      }

      // Music: Soprano Recorder Head Bonk!
      if (sp.id === 'recorderbonk') {
        Game.audio.playRecorderBonk();
        setTimeout(() => {
          triggerFlash('white');
          triggerShake('lg');
          spawnSparkles(['🎵', '💫', '💥']);
          finishBratResolution(ev, 'recorderbonk', sp.reply, 'recorderbonk', 'anim-hit', sp.sfxWord, '#FF9EBB');
        }, 160);
        return;
      }

      // Math: Giant Wooden Set Square Slam!
      if (sp.id === 'setsquare') {
        Game.audio.playCrash();
        triggerFlash('white');
        triggerShake('lg');
        spawnSparkles(['📐', '💥', '⭐']);
        finishBratResolution(ev, 'setsquare', sp.reply, 'setsquare', 'anim-hit', sp.sfxWord, '#FFD93D');
        return;
      }

      // Social Studies: Supersonic Globe Spin!
      if (sp.id === 'globespin') {
        Game.audio.playSpinWhirl();
        triggerFlash('white');
        triggerShake('sm');
        spawnSparkles(['🌍', '💫', '🌀']);
        finishBratResolution(ev, 'globespin', sp.reply, 'globespin', 'anim-spin', sp.sfxWord, '#72EFDD');
        return;
      }

      // Recess: Slap Brat Back With Their Own Sneaker!
      if (sp.id === 'shoeslap') {
        state.stats.slaps++;
        Game.audio.playSlap(7);
        triggerFlash('red');
        triggerShake('lg');
        const arc = document.createElement('div');
        arc.className = 'fx-slap-arc';
        el['projectile-layer'].appendChild(arc);
        spawnSparkles(['👟', '💥', '⭐']);
        finishBratResolution(ev, 'shoeslap', sp.reply, 'shoeslap', 'anim-slapped', sp.sfxWord, '#FF4757');
        return;
      }

      // Crossing Guard: Yellow Flagpole Bonk!
      if (sp.id === 'flagpole') {
        Game.audio.playBucket();
        triggerFlash('gold');
        triggerShake('lg');
        spawnSparkles(['🚩', '💥', '⭐']);
        finishBratResolution(ev, 'flagpole', sp.reply, 'flagpole', 'anim-hit', sp.sfxWord, '#FFD93D');
        return;
      }

      // Corridor Running: Spartan Kick Into Ecological Pond!
      if (sp.id === 'ecopond') {
        Game.audio.playSplashKick();
        const shoe = document.createElement('div');
        shoe.className = 'fx-kick-shoe';
        shoe.textContent = '🦶';
        el['projectile-layer'].appendChild(shoe);
        setTimeout(() => {
          const splash = document.createElement('div');
          splash.className = 'fx-water-splash';
          el['projectile-layer'].appendChild(splash);
          triggerFlash('white');
          triggerShake('lg');
          spawnSparkles(['💦', '🐸', '🌿']);
          finishBratResolution(ev, 'ecopond', sp.reply, 'ecopond', 'anim-bucket', sp.sfxWord, '#4CC9F0');
        }, 210);
        return;
      }
    }

    // ==================== UNIVERSAL 3 MOVES: 丟板擦 / 搧耳光 / 用腳踹 ====================
    if (action === 'eraser') {
      Game.audio.playEraser();
      const eraser = document.createElement('div');
      eraser.className = 'fx-eraser-bomb';
      el['projectile-layer'].appendChild(eraser);
      setTimeout(() => {
        const dust = document.createElement('div');
        dust.className = 'fx-dust-cloud';
        el['projectile-layer'].appendChild(dust);
        triggerFlash('white');
        triggerShake('lg');
        finishBratResolution(
          ev,
          'eraser',
          pickRandom(Game.data.PUNISH_REPLIES.eraser),
          'eraser',
          'anim-hit',
          '粉筆灰核彈！',
          '#FFFFFF'
        );
      }, 200);
    } else if (action === 'slapstudent') {
      state.stats.slaps++;
      Game.audio.playSlap(5);
      triggerFlash('red');
      triggerShake('lg');
      const arc = document.createElement('div');
      arc.className = 'fx-slap-arc';
      el['projectile-layer'].appendChild(arc);
      const palm = document.createElement('div');
      palm.className = 'fx-student-palm';
      palm.innerHTML = Game.characters.getPalmMarkSVG();
      el['projectile-layer'].appendChild(palm);
      spawnSparkles(['💥', '⭐', '💫']);
      finishBratResolution(
        ev,
        'slapstudent',
        pickRandom(Game.data.PUNISH_REPLIES.slapstudent),
        'slapped',
        'anim-slapped',
        '啪！！清醒了沒！',
        '#FF4757'
      );
    } else if (action === 'kickstudent') {
      Game.audio.playKick();
      triggerFlash('red');
      triggerShake('lg');
      const shoe = document.createElement('div');
      shoe.className = 'fx-kick-shoe';
      shoe.textContent = '🦶';
      el['projectile-layer'].appendChild(shoe);
      spawnSparkles(['💥', '👟', '⭐']);
      finishBratResolution(
        ev,
        'kickstudent',
        pickRandom(Game.data.PUNISH_REPLIES.kickstudent),
        'kicked',
        'anim-kicked',
        '飛天一腳！！砰！',
        '#FF8C42'
      );
    }
  }

  // ==================== SCHEDULE QUICK-PICKER MODAL ====================
  function openScheduleModal() {
    Game.audio.playClick();
    const grid = el['schedule-grid'];
    grid.innerHTML = '';

    Game.data.BRAT_EVENTS.forEach((ev) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'schedule-item-btn';
      btn.innerHTML = `
        <span class="sch-subject">${ev.subject}</span>
        <span class="sch-title">${ev.shortTitle}</span>
        <span class="sch-move">${ev.special.icon} ${ev.special.title}</span>
      `;
      btn.addEventListener('click', () => {
        Game.audio.playClick();
        el['modal-schedule'].classList.add('hidden');
        showScreen('screen-classroom');
        loadStudentEvent(ev);
      });
      grid.appendChild(btn);
    });

    // Bonus quick jump cards for Angel & Dino Boss!
    const angelBtn = document.createElement('button');
    angelBtn.type = 'button';
    angelBtn.className = 'schedule-item-btn';
    angelBtn.style.background = '#e0fbfc';
    angelBtn.innerHTML = `
      <span class="sch-subject">✨ 治癒時刻</span>
      <span class="sch-title">暖心天使乖寶寶</span>
      <span class="sch-move">⭐ 頒發榮譽金卡</span>
    `;
    angelBtn.addEventListener('click', () => {
      Game.audio.playClick();
      el['modal-schedule'].classList.add('hidden');
      showScreen('screen-classroom');
      loadStudentEvent(pickRandom(Game.data.ANGEL_EVENTS));
    });
    grid.appendChild(angelBtn);

    const bossBtn = document.createElement('button');
    bossBtn.type = 'button';
    bossBtn.className = 'schedule-item-btn';
    bossBtn.style.background = '#ffe5ec';
    bossBtn.innerHTML = `
      <span class="sch-subject">🦖 魔王對決</span>
      <span class="sch-title">召喚恐龍家長</span>
      <span class="sch-move">👋 9秒耳光＋拖椅暴走</span>
    `;
    bossBtn.addEventListener('click', () => {
      Game.audio.playClick();
      el['modal-schedule'].classList.add('hidden');
      triggerBossIntro();
    });
    grid.appendChild(bossBtn);

    el['modal-schedule'].classList.remove('hidden');
  }

  // ==================== BOSS BATTLE SYSTEM (3 PHASES!) ====================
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
    state.slapUnlockedChimePlayed = false;

    el['boss-name-label'].textContent = `🦖 ${boss.name}・厚臉皮裝甲`;
    el['boss-speech-wrap'].classList.remove('hidden');
    el['slap-hud'].classList.add('hidden');
    el['boss-roast-banner'].classList.add('hidden');
    el['boss-slap-trigger'].classList.add('hidden');
    el['boss-drag-trigger'].classList.add('hidden');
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
    el['boss-roast-options'].querySelectorAll('button').forEach((b) => {
      b.disabled = true;
    });

    const boss = state.activeBoss;
    const isCrit = !!opt.crit;

    Game.audio.playRoastCrit(isCrit);
    triggerShake(isCrit ? 'lg' : 'sm');
    triggerFlash(isCrit ? 'red' : 'white');
    setSpeedlines(true, isCrit);

    state.bossHp = Math.max(0, state.bossHp - 50);
    state.teacherRage = Math.min(100, state.teacherRage + 50);
    updateBossBars();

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
        state.bossPhase = 'ready';
        el['boss-roast-options'].classList.add('hidden');
        el['boss-slap-trigger'].classList.remove('hidden');
        setSpeedlines(true, true);
        spawnPopupText('⚡ 怒氣 100% MAX！', 50, 34, '#FFD93D', 36);
      }
    }, 1500);
  }

  // ==================== PHASE 2: 9-SECOND SWIPE-TO-SLAP ENGINE ====================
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

  function updateSlapGoalPill() {
    if (state.slapCount >= SLAP_DRAG_GOAL) {
      el['slap-goal-pill'].textContent = `🔥 已達 ${SLAP_DRAG_GOAL} 下！解鎖【🪑 綁椅子校園大暴走】！！`;
      el['slap-goal-pill'].classList.add('unlocked');
    } else {
      el['slap-goal-pill'].textContent = `🎯 達 ${SLAP_DRAG_GOAL} 下解鎖【綁椅子校園拖行暴走】 (${state.slapCount} / ${SLAP_DRAG_GOAL})`;
      el['slap-goal-pill'].classList.remove('unlocked');
    }
  }

  function startSlapPhase() {
    state.bossPhase = 'slap';
    state.slapCount = 0;
    state.slapUnlockedChimePlayed = false;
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
    updateSlapGoalPill();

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
    if (now - state.lastSlapTime < 55) return;
    state.lastSlapTime = now;

    state.slapCount++;
    state.stats.slaps++;
    el['slap-count-num'].textContent = state.slapCount;
    updateSlapGoalPill();

    if (state.slapCount >= SLAP_DRAG_GOAL && !state.slapUnlockedChimePlayed) {
      state.slapUnlockedChimePlayed = true;
      Game.audio.playReward();
      spawnPopupText('🪑 拖椅暴走已解鎖！！', 50, 26, '#FFD93D', 32);
    }

    Game.audio.playSlap(state.slapCount);
    triggerShake('lg');
    triggerFlash(state.slapCount % 2 === 0 ? 'red' : 'white');

    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(
      state.activeBoss.id,
      'slapped',
      state.slapCount
    );

    const slapClass = dir >= 0 ? 'slap-right' : 'slap-left';
    el['boss-avatar'].classList.remove('slap-left', 'slap-right');
    void el['boss-avatar'].offsetWidth;
    el['boss-avatar'].classList.add(slapClass);
    setTimeout(() => {
      if (state.bossPhase === 'slap') {
        el['boss-avatar'].classList.remove('slap-left', 'slap-right');
      }
    }, 115);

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

    const words = ['啪！！', '超爽！！', '醒了沒！！', '啪啪啪！！', '如來神掌！', '這掌算我的！'];
    const word = state.slapCount >= 10 && state.slapCount % 5 === 0
      ? `🔥 ${state.slapCount} 連環巴掌！！`
      : pickRandom(words);
    spawnPopupText(
      word,
      38 + Math.random() * 24,
      28 + Math.random() * 16,
      state.slapCount % 2 === 0 ? '#FFD93D' : '#FF4757',
      32 + Math.min(10, state.slapCount)
    );

    if (state.slapCount === 1 || state.slapCount % 4 === 0) {
      spawnComicReaction('slap', 1, 'slap');
    }
  }

  function finishSlapPhase() {
    pointerActive = false;
    el['slap-hud'].classList.add('hidden');
    el['boss-arena'].classList.remove('slap-active');

    // Check if player hit >= 15 slaps -> UNLOCK PHASE 3: CAMPUS CHAIR DRAG RAMPAGE!
    if (state.slapCount >= SLAP_DRAG_GOAL) {
      state.bossPhase = 'dragready';
      Game.audio.playRoastCrit(true);
      triggerFlash('gold');
      triggerShake('lg');
      el['boss-deck'].classList.remove('hidden');
      el['boss-drag-trigger'].classList.remove('hidden');
      spawnPopupText('🪑 強制綁上椅子！！', 50, 36, '#FFD93D', 38);
      return;
    }

    // < 15 slaps -> Classic KO launch out of school gate!
    showBossVictory(false, null);
  }

  function startBossChairDragPhase() {
    state.bossPhase = 'drag';
    el['boss-drag-trigger'].classList.add('hidden');
    el['slap-marks-layer'].innerHTML = '';
    setSpeedlines(false);

    Game.minigames.startBossChairDragGame(state.activeBoss, (dragStats) => {
      showBossVictory(true, dragStats);
    });
  }

  function showBossVictory(didDrag, dragStats) {
    state.bossPhase = 'victory';
    const totalSlaps = Math.max(1, state.slapCount);
    if (state.slapCount === 0) {
      state.stats.slaps++;
    }

    Game.audio.playBossKO();
    triggerFlash('gold');
    triggerShake('lg');
    el['slap-marks-layer'].innerHTML = '';
    el['boss-avatar'].innerHTML = Game.characters.getBossSVG(state.activeBoss.id, 'slapped', totalSlaps + 4);
    el['boss-avatar'].classList.remove('slap-left', 'slap-right');
    el['boss-avatar'].classList.add('boss-ko-fly');

    spawnPopupText(didDrag ? '🏆 校園拖行大成功！！' : '🌟 轟出校門！！', 50, 36, '#FFD93D', 38);
    spawnComicReaction('slap', 1, 'slap');

    state.stats.bosses++;
    state.lastDefeatedBoss = state.activeBoss;
    state.lastBossWasDragged = !!didDrag;

    const codexNote = didDrag
      ? `狂賞 ${totalSlaps} 記耳光後綁上椅子拖遍校園（撞牆 ${dragStats.wallHits} 次、被野孩子撞 ${dragStats.kidHits} 次）！`
      : `被老師怒嗆後，狂賞 ${totalSlaps} 記耳光轟飛出校門！`;
    recordCodex(`🦖 ${state.activeBoss.name}`, codexNote, didDrag ? '🪑 拖椅超渡' : '🏆 已超渡');

    setTimeout(() => {
      setSpeedlines(false);
      el['boss-deck'].classList.remove('hidden');
      if (didDrag) {
        el['boss-victory-text'].textContent =
          `狂賞 ${totalSlaps} 記耳光＋綁椅拖行校園（撞牆 ${dragStats.wallHits} 次、被野孩子撞飛 ${dragStats.kidHits} 次）！${state.activeBoss.dragKoMessage}`;
      } else {
        el['boss-victory-text'].textContent =
          `共賞了 ${totalSlaps} 記響亮耳光！${state.activeBoss.koMessage}（💡 下次 9 秒內搧滿 ${SLAP_DRAG_GOAL} 下可解鎖「綁椅子校園拖行大暴走」！）`;
      }
      el['boss-victory-box'].classList.remove('hidden');

      // Show Ultra-Battered Apologizing Parent & Disciplined Student in the bottom corners!
      el['victory-parent-apology-art'].innerHTML = Game.characters.getApologizingBossSVG(
        state.activeBoss.id,
        didDrag
      );
      el['victory-parent-apology-text'].textContent = state.activeBoss.apology;

      if (state.lastPunishedBrat) {
        el['victory-student-apology-art'].innerHTML = Game.characters.getApologizingStudentSVG(
          state.lastPunishedBrat.avatar,
          state.lastPunishedInjury
        );
        el['victory-student-apology-text'].textContent = state.lastPunishedBrat.apology;
        el['victory-student-corner'].classList.remove('hidden');
      } else {
        el['victory-student-corner'].classList.add('hidden');
      }
      el['boss-victory-apologies'].classList.remove('hidden');
    }, 820);
  }

  // Pointer Listeners for Slap Arena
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

      if (Math.abs(dx) >= 40 || dist >= 58) {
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
      '《教室無雙：老師不忍了！》🔥 彈射屁孩椅子、畫校園地圖罰跑、十萬伏特電擊、踢下生態池、還能狂搧恐龍家長耳光再綁椅子拖去撞牆！免下載手機點開就能玩 👉';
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

    el['btn-share-line'].addEventListener('click', () => {
      Game.audio.playClick();
      const { text, url } = getSharePayload();
      const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(
        url
      )}&text=${encodeURIComponent(text)}`;
      global.open(lineUrl, '_blank', 'noopener,noreferrer');
    });

    el['btn-share-native'].addEventListener('click', async () => {
      Game.audio.playClick();
      if (!navigator.share) return;
      try {
        await navigator.share(getSharePayload());
        showShareToast('✅ 分享完成！快揪同事一起紓壓！');
      } catch (_) {}
    });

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
      list.innerHTML = '<div class="codex-entry">還沒開始教訓學生呢，快回教室開打！</div>';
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

    if (state.lastPunishedBrat || state.lastDefeatedBoss) {
      let charsHtml = '';
      if (state.lastPunishedBrat) {
        charsHtml += `<div class="codex-mini-art">${Game.characters.getApologizingStudentSVG(
          state.lastPunishedBrat.avatar,
          state.lastPunishedInjury
        )}</div>`;
      }
      if (state.lastDefeatedBoss) {
        charsHtml += `<div class="codex-mini-art">${Game.characters.getApologizingBossSVG(
          state.lastDefeatedBoss.id,
          state.lastBossWasDragged
        )}</div>`;
      }
      el['codex-apology-chars'].innerHTML = charsHtml;
      el['codex-apology-line'].textContent =
        state.lastDefeatedBoss && state.lastPunishedBrat
          ? '「嗚嗚老師對不起！我們鼻青臉腫一起跪地向您賠罪，以後絕對乖乖聽話！」'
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
    el['title-hero-art'].innerHTML = Game.characters.getTitleTeacherSVG();

    el['btn-start-game'].addEventListener('click', () => {
      Game.audio.init();
      Game.audio.playClick();
      showScreen('screen-classroom');
      loadNextStudent();
    });

    document.querySelectorAll('.action-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        handleClassroomAction(btn.dataset.action);
      });
    });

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

    el['btn-open-schedule'].addEventListener('click', openScheduleModal);
    el['btn-close-schedule'].addEventListener('click', () => {
      Game.audio.playClick();
      el['modal-schedule'].classList.add('hidden');
    });
    el['modal-schedule'].addEventListener('click', (e) => {
      if (e.target === el['modal-schedule']) {
        el['modal-schedule'].classList.add('hidden');
      }
    });

    el['btn-summon-boss'].addEventListener('click', () => {
      Game.audio.playClick();
      state.bossProgress = 0;
      updateHud();
      triggerBossIntro();
    });

    el['btn-enter-boss'].addEventListener('click', () => {
      Game.audio.playClick();
      startBossBattle();
    });

    el['btn-start-slap'].addEventListener('click', () => {
      Game.audio.playRoastCrit(true);
      startSlapPhase();
    });

    el['btn-start-drag'].addEventListener('click', () => {
      Game.audio.playClick();
      startBossChairDragPhase();
    });

    el['btn-back-classroom'].addEventListener('click', () => {
      Game.audio.playClick();
      showScreen('screen-classroom');
      loadNextStudent();
    });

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
