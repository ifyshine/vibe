// MP3 / WAV 배킹 음원 플레이어 (음정 유지 속도 조절 + 파형 시각화 + A-B 구간 반복)

(function attachAudioBacking(global) {
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  class AudioBackingPlayer {
    constructor(canvasEl, callbacks = {}) {
      this.canvas = canvasEl;
      this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
      this.audio = new Audio();
      this.audio.preload = 'auto';
      this.setPreservesPitch(true);

      this.objectUrl = null;
      this.peaks = null;
      this.loopA = null;
      this.loopB = null;
      this.loopEnabled = false;
      this.rafId = null;
      this.hasAudio = false;

      this.onTimeUpdate = callbacks.onTimeUpdate || (() => {});
      this.onStateChange = callbacks.onStateChange || (() => {});
      this.onLoopChange = callbacks.onLoopChange || (() => {});

      this.audio.addEventListener('loadedmetadata', () => {
        this.onTimeUpdate(this.audio.currentTime, this.audio.duration);
        this.drawWaveform();
      });

      this.audio.addEventListener('play', () => {
        this.onStateChange(true);
        this.startLoopTick();
      });

      this.audio.addEventListener('pause', () => {
        this.onStateChange(false);
        this.stopLoopTick();
        this.drawWaveform();
      });

      this.audio.addEventListener('ended', () => {
        if (this.loopEnabled && this.loopA != null) {
          this.audio.currentTime = this.loopA;
          this.audio.play().catch(() => {});
        } else {
          this.onStateChange(false);
          this.stopLoopTick();
          this.drawWaveform();
        }
      });

      if (this.canvas) {
        this.canvas.addEventListener('click', (e) => this.handleCanvasClick(e));
      }
    }

    setPreservesPitch(val) {
      if ('preservesPitch' in this.audio) this.audio.preservesPitch = val;
      if ('mozPreservesPitch' in this.audio) this.audio.mozPreservesPitch = val;
      if ('webkitPreservesPitch' in this.audio) this.audio.webkitPreservesPitch = val;
    }

    async loadBlob(blob) {
      this.stop();
      this.clearLoop();
      if (this.objectUrl) {
        URL.revokeObjectURL(this.objectUrl);
        this.objectUrl = null;
      }

      if (!blob) {
        this.hasAudio = false;
        this.peaks = null;
        this.audio.removeAttribute('src');
        this.audio.load();
        this.drawWaveform();
        this.onTimeUpdate(0, 0);
        return;
      }

      this.objectUrl = URL.createObjectURL(blob);
      this.audio.src = this.objectUrl;
      this.setPreservesPitch(true);
      this.hasAudio = true;

      // 비동기로 파형 추출 (실패해도 재생은 정상 작동)
      this.decodePeaks(blob).then((peaks) => {
        this.peaks = peaks;
        this.drawWaveform();
      });
    }

    async decodePeaks(blob) {
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        const tempCtx = new AudioCtx();
        const arrayBuf = await blob.arrayBuffer();
        const audioBuf = await tempCtx.decodeAudioData(arrayBuf);
        const channel = audioBuf.getChannelData(0);
        const bars = 90;
        const step = Math.max(1, Math.floor(channel.length / bars));
        const peaks = [];
        for (let i = 0; i < bars; i++) {
          let max = 0;
          const start = i * step;
          const end = Math.min(channel.length, start + step);
          for (let j = start; j < end; j += Math.max(1, Math.floor(step / 40))) {
            const v = Math.abs(channel[j]);
            if (v > max) max = v;
          }
          peaks.push(max);
        }
        tempCtx.close().catch(() => {});
        return peaks;
      } catch {
        return null;
      }
    }

    playPause() {
      if (!this.hasAudio) return;
      if (this.audio.paused) {
        if (this.loopEnabled && this.loopA != null && this.loopB != null) {
          if (this.audio.currentTime < this.loopA || this.audio.currentTime >= this.loopB) {
            this.audio.currentTime = this.loopA;
          }
        }
        this.audio.play().catch(() => {});
      } else {
        this.audio.pause();
      }
    }

    stop() {
      if (!this.audio.paused) this.audio.pause();
      if (this.hasAudio) {
        this.audio.currentTime = 0;
      }
      this.stopLoopTick();
    }

    seekRelative(deltaSec) {
      if (!this.hasAudio || !Number.isFinite(this.audio.duration)) return;
      this.audio.currentTime = Math.max(0, Math.min(this.audio.duration, this.audio.currentTime + deltaSec));
      this.onTimeUpdate(this.audio.currentTime, this.audio.duration);
      this.drawWaveform();
    }

    setSpeed(rate) {
      const clamped = Math.max(0.5, Math.min(1.5, Number(rate) || 1));
      this.audio.playbackRate = clamped;
      this.setPreservesPitch(true);
    }

    setVolume(vol01) {
      this.audio.volume = Math.max(0, Math.min(1, Number(vol01)));
    }

    setLoopA() {
      if (!this.hasAudio) return;
      this.loopA = this.audio.currentTime;
      if (this.loopB != null && this.loopB <= this.loopA) {
        this.loopB = null;
      }
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
      this.drawWaveform();
    }

    setLoopB() {
      if (!this.hasAudio) return;
      const cur = this.audio.currentTime;
      if (this.loopA == null) this.loopA = 0;
      if (cur > this.loopA + 0.3) {
        this.loopB = cur;
        this.loopEnabled = true;
      }
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
      this.drawWaveform();
    }

    toggleLoop() {
      if (this.loopA == null || this.loopB == null) return false;
      this.loopEnabled = !this.loopEnabled;
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
      this.drawWaveform();
      return this.loopEnabled;
    }

    clearLoop() {
      this.loopA = null;
      this.loopB = null;
      this.loopEnabled = false;
      this.onLoopChange(null, null, false);
      this.drawWaveform();
    }

    handleCanvasClick(e) {
      if (!this.hasAudio || !Number.isFinite(this.audio.duration) || this.audio.duration <= 0) return;
      const rect = this.canvas.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      this.audio.currentTime = ratio * this.audio.duration;
      this.onTimeUpdate(this.audio.currentTime, this.audio.duration);
      this.drawWaveform();
    }

    startLoopTick() {
      this.stopLoopTick();
      const tick = () => {
        if (this.audio.paused) return;
        const cur = this.audio.currentTime;
        const dur = this.audio.duration || 0;
        if (this.loopEnabled && this.loopA != null && this.loopB != null && cur >= this.loopB) {
          this.audio.currentTime = this.loopA;
        }
        this.onTimeUpdate(this.audio.currentTime, dur);
        this.drawWaveform();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopLoopTick() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    drawWaveform() {
      if (!this.ctx || !this.canvas) return;
      const ctx = this.ctx;
      const w = this.canvas.width;
      const h = this.canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (!this.hasAudio) return;

      const dur = this.audio.duration || 0;
      const cur = this.audio.currentTime || 0;
      const progress = dur > 0 ? cur / dur : 0;

      // A-B 루프 영역 음영
      if (dur > 0 && this.loopA != null) {
        const ax = (this.loopA / dur) * w;
        const bx = this.loopB != null ? (this.loopB / dur) * w : w;
        ctx.fillStyle = this.loopEnabled
          ? 'rgba(16, 185, 129, 0.22)'
          : 'rgba(148, 163, 184, 0.14)';
        ctx.fillRect(ax, 0, Math.max(2, bx - ax), h);
      }

      // 파형 바 렌더링
      const peaks = this.peaks || Array.from({ length: 70 }, (_, i) => 0.25 + Math.abs(Math.sin(i * 0.45)) * 0.55);
      const barW = w / peaks.length;
      for (let i = 0; i < peaks.length; i++) {
        const barH = Math.max(4, peaks[i] * (h - 14));
        const x = i * barW;
        const y = (h - barH) / 2;
        const barProgress = i / peaks.length;
        ctx.fillStyle = barProgress <= progress ? '#f59e0b' : 'rgba(148, 163, 184, 0.42)';
        ctx.fillRect(x + 1, y, Math.max(1.5, barW - 2), barH);
      }

      // 현재 재생선
      if (dur > 0) {
        const px = progress * w;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(px - 1, 0, 2, h);
      }
    }
  }

  global.AudioBackingPlayer = AudioBackingPlayer;
  global.formatAudioTime = formatTime;
})(window);
