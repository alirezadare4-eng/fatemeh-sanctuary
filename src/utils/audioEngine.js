// Procedural Web Audio API engine + synced HTML5 Audio player for real tracks and voice notes

class SanctuaryAudioEngine {
  constructor() {
    this.ctx = null;
    this.ambientNodes = {};
    this.ambientVolumes = { rain: 0, fire: 0, ocean: 0 };
    this.musicTimer = null;
    this.activeHtmlAudio = null;
    this.listeners = new Set();
    this.state = {
      isPlaying: false,
      currentUrl: '',
      currentTime: 0,
      duration: 0,
      volume: 0.9
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    fn({ ...this.state });
    return () => this.listeners.delete(fn);
  }

  emit() {
    const snap = { ...this.state };
    this.listeners.forEach((fn) => fn(snap));
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  createNoiseBuffer(seconds = 3) {
    const ctx = this.ensureContext();
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
    }
    return buffer;
  }

  setAmbient(type, level) {
    this.ambientVolumes[type] = level;
    const ctx = this.ensureContext();

    if (level <= 0.01) {
      if (this.ambientNodes[type]) {
        const { gain, source, lfo } = this.ambientNodes[type];
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        setTimeout(() => {
          try {
            source.stop();
            if (lfo) lfo.stop();
          } catch {}
        }, 400);
        delete this.ambientNodes[type];
      }
      return;
    }

    if (!this.ambientNodes[type]) {
      const source = ctx.createBufferSource();
      source.buffer = this.createNoiseBuffer(4);
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      gain.gain.value = 0.001;
      let lfo = null;

      if (type === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.7;
      } else if (type === 'fire') {
        filter.type = 'lowpass';
        filter.frequency.value = 340;
      } else if (type === 'ocean') {
        filter.type = 'lowpass';
        filter.frequency.value = 520;
        lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
      }

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.ambientNodes[type] = { source, gain, lfo };
    }

    const scale = type === 'fire' ? 0.5 : 0.35;
    this.ambientNodes[type].gain.gain.setTargetAtTime(level * scale, ctx.currentTime, 0.2);
  }

  stopTrack() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.pause();
      this.activeHtmlAudio.ontimeupdate = null;
      this.activeHtmlAudio.onloadedmetadata = null;
      this.activeHtmlAudio.onended = null;
      this.activeHtmlAudio = null;
    }
    this.state.isPlaying = false;
    this.state.currentTime = 0;
    this.emit();
  }

  pause() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.pause();
    }
    this.state.isPlaying = false;
    this.emit();
  }

  resume() {
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.play().catch(() => {});
      this.state.isPlaying = true;
      this.emit();
    }
  }

  seek(sec) {
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.currentTime = sec;
      this.state.currentTime = sec;
      this.emit();
    }
  }

  setVolume(val) {
    const v = Math.max(0, Math.min(1, val));
    this.state.volume = v;
    if (this.activeHtmlAudio) {
      this.activeHtmlAudio.volume = v;
    }
    this.emit();
  }

  playSynthTrack(mode = 'nocturne') {
    this.stopTrack();
    const ctx = this.ensureContext();
    const scales = {
      nocturne: [220, 261.63, 329.63, 392, 440, 392, 329.63, 293.66],
      rainPad: [174.61, 220, 261.63, 349.23, 329.63, 261.63, 220, 196],
      dawn: [196, 246.94, 293.66, 392, 440, 392, 293.66, 246.94]
    };
    const seq = scales[mode] || scales.nocturne;
    let step = 0;

    const trigger = () => {
      const freq = seq[step % seq.length];
      step++;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.065, now + 0.14);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.5);
    };

    trigger();
    this.musicTimer = setInterval(trigger, 950);
    this.state.isPlaying = true;
    this.state.currentUrl = 'synth:' + mode;
    this.emit();
  }

  playAudioUrl(url, onEnded) {
    if (this.activeHtmlAudio && this.state.currentUrl === url) {
      if (this.activeHtmlAudio.paused) {
        this.resume();
      } else {
        this.pause();
      }
      return this.activeHtmlAudio;
    }

    this.stopTrack();
    const audio = new Audio(url);
    audio.volume = this.state.volume;
    this.state.currentUrl = url;
    this.state.currentTime = 0;
    this.state.duration = 0;

    audio.onloadedmetadata = () => {
      this.state.duration = audio.duration || 0;
      this.emit();
    };
    audio.ontimeupdate = () => {
      this.state.currentTime = audio.currentTime || 0;
      if (audio.duration) this.state.duration = audio.duration;
      this.emit();
    };
    audio.onended = () => {
      this.state.isPlaying = false;
      this.state.currentTime = 0;
      this.emit();
      if (onEnded) onEnded();
    };

    audio.play().catch(() => {});
    this.activeHtmlAudio = audio;
    this.state.isPlaying = true;
    this.emit();
    return audio;
  }

  playWarmTone(baseFreq = 220) {
    const ctx = this.ensureContext();
    const now = ctx.currentTime;
    [baseFreq, baseFreq * 1.5].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.05 : 0.025, now + 0.4);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 3.3);
    });
  }
}

export const audioEngine = new SanctuaryAudioEngine();
