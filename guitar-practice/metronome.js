// Web Audio API Lookahead 기반 정밀 메트로놈 & 점진적 속도 트레이너 엔진

(function attachMetronome(global) {
  class MetronomeEngine {
    constructor(callbacks = {}) {
      this.audioCtx = null;
      this.isRunning = false;
      this.bpm = 100;
      this.beatsPerBar = 4;
      this.subdivision = 1; // 1=4분, 2=8분, 3=셋잇단, 4=16분
      this.soundType = 'wood'; // 'wood' | 'digital' | 'hihat'
      this.volume = 0.8;
      // 각 박자 상태: 2=강박(accent), 1=약박(normal), 0=음소거(mute)
      this.beatStates = [2, 1, 1, 1];

      // 점진적 속도 트레이너
      this.trainerEnabled = false;
      this.trainerEveryBars = 4;
      this.trainerStepBpm = 5;
      this.trainerMaxBpm = 140;
      this.completedBars = 0;

      // 스케줄러 상태
      this.currentSubStep = 0;
      this.nextNoteTime = 0;
      this.timerId = null;
      this.lookaheadMs = 25;
      this.scheduleAheadSec = 0.1;

      // 탭 템포
      this.tapTimes = [];

      this.onBeat = callbacks.onBeat || (() => {});
      this.onBpmChange = callbacks.onBpmChange || (() => {});
      this.onStateChange = callbacks.onStateChange || (() => {});
    }

    ensureContext() {
      if (!this.audioCtx) {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      return this.audioCtx;
    }

    setBpm(val) {
      const clamped = Math.max(30, Math.min(240, Math.round(Number(val) || 100)));
      this.bpm = clamped;
      this.onBpmChange(this.bpm);
    }

    setBeatsPerBar(beats) {
      const n = Math.max(2, Math.min(8, Number(beats) || 4));
      this.beatsPerBar = n;
      this.beatStates = Array.from({ length: n }, (_, i) => (i === 0 ? 2 : 1));
      this.currentSubStep = 0;
    }

    toggleBeatState(index) {
      if (index < 0 || index >= this.beatStates.length) return;
      // 2(강박) -> 1(보통) -> 0(음소거) -> 2(강박)
      const cur = this.beatStates[index];
      this.beatStates[index] = cur === 2 ? 1 : cur === 1 ? 0 : 2;
      return this.beatStates[index];
    }

    setSubdivision(sub) {
      this.subdivision = Math.max(1, Math.min(4, Number(sub) || 1));
      this.currentSubStep = 0;
    }

    setSoundType(type) {
      this.soundType = type || 'wood';
    }

    setVolume(vol01) {
      this.volume = Math.max(0, Math.min(1, Number(vol01)));
    }

    setTrainer({ enabled, everyBars, stepBpm, maxBpm }) {
      this.trainerEnabled = Boolean(enabled);
      this.trainerEveryBars = Math.max(1, Number(everyBars) || 4);
      this.trainerStepBpm = Math.max(1, Number(stepBpm) || 5);
      this.trainerMaxBpm = Math.max(40, Math.min(240, Number(maxBpm) || 140));
    }

    tapTempo() {
      const now = performance.now();
      if (this.tapTimes.length > 0 && now - this.tapTimes[this.tapTimes.length - 1] > 2200) {
        this.tapTimes = [];
      }
      this.tapTimes.push(now);
      if (this.tapTimes.length > 6) this.tapTimes.shift();

      if (this.tapTimes.length >= 2) {
        let sum = 0;
        for (let i = 1; i < this.tapTimes.length; i++) {
          sum += this.tapTimes[i] - this.tapTimes[i - 1];
        }
        const avgMs = sum / (this.tapTimes.length - 1);
        const estimated = Math.round(60000 / avgMs);
        this.setBpm(estimated);
      }
      return this.bpm;
    }

    start() {
      if (this.isRunning) return;
      const ctx = this.ensureContext();
      this.isRunning = true;
      this.currentSubStep = 0;
      this.completedBars = 0;
      this.nextNoteTime = ctx.currentTime + 0.04;
      this.timerId = setInterval(() => this.scheduler(), this.lookaheadMs);
      this.onStateChange(true);
    }

    stop() {
      if (!this.isRunning) return;
      this.isRunning = false;
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
      this.onStateChange(false);
    }

    toggle() {
      if (this.isRunning) this.stop();
      else this.start();
    }

    scheduler() {
      if (!this.audioCtx) return;
      while (this.nextNoteTime < this.audioCtx.currentTime + this.scheduleAheadSec) {
        this.scheduleStep(this.currentSubStep, this.nextNoteTime);
        this.advanceStep();
      }
    }

    advanceStep() {
      const secondsPerBeat = 60.0 / this.bpm;
      const secondsPerSub = secondsPerBeat / this.subdivision;
      this.nextNoteTime += secondsPerSub;

      const totalSubsPerBar = this.beatsPerBar * this.subdivision;
      this.currentSubStep += 1;

      if (this.currentSubStep >= totalSubsPerBar) {
        this.currentSubStep = 0;
        if (this.trainerEnabled) {
          this.completedBars += 1;
          if (this.completedBars >= this.trainerEveryBars) {
            this.completedBars = 0;
            if (this.bpm < this.trainerMaxBpm) {
              const nextBpm = Math.min(this.trainerMaxBpm, this.bpm + this.trainerStepBpm);
              this.setBpm(nextBpm);
            }
          }
        }
      }
    }

    scheduleStep(subStep, time) {
      const isMainBeat = subStep % this.subdivision === 0;
      const beatIndex = Math.floor(subStep / this.subdivision);
      const state = this.beatStates[beatIndex] ?? 1;

      if (isMainBeat) {
        const delayMs = Math.max(0, (time - this.audioCtx.currentTime) * 1000);
        setTimeout(() => {
          if (this.isRunning) this.onBeat(beatIndex, state);
        }, delayMs);
      }

      if (state === 0) return; // 음소거 박자
      const level = isMainBeat ? (state === 2 ? 1.0 : 0.65) : 0.28;
      this.playClick(time, isMainBeat && state === 2, !isMainBeat, level * this.volume);
    }

    playClick(time, isAccent, isSub, gainValue) {
      if (gainValue <= 0.001) return;
      const ctx = this.audioCtx;

      if (this.soundType === 'hihat') {
        const bufferSize = Math.floor(ctx.sampleRate * 0.035);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(isAccent ? 7500 : isSub ? 10500 : 8800, time);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(gainValue * 0.65, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.035);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start(time);
        noise.stop(time + 0.04);
        return;
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (this.soundType === 'digital') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isAccent ? 1480 : isSub ? 760 : 1040, time);
        gain.gain.setValueAtTime(gainValue * 0.55, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      } else {
        // 우드블록 스타일
        osc.type = 'sine';
        const baseFreq = isAccent ? 1120 : isSub ? 640 : 820;
        osc.frequency.setValueAtTime(baseFreq, time);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.52, time + 0.03);
        gain.gain.setValueAtTime(gainValue * 0.75, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.038);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(time);
      osc.stop(time + 0.05);
    }
  }

  global.MetronomeEngine = MetronomeEngine;
})(window);
