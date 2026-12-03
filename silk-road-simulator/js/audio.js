/**
 * Bộ tổng hợp âm thanh Web Audio API (không cần file MP3 ngoài)
 */
class SilkRoadAudio {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    return this.enabled;
  }

  playTone(freq, duration, type = 'triangle', volume = 0.12, delay = 0, endFreq = null) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playNoise(duration, volume = 0.08, delay = 0, filterFreq = 800, filterType = 'bandpass') {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  playDepart(routeId) {
    // Khởi hành từ Tuyền Châu: âm hưởng ngũ cung phương Đông
    const notes = routeId === 'land' ? [392, 440, 523.25, 659.25] : [329.63, 392, 493.88, 659.25];
    notes.forEach((n, i) => this.playTone(n, 0.28, 'triangle', 0.11, i * 0.1));
  }

  playObstacle(obstacleType) {
    // Cảnh báo chướng ngại vật
    this.playTone(196, 0.45, 'sawtooth', 0.09, 0, 125);
    this.playTone(146.8, 0.5, 'triangle', 0.1, 0.12, 98);
    if (['sandstorm', 'waves', 'storm', 'whirlpool'].includes(obstacleType)) {
      this.playNoise(0.65, 0.09, 0, 520, 'lowpass');
    } else {
      this.playNoise(0.35, 0.07, 0.05, 1100, 'bandpass');
    }
  }

  playCorrect() {
    // Âm thanh chướng ngại tan đi — hợp âm trong trẻo
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.playTone(n, 0.32, 'sine', 0.12, i * 0.08));
  }

  playCargoDrop(isSea) {
    // Âm thanh trả lời sai + rơi đồ (rơi đất hoặc rơi tõm xuống nước)
    this.playTone(311.13, 0.22, 'sawtooth', 0.08, 0, 220);
    this.playTone(233.08, 0.34, 'triangle', 0.1, 0.16, 130);
    if (isSea) {
      // Tiếng tõm xuống nước
      this.playTone(420, 0.16, 'sine', 0.09, 0.32, 160);
      this.playNoise(0.38, 0.1, 0.34, 900, 'bandpass');
    } else {
      // Tiếng rơi bộp xuống cát/đất
      this.playTone(150, 0.18, 'triangle', 0.12, 0.32, 65);
      this.playNoise(0.22, 0.09, 0.32, 360, 'lowpass');
    }
  }

  playCheckpoint() {
    this.playTone(587.33, 0.18, 'triangle', 0.09, 0);
    this.playTone(880, 0.28, 'sine', 0.1, 0.1);
  }

  playCelebration() {
    // Nhạc ăn mừng chiến thắng rộn ràng + pháo hoa
    const melody = [
      [523.25, 0.0],
      [659.25, 0.12],
      [783.99, 0.24],
      [1046.5, 0.38],
      [783.99, 0.54],
      [1046.5, 0.68]
    ];
    melody.forEach(([freq, delay], idx) => {
      this.playTone(freq, idx === melody.length - 1 ? 0.65 : 0.22, 'triangle', 0.12, delay);
    });
    // Tiếng pháo hoa nổ lách tách nhẹ
    this.playNoise(0.18, 0.07, 0.45, 1800, 'highpass');
    this.playNoise(0.22, 0.08, 0.85, 1600, 'highpass');
  }

  playSad() {
    // Giai điệu buồn trầm lắng (< 50%)
    const notes = [
      [392.0, 0.0, 0.42],
      [349.23, 0.38, 0.42],
      [311.13, 0.76, 0.46],
      [261.63, 1.18, 0.8]
    ];
    notes.forEach(([freq, delay, dur]) => {
      this.playTone(freq, dur, 'sine', 0.11, delay);
    });
    this.playNoise(1.4, 0.03, 0.2, 700, 'lowpass');
  }
}

window.SilkRoadAudio = SilkRoadAudio;
