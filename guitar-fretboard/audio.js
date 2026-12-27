// Web Audio API 기반 기타 사운드 엔진
// - 기본 음색: 팬더 스트랫 프론트(넥) 픽업 클린 + 12" 캐비닛 + 은은한 스프링 리버브
// - 선택 음색: 🎸 팬더 프론트 (fenderNeck) / 🎷 재즈 웜 (jazzWarm) / 🪵 부드러운 어쿠스틱 (acoustic)

const GUITAR_TONE_PRESETS = {
  fenderNeck: {
    name: '🎸 팬더 프론트',
    pickupPos: 0.24,        // 넥 픽업 위치 (~24프렛 노드 근처: 둥글고 유리알 같은 우디한 배음)
    pluckSmoothPasses: 4,   // 부드러운 피킹/핑거 어택
    fundamentalBlend: 0.24, // 따뜻한 기음 블렌드
    attackSec: 0.005,       // 디지털 클릭 없는 5ms 소프트 어택
    decayBase: 0.9945,
    decaySlope: 0.011,
    noteLpStart: 3200,      // 어택 시 맑은 벨 톤
    noteLpEnd: 1350,        // 서스테인 시 따뜻하게 감쇠
    bodyFreq: 280,
    bodyGain: 3.2,
    midScoopFreq: 680,
    midScoopGain: -2.2,     // 팬더 블랙페이스 특유의 투명한 미드 스쿱
    bellFreq: 2150,
    bellGain: 1.6,          // 넥 픽업 특유의 은은한 글래시 벨 톤
    cabCutoff: 3500,        // 12" 스피커 캐비닛 고역 롤오프
    reverbWet: 0.18,        // 은은한 팬더 스프링 리버브
    driveAmount: 1.15,      // 미세한 진공관 클린 온기
    duration: 2.6
  },
  jazzWarm: {
    name: '🎷 재즈 웜',
    pickupPos: 0.27,
    pluckSmoothPasses: 7,   // 톤 노브를 줄인 몽글몽글하고 포근한 어택
    fundamentalBlend: 0.36,
    attackSec: 0.009,
    decayBase: 0.9935,
    decaySlope: 0.014,
    noteLpStart: 1900,
    noteLpEnd: 820,
    bodyFreq: 240,
    bodyGain: 4.0,
    midScoopFreq: 750,
    midScoopGain: -1.0,
    bellFreq: 1400,
    bellGain: 0.2,
    cabCutoff: 2200,
    reverbWet: 0.21,
    driveAmount: 1.05,
    duration: 2.5
  },
  acoustic: {
    name: '🪵 어쿠스틱',
    pickupPos: 0.16,
    pluckSmoothPasses: 2,
    fundamentalBlend: 0.14,
    attackSec: 0.003,
    decayBase: 0.993,
    decaySlope: 0.013,
    noteLpStart: 4400,
    noteLpEnd: 1850,
    bodyFreq: 210,
    bodyGain: 2.6,
    midScoopFreq: 520,
    midScoopGain: -1.2,
    bellFreq: 3000,
    bellGain: 1.2,
    cabCutoff: 4800,
    reverbWet: 0.14,
    driveAmount: 1.0,
    duration: 2.4
  }
};

class GuitarAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isMuted = false;
    this.volume = this.loadSavedVolume();
    this.strumIntervalMs = this.loadSavedStrumMs();
    this.toneKey = this.loadSavedToneKey();
    this.audioBufferCache = new Map();
    this.reverbBuffer = null;
  }

  loadSavedVolume() {
    try {
      const saved = parseFloat(localStorage.getItem('guitar_fretboard_volume_v1'));
      if (Number.isFinite(saved) && saved >= 0.05 && saved <= 1) return saved;
    } catch {}
    return 0.78;
  }

  loadSavedStrumMs() {
    try {
      const saved = parseInt(localStorage.getItem('guitar_fretboard_strum_ms_v1'), 10);
      if (Number.isFinite(saved) && saved >= 10 && saved <= 150) return saved;
    } catch {}
    return 44;
  }

  setStrumIntervalMs(ms) {
    const clamped = Math.max(10, Math.min(150, Math.round(Number(ms) || 44)));
    this.strumIntervalMs = clamped;
    try {
      localStorage.setItem('guitar_fretboard_strum_ms_v1', String(clamped));
    } catch {}
    return this.strumIntervalMs;
  }

  loadSavedToneKey() {
    try {
      const saved = localStorage.getItem('guitar_fretboard_tone_v1');
      if (saved && GUITAR_TONE_PRESETS[saved]) return saved;
    } catch {}
    return 'fenderNeck';
  }

  getTonePreset() {
    return GUITAR_TONE_PRESETS[this.toneKey] || GUITAR_TONE_PRESETS.fenderNeck;
  }

  setTone(toneKey) {
    if (!GUITAR_TONE_PRESETS[toneKey]) return this.toneKey;
    this.toneKey = toneKey;
    try {
      localStorage.setItem('guitar_fretboard_tone_v1', toneKey);
    } catch {}
    if (this.ctx) {
      this.applyToneStack();
    }
    return this.toneKey;
  }

  createTubeCurve(amount = 1.15) {
    const samples = 1024;
    const curve = new Float32Array(samples);
    const k = Math.max(0.01, (amount - 1) * 4.5);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // 극도로 투명한 소프트 튜브 새추레이션 (낮은 볼륨에서는 완전 클린, 6줄 스트럼 시 부드럽게 둥글림)
      curve[i] = k <= 0.02 ? x : ((1 + k) * x) / (1 + k * Math.abs(x));
    }
    return curve;
  }

  // 은은하고 따뜻한 팬더 앰프 스프링/룸 리버브 임펄스 생성
  createWarmReverbImpulse(durationSec = 1.35) {
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * durationSec);
    const impulse = this.ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, 2.8);
        const white = Math.random() * 2 - 1;
        // 부드러운 고역 감쇠로 치찰음 없는 따뜻한 리버브
        lp = lp * 0.72 + white * 0.28;
        data[i] = lp * env * 0.55;
      }
    }
    return impulse;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();

      // 기타 입력 버스 -> 톤 스택 -> 소프트 튜브 -> 12" 캐비닛 로우패스 -> 드라이/리버브 -> 컴프레서 -> 마스터
      this.guitarInput = this.ctx.createGain();
      this.guitarInput.gain.setValueAtTime(1.0, this.ctx.currentTime);

      // 1) 저중역 따뜻한 바디 공명 (넥 픽업 볼륨감)
      this.bodyFilter = this.ctx.createBiquadFilter();
      this.bodyFilter.type = 'peaking';
      this.bodyFilter.Q.setValueAtTime(0.95, this.ctx.currentTime);

      // 2) 팬더 특유의 투명한 미드 스쿱
      this.midScoopFilter = this.ctx.createBiquadFilter();
      this.midScoopFilter.type = 'peaking';
      this.midScoopFilter.Q.setValueAtTime(1.1, this.ctx.currentTime);

      // 3) 넥 픽업 글래시 벨 톤
      this.bellFilter = this.ctx.createBiquadFilter();
      this.bellFilter.type = 'peaking';
      this.bellFilter.Q.setValueAtTime(1.15, this.ctx.currentTime);

      // 4) 미세한 진공관 클린 온기
      this.tubeShaper = this.ctx.createWaveShaper();
      this.tubeShaper.oversample = '2x';

      // 5) 12" 기타 앰프 스피커 캐비닛 로우패스 (날카로운 초고역 컷)
      this.cabinetFilter = this.ctx.createBiquadFilter();
      this.cabinetFilter.type = 'lowpass';
      this.cabinetFilter.Q.setValueAtTime(0.65, this.ctx.currentTime);

      // 6) 드라이 + 은은한 스프링 리버브 믹스
      this.dryGain = this.ctx.createGain();
      this.wetGain = this.ctx.createGain();
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createWarmReverbImpulse(1.35);

      // 7) 스트럼 시 6줄 합산 클리핑을 막아주는 부드러운 컴프레서
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.setValueAtTime(-14, this.ctx.currentTime);
      this.compressor.knee.setValueAtTime(18, this.ctx.currentTime);
      this.compressor.ratio.setValueAtTime(3.2, this.ctx.currentTime);
      this.compressor.attack.setValueAtTime(0.008, this.ctx.currentTime);
      this.compressor.release.setValueAtTime(0.18, this.ctx.currentTime);

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);

      // 체인 연결
      this.guitarInput.connect(this.bodyFilter);
      this.bodyFilter.connect(this.midScoopFilter);
      this.midScoopFilter.connect(this.bellFilter);
      this.bellFilter.connect(this.tubeShaper);
      this.tubeShaper.connect(this.cabinetFilter);

      this.cabinetFilter.connect(this.dryGain);
      this.cabinetFilter.connect(this.reverbNode);
      this.reverbNode.connect(this.wetGain);

      this.dryGain.connect(this.compressor);
      this.wetGain.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyToneStack();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  applyToneStack() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const p = this.getTonePreset();

    this.bodyFilter.frequency.setValueAtTime(p.bodyFreq, t);
    this.bodyFilter.gain.setValueAtTime(p.bodyGain, t);

    this.midScoopFilter.frequency.setValueAtTime(p.midScoopFreq, t);
    this.midScoopFilter.gain.setValueAtTime(p.midScoopGain, t);

    this.bellFilter.frequency.setValueAtTime(p.bellFreq, t);
    this.bellFilter.gain.setValueAtTime(p.bellGain, t);

    this.tubeShaper.curve = this.createTubeCurve(p.driveAmount);
    this.cabinetFilter.frequency.setValueAtTime(p.cabCutoff, t);

    this.dryGain.gain.setValueAtTime(1.0 - p.reverbWet * 0.35, t);
    this.wetGain.gain.setValueAtTime(p.reverbWet, t);
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val)));
    try {
      localStorage.setItem('guitar_fretboard_volume_v1', String(this.volume));
    } catch {}
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime, 0.015);
    }
    return this.volume;
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.isMuted ? 0 : this.volume, this.ctx.currentTime);
    }
    return this.isMuted;
  }

  // 물리 기반 넥 픽업 모델링 Karplus-Strong 기타 현 버퍼 생성
  createPluckBuffer(freq) {
    const preset = this.getTonePreset();
    const duration = preset.duration || 2.5;
    const cacheKey = `${this.toneKey}_${Math.round(freq * 10) / 10}`;
    if (this.audioBufferCache.has(cacheKey)) {
      return this.audioBufferCache.get(cacheKey);
    }

    const sampleRate = this.ctx.sampleRate;
    const totalSamples = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, totalSamples, sampleRate);
    const channelData = buffer.getChannelData(0);

    const period = Math.round(sampleRate / freq);
    if (period <= 2) return buffer;

    // 1) 부드러운 초기 현 여기 파형 (원시 화이트노이즈 대신 다중 스무딩 + 기음 블렌드)
    let exc = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      exc[i] = Math.random() * 2 - 1;
    }

    // 다중 이동평균 스무딩으로 금속성 치찰음 제거 (부드러운 피크/손가락 터치)
    for (let pass = 0; pass < preset.pluckSmoothPasses; pass++) {
      const next = new Float32Array(period);
      for (let i = 0; i < period; i++) {
        const prev = exc[(i - 1 + period) % period];
        const curr = exc[i];
        const nxt = exc[(i + 1) % period];
        next[i] = prev * 0.25 + curr * 0.5 + nxt * 0.25;
      }
      exc = next;
    }

    // DC 오프셋 제거 및 정규화
    let mean = 0;
    for (let i = 0; i < period; i++) mean += exc[i];
    mean /= period;
    let peak = 0.001;
    for (let i = 0; i < period; i++) {
      exc[i] -= mean;
      if (Math.abs(exc[i]) > peak) peak = Math.abs(exc[i]);
    }
    for (let i = 0; i < period; i++) {
      const sineBody = Math.sin((2 * Math.PI * i) / period);
      exc[i] = (exc[i] / peak) * (1 - preset.fundamentalBlend) + sineBody * preset.fundamentalBlend;
    }

    // 2) 넥 픽업 물리 위치 콤 필터 (현의 ~24% 지점 진동 수음: 둥글고 우디한 팬더 프론트 음색)
    const pickupOffset = Math.max(1, Math.round(period * preset.pickupPos));
    const shaped = new Float32Array(period);
    for (let i = 0; i < period; i++) {
      const delayed = exc[(i - pickupOffset + period) % period];
      // 콤 필터로 4배음 근처의 날카로운 성분을 자연스럽게 깎고 1·2배음을 풍성하게 유지
      shaped[i] = exc[i] - delayed * 0.62;
    }

    // 최종 피크 정규화
    let maxAmp = 0.001;
    for (let i = 0; i < period; i++) {
      if (Math.abs(shaped[i]) > maxAmp) maxAmp = Math.abs(shaped[i]);
    }
    for (let i = 0; i < period; i++) {
      channelData[i] = (shaped[i] / maxAmp) * 0.88;
    }

    // 3) 피드백 딜레이 라인 (낮은 현은 길고 묵직하게, 높은 현은 깔끔하게 감쇠)
    const decay = preset.decayBase - (freq / 1200) * preset.decaySlope;
    const clampedDecay = Math.max(0.976, Math.min(0.9965, decay));

    for (let i = period; i < totalSamples; i++) {
      const s0 = channelData[i - period];
      const s1 = channelData[i - period - 1 >= 0 ? i - period - 1 : 0];
      const s2 = channelData[i - period - 2 >= 0 ? i - period - 2 : 0];
      // 3탭 부드러운 로우패스 피드백으로 날카로움 없이 둥글게 서스테인
      channelData[i] = (0.28 * s0 + 0.44 * s1 + 0.28 * s2) * clampedDecay;
    }

    // 캐시 크기 제한
    if (this.audioBufferCache.size > 160) {
      this.audioBufferCache.clear();
    }
    this.audioBufferCache.set(cacheKey, buffer);
    return buffer;
  }

  // 단음 재생 (부드러운 어택 + 음높이 연동 동적 로우패스 엔벨로프)
  playNote(freq, velocity = 0.72, delaySec = 0) {
    if (this.isMuted || !freq || freq < 20) return;
    this.init();

    try {
      const preset = this.getTonePreset();
      const buffer = this.createPluckBuffer(freq);
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;

      const startTime = this.ctx.currentTime + delaySec;
      const duration = preset.duration || 2.5;

      // 개별 음마다 어택 직후 부드럽게 따뜻해지는 동적 톤 필터
      const noteFilter = this.ctx.createBiquadFilter();
      noteFilter.type = 'lowpass';
      const highFreqScale = freq > 350 ? 0.84 : 1.0; // 고음현(1~2번줄)의 쏘는 느낌 완화
      const lpStart = Math.max(freq * 3.2, preset.noteLpStart * highFreqScale);
      const lpEnd = Math.max(freq * 1.6, preset.noteLpEnd * highFreqScale);
      noteFilter.frequency.setValueAtTime(lpStart, startTime);
      noteFilter.frequency.exponentialRampToValueAtTime(lpEnd, startTime + duration * 0.75);
      noteFilter.Q.setValueAtTime(0.6, startTime);

      const noteGain = this.ctx.createGain();
      // 높은 음일수록 살짝 볼륨을 다듬어 코드 밸런스 안정화
      const balance = freq > 330 ? 0.82 : (freq < 120 ? 0.96 : 0.9);
      const peakGain = Math.max(0.05, velocity * balance * 0.68);

      // 클릭음 없는 부드러운 어택 램프 -> 자연스러운 감쇠
      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(peakGain, startTime + preset.attackSec);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

      source.connect(noteFilter);
      noteFilter.connect(noteGain);
      noteGain.connect(this.guitarInput);

      source.start(startTime);
      source.stop(startTime + duration + 0.05);
    } catch (err) {
      console.warn('Audio playback error:', err);
    }
  }

  // 부드러운 피아노 건반 사운드 합성 (배음 + 로우패스 감쇠)
  playPianoNote(freq, velocity = 0.72, delaySec = 0, duration = 1.35) {
    if (this.isMuted || !freq || freq < 20) return;
    this.init();

    try {
      const startTime = this.ctx.currentTime + delaySec;
      const noteGain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(Math.min(5500, freq * 7), startTime);
      filter.frequency.exponentialRampToValueAtTime(Math.max(400, freq * 2), startTime + duration);

      const osc1 = this.ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, startTime);

      const osc2 = this.ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(freq * 2, startTime);
      const g2 = this.ctx.createGain();
      g2.gain.setValueAtTime(0.28, startTime);

      const osc3 = this.ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(freq * 3, startTime);
      const g3 = this.ctx.createGain();
      g3.gain.setValueAtTime(0.09, startTime);

      noteGain.gain.setValueAtTime(0.0001, startTime);
      noteGain.gain.linearRampToValueAtTime(velocity * 0.42, startTime + 0.012);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

      osc1.connect(filter);
      osc2.connect(g2);
      g2.connect(filter);
      osc3.connect(g3);
      g3.connect(filter);

      filter.connect(noteGain);
      noteGain.connect(this.masterGain);

      osc1.start(startTime);
      osc2.start(startTime);
      osc3.start(startTime);

      const stopTime = startTime + duration + 0.04;
      osc1.stop(stopTime);
      osc2.stop(stopTime);
      osc3.stop(stopTime);
    } catch (err) {
      console.warn('Piano playback error:', err);
    }
  }

  // 코드 스트럼 재생 (6번줄 저음 → 1번줄 고음 자연스러운 다운 스트럼)
  strumNotes(noteList, direction = 'down') {
    if (!noteList || noteList.length === 0) return;
    this.init();

    // stringIndex: 5 = 6번줄(저음 E), 0 = 1번줄(고음 E)
    const sorted = [...noteList].sort((a, b) => {
      return direction === 'down' ? b.stringIndex - a.stringIndex : a.stringIndex - b.stringIndex;
    });

    const count = sorted.length;
    const baseVelocity = Math.min(0.74, 1.45 / Math.sqrt(count + 1));
    const strumInterval = (this.strumIntervalMs || 44) / 1000;
    const maxJitter = Math.min(0.006, strumInterval * 0.14);

    sorted.forEach((item, index) => {
      const jitter = (Math.random() - 0.5) * maxJitter;
      const delay = Math.max(0, index * strumInterval + jitter);
      // 스트럼 뒤쪽 고음현을 살짝 더 부드럽게 터치
      const taper = 1 - (index / Math.max(count, 1)) * 0.14;
      const velocity = baseVelocity * taper * (0.94 + Math.random() * 0.12);
      this.playNote(item.freq, velocity, delay);
    });
  }
}

window.GUITAR_TONE_PRESETS = GUITAR_TONE_PRESETS;
window.guitarAudio = new GuitarAudioEngine();
