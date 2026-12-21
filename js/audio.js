(function (global) {
  'use strict';

  const Game = (global.Game = global.Game || {});

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.noiseBuffer = null;
    }

    init() {
      if (!this.ctx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
          this.noiseBuffer = this._createNoiseBuffer(1.0);
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    vibrate(pattern) {
      if (this.muted) return;
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      if (navigator.vibrate) {
        try {
          navigator.vibrate(pattern);
        } catch (_) {}
      }
    }

    _createNoiseBuffer(seconds) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * seconds);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    }

    _ready() {
      if (this.muted) return false;
      this.init();
      return !!this.ctx;
    }

    playClick() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, t);
      osc.frequency.exponentialRampToValueAtTime(780, t + 0.05);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.065);
    }

    // 飛天粉筆：咻——咚！＋卡通彈簧聲
    playChalk() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // 1) Whoosh
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(600, t);
      bp.frequency.exponentialRampToValueAtTime(2400, t + 0.16);
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.22, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      noise.connect(bp).connect(nGain).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.19);

      // 2) Hollow cartoon BONK at t + 0.16
      const bonk = this.ctx.createOscillator();
      const bGain = this.ctx.createGain();
      bonk.type = 'sine';
      bonk.frequency.setValueAtTime(340, t + 0.16);
      bonk.frequency.exponentialRampToValueAtTime(95, t + 0.28);
      bGain.gain.setValueAtTime(0.45, t + 0.16);
      bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.31);
      bonk.connect(bGain).connect(this.ctx.destination);
      bonk.start(t + 0.16);
      bonk.stop(t + 0.32);

      // 3) Comedic boing overtone
      const boing = this.ctx.createOscillator();
      const boingGain = this.ctx.createGain();
      boing.type = 'triangle';
      boing.frequency.setValueAtTime(210, t + 0.22);
      boing.frequency.exponentialRampToValueAtTime(520, t + 0.38);
      boing.frequency.exponentialRampToValueAtTime(290, t + 0.48);
      boingGain.gain.setValueAtTime(0.2, t + 0.22);
      boingGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
      boing.connect(boingGain).connect(this.ctx.destination);
      boing.start(t + 0.22);
      boing.stop(t + 0.52);

      this.vibrate([30, 60, 50]);
    }

    // 罰站舉水桶：金屬哐噹 + 哀怨小號
    playBucket() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Metallic clang
      [390, 587, 812].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = idx === 0 ? 'square' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.88, t + 0.32);
        g.gain.setValueAtTime(0.16, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.36);
      });

      // Sad trombone wah-wah
      const notes = [311, 293, 277, 261];
      notes.forEach((f, i) => {
        const start = t + 0.18 + i * 0.11;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(f, start);
        if (i === 3) {
          osc.frequency.linearRampToValueAtTime(f * 0.88, start + 0.22);
        }
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1100;
        g.gain.setValueAtTime(0.11, start);
        g.gain.exponentialRampToValueAtTime(0.001, start + (i === 3 ? 0.25 : 0.1));
        osc.connect(lp).connect(g).connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + (i === 3 ? 0.26 : 0.11));
      });

      this.vibrate(70);
    }

    // 以牙還牙：帥氣反擊重擊＋勝利喇叭
    playTitForTat() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Punchy impact
      const impact = this.ctx.createOscillator();
      const ig = this.ctx.createGain();
      impact.type = 'sawtooth';
      impact.frequency.setValueAtTime(160, t);
      impact.frequency.exponentialRampToValueAtTime(42, t + 0.22);
      ig.gain.setValueAtTime(0.36, t);
      ig.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      impact.connect(ig).connect(this.ctx.destination);
      impact.start(t);
      impact.stop(t + 0.26);

      // Dramatic brass stinger
      [440, 554.37, 659.25].forEach((freq) => {
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, t + 0.05);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1900;
        g.gain.setValueAtTime(0.1, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
        osc.connect(lp).connect(g).connect(this.ctx.destination);
        osc.start(t + 0.05);
        osc.stop(t + 0.44);
      });

      this.vibrate([40, 30, 80]);
    }

    // 板擦核彈：重砸＋粉筆灰大爆炸
    playEraser() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Low boom
      const boom = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      boom.type = 'sine';
      boom.frequency.setValueAtTime(140, t + 0.15);
      boom.frequency.exponentialRampToValueAtTime(34, t + 0.5);
      bg.gain.setValueAtTime(0.5, t + 0.15);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      boom.connect(bg).connect(this.ctx.destination);
      boom.start(t + 0.15);
      boom.stop(t + 0.56);

      // Dust poof noise
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, t + 0.15);
      lp.frequency.exponentialRampToValueAtTime(300, t + 0.65);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.35, t + 0.15);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.68);
      noise.connect(lp).connect(ng).connect(this.ctx.destination);
      noise.start(t + 0.15);
      noise.stop(t + 0.7);

      this.vibrate([25, 110, 90]);
    }

    // 乖寶寶獎勵：閃亮聖光和弦
    playReward() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        const st = t + i * 0.065;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, st);
        g.gain.setValueAtTime(0.18, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.36);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.38);
      });
      this.vibrate([25, 40, 25]);
    }

    // 恐龍家長登場警報
    playBossAlarm() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const st = t + i * 0.32;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(420, st);
        osc.frequency.linearRampToValueAtTime(760, st + 0.16);
        osc.frequency.linearRampToValueAtTime(420, st + 0.29);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1800;
        g.gain.setValueAtTime(0.16, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.3);
        osc.connect(lp).connect(g).connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.31);
      }
      this.vibrate([100, 60, 120]);
    }

    // 嘴砲打臉爆擊！
    playRoastCrit(isCrit) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;

      // Courtroom desk slam
      const slam = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      slam.type = 'triangle';
      slam.frequency.setValueAtTime(190, t);
      slam.frequency.exponentialRampToValueAtTime(48, t + 0.18);
      sg.gain.setValueAtTime(0.46, t);
      sg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      slam.connect(sg).connect(this.ctx.destination);
      slam.start(t);
      slam.stop(t + 0.22);

      // Dramatic chord
      const chord = isCrit ? [523.25, 659.25, 783.99, 1046.5] : [440, 554.37, 659.25];
      chord.forEach((f) => {
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sawtooth';
        o.frequency.setValueAtTime(f, t + 0.04);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = isCrit ? 2600 : 1700;
        g.gain.setValueAtTime(0.09, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        o.connect(lp).connect(g).connect(this.ctx.destination);
        o.start(t + 0.04);
        o.stop(t + 0.46);
      });

      this.vibrate(isCrit ? [60, 30, 90] : 50);
    }

    // 靈魂核心：超清脆巴掌聲！！
    playSlap(combo = 1) {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const pitchBoost = Math.min(1.35, 1 + (combo - 1) * 0.025);

      // Layer 1: Razor-sharp high-mid slap crack (white noise + bandpass)
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450 * pitchBoost, t);
      bp.Q.value = 1.2;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.85, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      noise.connect(bp).connect(nGain).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.12);

      // Layer 2: High crisp skin-snap transient
      const snap = this.ctx.createBufferSource();
      snap.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(3200, t);
      const sGain = this.ctx.createGain();
      sGain.gain.setValueAtTime(0.55, t);
      sGain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      snap.connect(hp).connect(sGain).connect(this.ctx.destination);
      snap.start(t);
      snap.stop(t + 0.05);

      // Layer 3: Cheek meaty thump
      const thump = this.ctx.createOscillator();
      const tGain = this.ctx.createGain();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(220 * pitchBoost, t);
      thump.frequency.exponentialRampToValueAtTime(65, t + 0.09);
      tGain.gain.setValueAtTime(0.45, t);
      tGain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
      thump.connect(tGain).connect(this.ctx.destination);
      thump.start(t);
      thump.stop(t + 0.11);

      this.vibrate(42);
    }

    // 終極一掌把家長打飛上天！
    playBossKO() {
      if (!this._ready()) return;
      this.playSlap(12);
      const t = this.ctx.currentTime;

      // Cartoon flying whistle
      const whistle = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      whistle.type = 'sine';
      whistle.frequency.setValueAtTime(420, t + 0.12);
      whistle.frequency.exponentialRampToValueAtTime(2400, t + 0.85);
      wg.gain.setValueAtTime(0.18, t + 0.12);
      wg.gain.exponentialRampToValueAtTime(0.001, t + 0.92);
      whistle.connect(wg).connect(this.ctx.destination);
      whistle.start(t + 0.12);
      whistle.stop(t + 0.95);

      // Star twinkle DING!
      const ding = this.ctx.createOscillator();
      const dg = this.ctx.createGain();
      ding.type = 'triangle';
      ding.frequency.setValueAtTime(1760, t + 0.92);
      dg.gain.setValueAtTime(0.24, t + 0.92);
      dg.gain.exponentialRampToValueAtTime(0.001, t + 1.38);
      ding.connect(dg).connect(this.ctx.destination);
      ding.start(t + 0.92);
      ding.stop(t + 1.4);

      this.vibrate([80, 40, 140]);
    }

    // 自然課：卡通高壓電擊滋滋聲！
    playZap() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const st = t + i * 0.085;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(120 + (i % 2) * 180 + Math.random() * 90, st);
        osc.frequency.linearRampToValueAtTime(480 + Math.random() * 240, st + 0.07);
        g.gain.setValueAtTime(0.24, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.08);
        osc.connect(g).connect(this.ctx.destination);
        osc.start(st);
        osc.stop(st + 0.082);
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2600;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.28, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      noise.connect(hp).connect(ng).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.56);
      this.vibrate([50, 30, 50, 30, 70]);
    }

    // 音樂課：破音直笛「嗶——」＋塑膠敲頭「咚！」
    playRecorderBonk() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      // Squeaky off-key recorder screech
      const rec = this.ctx.createOscillator();
      const rg = this.ctx.createGain();
      rec.type = 'sine';
      rec.frequency.setValueAtTime(1380, t);
      rec.frequency.linearRampToValueAtTime(1690, t + 0.09);
      rec.frequency.linearRampToValueAtTime(1210, t + 0.16);
      rg.gain.setValueAtTime(0.22, t);
      rg.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
      rec.connect(rg).connect(this.ctx.destination);
      rec.start(t);
      rec.stop(t + 0.18);

      // Hollow plastic BONK!
      const bonk = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      bonk.type = 'triangle';
      bonk.frequency.setValueAtTime(460, t + 0.16);
      bonk.frequency.exponentialRampToValueAtTime(135, t + 0.3);
      bg.gain.setValueAtTime(0.5, t + 0.16);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      bonk.connect(bg).connect(this.ctx.destination);
      bonk.start(t + 0.16);
      bonk.stop(t + 0.35);
      this.vibrate([30, 60, 60]);
    }

    // 用腳踹：破風重踹！
    playKick() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const thud = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thud.type = 'sine';
      thud.frequency.setValueAtTime(175, t);
      thud.frequency.exponentialRampToValueAtTime(38, t + 0.24);
      tg.gain.setValueAtTime(0.6, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      thud.connect(tg).connect(this.ctx.destination);
      thud.start(t);
      thud.stop(t + 0.28);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(900, t);
      bp.frequency.exponentialRampToValueAtTime(240, t + 0.16);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.42, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      noise.connect(bp).connect(ng).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.19);
      this.vibrate([60, 30, 60]);
    }

    // 生態池：一腳踹下水＋噗通大水花！
    playSplashKick() {
      if (!this._ready()) return;
      this.playKick();
      const t = this.ctx.currentTime + 0.18;
      // Water splash rush
      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1200, t);
      bp.frequency.exponentialRampToValueAtTime(380, t + 0.52);
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.45, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      noise.connect(bp).connect(ng).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.58);

      // Comedic bubbles bloop-bloop
      [320, 440, 580].forEach((f, idx) => {
        const st = t + 0.12 + idx * 0.09;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f, st);
        o.frequency.exponentialRampToValueAtTime(f * 1.6, st + 0.07);
        g.gain.setValueAtTime(0.18, st);
        g.gain.exponentialRampToValueAtTime(0.001, st + 0.08);
        o.connect(g).connect(this.ctx.destination);
        o.start(st);
        o.stop(st + 0.085);
      });
    }

    // Angry Birds 彈弓彈射！
    playSlingshotRelease() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const twang = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      twang.type = 'triangle';
      twang.frequency.setValueAtTime(140, t);
      twang.frequency.exponentialRampToValueAtTime(520, t + 0.12);
      twang.frequency.exponentialRampToValueAtTime(220, t + 0.28);
      tg.gain.setValueAtTime(0.36, t);
      tg.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      twang.connect(tg).connect(this.ctx.destination);
      twang.start(t);
      twang.stop(t + 0.31);
      this.vibrate(50);
    }

    // 撞牆／撞障礙物重擊！
    playCrash() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const boom = this.ctx.createOscillator();
      const bg = this.ctx.createGain();
      boom.type = 'sawtooth';
      boom.frequency.setValueAtTime(150, t);
      boom.frequency.exponentialRampToValueAtTime(36, t + 0.18);
      bg.gain.setValueAtTime(0.42, t);
      bg.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
      boom.connect(bg).connect(this.ctx.destination);
      boom.start(t);
      boom.stop(t + 0.21);

      const noise = this.ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1400;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.36, t);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      noise.connect(lp).connect(ng).connect(this.ctx.destination);
      noise.start(t);
      noise.stop(t + 0.17);
      this.vibrate(45);
    }

    // 野孩子衝撞彈飛！
    playKidCollide() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const boing = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      boing.type = 'sine';
      boing.frequency.setValueAtTime(280, t);
      boing.frequency.exponentialRampToValueAtTime(740, t + 0.14);
      boing.frequency.exponentialRampToValueAtTime(360, t + 0.25);
      g.gain.setValueAtTime(0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.27);
      boing.connect(g).connect(this.ctx.destination);
      boing.start(t);
      boing.stop(t + 0.28);
      this.vibrate(35);
    }

    // 地球儀轉到頭暈目眩！
    playSpinWhirl() {
      if (!this._ready()) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, t);
      osc.frequency.linearRampToValueAtTime(780, t + 0.15);
      osc.frequency.linearRampToValueAtTime(340, t + 0.3);
      osc.frequency.linearRampToValueAtTime(860, t + 0.45);
      osc.frequency.linearRampToValueAtTime(220, t + 0.62);
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(g).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.66);
      this.vibrate([30, 30, 60]);
    }
  }

  Game.audio = new SoundFX();
})(window);
