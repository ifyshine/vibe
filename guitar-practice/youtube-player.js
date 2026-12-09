// YouTube IFrame API 기반 타브·배킹 플레이어 (속도 조절 + A-B 구간 반복)

(function attachYoutubePlayer(global) {
  let ytApiPromise = null;

  function loadYouTubeApi() {
    if (global.YT && global.YT.Player) return Promise.resolve(global.YT);
    if (ytApiPromise) return ytApiPromise;

    ytApiPromise = new Promise((resolve) => {
      const prev = global.onYouTubeIframeAPIReady;
      global.onYouTubeIframeAPIReady = () => {
        if (typeof prev === 'function') prev();
        resolve(global.YT);
      };
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      document.head.appendChild(script);
    });
    return ytApiPromise;
  }

  function extractYouTubeVideoId(raw) {
    if (!raw || typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const patterns = [
      /(?:youtube\.com\/watch\?(?:[^#\s]*&)?v=)([A-Za-z0-9_-]{11})/i,
      /(?:youtu\.be\/)([A-Za-z0-9_-]{11})/i,
      /(?:youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i,
      /(?:youtube\.com\/live\/)([A-Za-z0-9_-]{11})/i,
      /(?:youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/i
    ];
    for (const p of patterns) {
      const m = trimmed.match(p);
      if (m && m[1]) return m[1];
    }
    return '';
  }

  class YouTubeBackingController {
    constructor(mountEl, callbacks = {}) {
      this.mountEl = mountEl;
      this.player = null;
      this.ready = false;
      this.currentVideoId = '';
      this.loopA = null;
      this.loopB = null;
      this.loopEnabled = false;
      this.pollTimer = null;

      this.onTimeUpdate = callbacks.onTimeUpdate || (() => {});
      this.onLoopChange = callbacks.onLoopChange || (() => {});
      this.onReady = callbacks.onReady || (() => {});
    }

    async loadVideo(urlOrId) {
      const vid = extractYouTubeVideoId(urlOrId);
      if (!vid) return false;

      this.currentVideoId = vid;
      this.clearLoop();

      const YT = await loadYouTubeApi();

      if (this.player && this.ready) {
        this.player.cueVideoById(vid);
        return true;
      }

      this.mountEl.innerHTML = '';
      const hostDiv = document.createElement('div');
      hostDiv.id = 'ytPlayerInternal_' + Date.now();
      this.mountEl.appendChild(hostDiv);

      this.ready = false;
      this.player = new YT.Player(hostDiv.id, {
        width: '100%',
        height: '100%',
        videoId: vid,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1
        },
        events: {
          onReady: () => {
            this.ready = true;
            this.startMonitor();
            this.onReady();
          }
        }
      });

      return true;
    }

    clearPlayer() {
      this.stopMonitor();
      this.clearLoop();
      this.currentVideoId = '';
      if (this.player && typeof this.player.destroy === 'function') {
        try {
          this.player.destroy();
        } catch {}
      }
      this.player = null;
      this.ready = false;
      this.mountEl.innerHTML = `
        <div class="empty-stage">
          <div class="empty-stage-icon">▶️</div>
          <p>유튜브 링크를 입력하면 여기서 <strong>속도 조절 + A-B 구간 반복 + 구간 북마크</strong>로 연습할 수 있습니다.</p>
        </div>
      `;
      this.onTimeUpdate(0, 0);
    }

    getCurrentTime() {
      if (!this.player || !this.ready || typeof this.player.getCurrentTime !== 'function') return 0;
      return this.player.getCurrentTime() || 0;
    }

    getDuration() {
      if (!this.player || !this.ready || typeof this.player.getDuration !== 'function') return 0;
      return this.player.getDuration() || 0;
    }

    playPause() {
      if (!this.player || !this.ready) return;
      const state = this.player.getPlayerState();
      if (state === 1) this.player.pauseVideo();
      else this.player.playVideo();
    }

    seekTo(sec, autoPlay = false) {
      if (!this.player || !this.ready) return;
      const target = Math.max(0, Number(sec) || 0);
      this.player.seekTo(target, true);
      if (autoPlay) this.player.playVideo();
    }

    seekRelative(deltaSec) {
      const dur = this.getDuration();
      const next = Math.max(0, Math.min(dur || 99999, this.getCurrentTime() + deltaSec));
      this.seekTo(next, false);
    }

    setSpeed(rate) {
      if (!this.player || !this.ready) return;
      this.player.setPlaybackRate(Number(rate) || 1);
    }

    setLoopA(sec = null) {
      this.loopA = sec != null ? Number(sec) : this.getCurrentTime();
      if (this.loopB != null && this.loopB <= this.loopA) this.loopB = null;
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
    }

    setLoopB(sec = null) {
      const target = sec != null ? Number(sec) : this.getCurrentTime();
      if (this.loopA == null) this.loopA = 0;
      if (target > this.loopA + 0.3) {
        this.loopB = target;
        this.loopEnabled = true;
      }
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
    }

    toggleLoop() {
      if (this.loopA == null || this.loopB == null) return false;
      this.loopEnabled = !this.loopEnabled;
      this.onLoopChange(this.loopA, this.loopB, this.loopEnabled);
      return this.loopEnabled;
    }

    clearLoop() {
      this.loopA = null;
      this.loopB = null;
      this.loopEnabled = false;
      this.onLoopChange(null, null, false);
    }

    startMonitor() {
      this.stopMonitor();
      this.pollTimer = setInterval(() => {
        if (!this.player || !this.ready) return;
        const cur = this.getCurrentTime();
        const dur = this.getDuration();
        if (this.loopEnabled && this.loopA != null && this.loopB != null && cur >= this.loopB) {
          this.player.seekTo(this.loopA, true);
        }
        this.onTimeUpdate(cur, dur);
      }, 180);
    }

    stopMonitor() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer);
        this.pollTimer = null;
      }
    }
  }

  global.YouTubeBackingController = YouTubeBackingController;
  global.extractYouTubeVideoId = extractYouTubeVideoId;
})(window);
