// Hybrid Voice Pack (bundled MP3 talking-cat clips) + Web Audio Synth engine
// Zero-latency Web Audio AudioBuffer playback — works reliably on iOS Safari, Android Chrome & WeChat browser!
class WuAudioEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.voiceMode = 'pack'; // 'pack' (原版语音包) | 'synth' (魔性合成音)
    this.buffers = {};
    this.loadingPromise = null;
    this.packFiles = {
      laowu: ['sfx/laowu.mp3', 'sfx/laowu2.mp3'],
      laowu_alt: ['sfx/laowu_alt.mp3'],
      neige: ['sfx/neige.mp3', 'sfx/neige2.mp3'],
      ha: ['sfx/ha.mp3', 'sfx/ha2.mp3']
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.preloadPack();
  }

  preloadPack() {
    if (!this.ctx || this.loadingPromise) return this.loadingPromise;
    const allUrls = Object.values(this.packFiles).flat();
    this.loadingPromise = Promise.all(
      allUrls.map(async (url) => {
        try {
          const res = await fetch(url);
          if (!res.ok) return;
          const arr = await res.arrayBuffer();
          const decoded = await this.ctx.decodeAudioData(arr);
          this.buffers[url] = decoded;
        } catch (_) {
          // Graceful fallback to synth if offline/blocked
        }
      })
    );
    return this.loadingPromise;
  }

  toggleEnabled() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  toggleVoiceMode() {
    this.voiceMode = this.voiceMode === 'pack' ? 'synth' : 'pack';
    return this.voiceMode;
  }

  _playPackClip(key, pitchMod = 1.0, isEnemy = false) {
    if (!this.ctx || this.voiceMode !== 'pack') return false;
    const urls = this.packFiles[key] || [];
    const available = urls.filter(u => Boolean(this.buffers[u]));
    if (available.length === 0) return false;

    const url = available[Math.floor(Math.random() * available.length)];
    const buf = this.buffers[url];
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    // Slight natural pitch variation per cat breed & left/right side
    const jitter = 0.96 + Math.random() * 0.08;
    const sideShift = isEnemy ? 0.93 : 1.03;
    const rate = Math.max(0.72, Math.min(1.38, pitchMod * sideShift * jitter));
    src.playbackRate.setValueAtTime(rate, this.ctx.currentTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isEnemy ? 0.82 : 1.0, this.ctx.currentTime);

    // Subtle stereo panning so player sounds slightly left, opponent slightly right
    if (typeof this.ctx.createStereoPanner === 'function') {
      const panner = this.ctx.createStereoPanner();
      panner.pan.setValueAtTime(isEnemy ? 0.35 : -0.35, this.ctx.currentTime);
      src.connect(gain);
      gain.connect(panner);
      panner.connect(this.ctx.destination);
    } else {
      src.connect(gain);
      gain.connect(this.ctx.destination);
    }

    src.start(this.ctx.currentTime);
    return true;
  }

  playLaoWu(pitchMod = 1.0, isEnemy = false, useAlt = false) {
    if (!this.enabled) return;
    this.unlock();
    if (useAlt && this._playPackClip('laowu_alt', pitchMod, isEnemy)) return;
    if (this._playPackClip('laowu', pitchMod, isEnemy)) return;
    this._synthLaoWu(pitchMod, isEnemy);
  }

  playNeige(pitchMod = 1.0, isEnemy = false) {
    if (!this.enabled) return;
    this.unlock();
    if (this._playPackClip('neige', pitchMod, isEnemy)) return;
    this._synthNeige(pitchMod, isEnemy);
  }

  playHiss(pitchMod = 1.0, isEnemy = false) {
    if (!this.enabled) return;
    this.unlock();
    if (this._playPackClip('ha', pitchMod, isEnemy)) return;
    this._synthHiss(pitchMod, isEnemy);
  }

  // ---- Fallback / Synth mode cat voices ----
  _synthLaoWu(pitchMod = 1.0, isEnemy = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const base = (isEnemy ? 290 : 335) * pitchMod;
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const formant = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(base * 0.78, now);
    osc1.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.08);
    osc1.frequency.exponentialRampToValueAtTime(base * 1.48, now + 0.16);
    osc1.frequency.exponentialRampToValueAtTime(base * 0.88, now + 0.36);

    osc2.frequency.setValueAtTime(base * 1.56, now);
    osc2.frequency.exponentialRampToValueAtTime(base * 2.2, now + 0.16);
    osc2.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.36);

    formant.type = 'bandpass';
    formant.Q.setValueAtTime(3.6, now);
    formant.frequency.setValueAtTime(980 * pitchMod, now);
    formant.frequency.exponentialRampToValueAtTime(1250 * pitchMod, now + 0.12);
    formant.frequency.exponentialRampToValueAtTime(480 * pitchMod, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isEnemy ? 0.19 : 0.25, now + 0.03);
    gain.gain.setValueAtTime(isEnemy ? 0.18 : 0.24, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc1.connect(formant);
    osc2.connect(formant);
    formant.connect(gain);
    gain.connect(this.ctx.destination);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
  }

  _synthNeige(pitchMod = 1.0, isEnemy = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const base = (isEnemy ? 370 : 415) * pitchMod;
    const notes = [0, 0.085, 0.175, 0.255];
    const mults = [1.05, 0.88, 1.18, 0.92];

    notes.forEach((offset, idx) => {
      const t = now + offset;
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(base * mults[idx], t);
      osc.frequency.exponentialRampToValueAtTime(base * mults[idx] * 1.22, t + 0.04);
      osc.frequency.exponentialRampToValueAtTime(base * mults[idx] * 0.85, t + 0.075);

      filter.type = 'bandpass';
      filter.Q.setValueAtTime(4.2, t);
      filter.frequency.setValueAtTime(1400 * pitchMod, t);
      filter.frequency.exponentialRampToValueAtTime(860 * pitchMod, t + 0.075);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isEnemy ? 0.14 : 0.19, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.078);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.082);
    });
  }

  _synthHiss(pitchMod = 1.0, isEnemy = false) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const dur = 0.34;
    const sr = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, Math.floor(sr * dur), sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.setValueAtTime(1.8, now);
    hp.frequency.setValueAtTime(3600 * pitchMod, now);
    hp.frequency.exponentialRampToValueAtTime(2100 * pitchMod, now + dur);

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(isEnemy ? 0.28 : 0.36, now + 0.02);
    nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.16);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.ctx.destination);
    noise.start(now);
  }

  // ---- Action & Knockback Impact Stingers ----
  playImpact(type = 'heavy') {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (type === 'heavy') {
      // Punchy bass knockback thump for 老吴！
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(165, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    } else if (type === 'fast') {
      // Crisp double-pop percussion for 内个内个 rapid knockback
      [0, 0.07].forEach((offset, idx) => {
        const t = now + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(idx === 0 ? 290 : 350, t);
        osc.frequency.exponentialRampToValueAtTime(110, t + 0.06);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(t);
        osc.stop(t + 0.07);
      });
    } else if (type === 'whiff') {
      // Awkward downward slide when hissing into thin air!
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.18);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.21);
    }
  }

  playInterrupt() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(940, now + 0.09);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playStartle() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(760, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.22);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.3);
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.35);
  }

  playPofang() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    [660, 880, 1180].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  playGumPop() {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.14);
    osc.frequency.setValueAtTime(980, now + 0.15);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.21);
    gain.gain.setValueAtTime(0.16, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);
  }

  playResult(win) {
    if (!this.enabled) return;
    this.unlock();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const seq = win ? [523, 659, 784, 1046] : [392, 349, 311, 247];
    seq.forEach((freq, i) => {
      const t = now + i * 0.1;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = win ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.25);
    });
  }
}

window.wuAudio = new WuAudioEngine();
