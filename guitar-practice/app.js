// 기타 연습 스튜디오 메인 컨트롤러
// - Guitar Pro (alphaTab ESM) + PDF/이미지 (PDF.js) + 텍스트 타브 + 유튜브 플레이어 + MP3 배킹 + 정밀 메트로놈 + Firebase 동기화

const ALPHATAB_CDN = 'https://cdn.jsdelivr.net/npm/@coderline/alphatab@1.6.3/dist';
const PDFJS_CDN = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build';

const DEMO_ALPHATEX = `
\\title "A Minor Blues Rock Riff (Demo)"
\\artist "Guitar Practice Studio"
\\tempo 105
.
\\track "Lead Guitar"
\\staff {score tabs}
\\instrument distortionguitar
:8 5.6 8.6 5.5 7.5 5.4 7.4 5.3 7.3 | 8.2 5.1 8.1 5.1 8.2 7.3 5.3 7.4 |
:4 5.3{v} 7.4 5.4{v} 7.5 | 5.5 7.5 5.6{v} r |
\\track "Bass Backing"
\\staff {tabs}
\\instrument electricbassfinger
\\tuning E2 A2 D3 G3
:4 5.4 5.4 3.4 3.4 | 5.4 5.4 0.3 3.3 | 5.4 5.4 3.4 3.4 | 0.4 3.4 5.4 r |
`.trim();

const DEMO_TEXT_TAB = `
[A Minor Blues Rock Riff — 105 BPM]

e|-------------------------5-8-5-----------|
B|-----------------------8-------8---------|
G|-------------5-7-----------------7-5~----|
D|---------5-7-------------------------7---|
A|-----5-7---------------------------------|
E|-5-8-------------------------------------|

💡 위 '편집 / 보기 전환' 버튼으로 나만의 타브나 코드 진행을 붙여넣고 자동 스크롤로 연습해 보세요!
`.trim();

document.addEventListener('DOMContentLoaded', () => {
  const Storage = window.PracticeStorage;
  const formatTime = window.formatAudioTime;

  // ==================== DOM 참조 ====================
  const syncStatusDot = document.getElementById('syncStatusDot');
  const syncStatusText = document.getElementById('syncStatusText');
  const btnCloudAuth = document.getElementById('btnCloudAuth');
  const btnCloudAuthLabel = document.getElementById('btnCloudAuthLabel');
  const btnDriveSync = document.getElementById('btnDriveSync');
  const btnDriveSyncLabel = document.getElementById('btnDriveSyncLabel');
  const btnNewSong = document.getElementById('btnNewSong');

  const songCountBadge = document.getElementById('songCountBadge');
  const inputSongSearch = document.getElementById('inputSongSearch');
  const songListEl = document.getElementById('songList');

  const inputSongTitle = document.getElementById('inputSongTitle');
  const inputSongArtist = document.getElementById('inputSongArtist');
  const inputSongBpm = document.getElementById('inputSongBpm');
  const btnDeleteSong = document.getElementById('btnDeleteSong');

  // 뷰어 탭
  const viewerTabs = [
    { id: 'gp', tab: document.getElementById('tabGp'), panel: document.getElementById('panelGp') },
    { id: 'youtube', tab: document.getElementById('tabYoutube'), panel: document.getElementById('panelYoutube') },
    { id: 'sheet', tab: document.getElementById('tabSheet'), panel: document.getElementById('panelSheet') },
    { id: 'text', tab: document.getElementById('tabText'), panel: document.getElementById('panelText') }
  ];

  // Guitar Pro (alphaTab) DOM
  const inputGpFile = document.getElementById('inputGpFile');
  const btnLoadGpDemo = document.getElementById('btnLoadGpDemo');
  const gpFileName = document.getElementById('gpFileName');
  const btnGpPlayPause = document.getElementById('btnGpPlayPause');
  const btnGpStop = document.getElementById('btnGpStop');
  const btnGpLoop = document.getElementById('btnGpLoop');
  const btnGpCountIn = document.getElementById('btnGpCountIn');
  const btnGpMetro = document.getElementById('btnGpMetro');
  const rangeGpSpeed = document.getElementById('rangeGpSpeed');
  const gpSpeedLabel = document.getElementById('gpSpeedLabel');
  const gpTrackMixer = document.getElementById('gpTrackMixer');
  const gpTrackList = document.getElementById('gpTrackList');
  const gpStatusBanner = document.getElementById('gpStatusBanner');
  const gpDropZone = document.getElementById('gpDropZone');
  const alphaTabContainer = document.getElementById('alphaTabContainer');

  // YouTube DOM
  const ytUrlForm = document.getElementById('ytUrlForm');
  const inputYoutubeUrl = document.getElementById('inputYoutubeUrl');
  const btnSearchYtBacking = document.getElementById('btnSearchYtBacking');
  const btnSearchYtTab = document.getElementById('btnSearchYtTab');
  const localBridgePill = document.getElementById('localBridgePill');
  const localBridgeHint = document.getElementById('localBridgeHint');
  const btnCheckLocalBridge = document.getElementById('btnCheckLocalBridge');
  const selectExtractTuning = document.getElementById('selectExtractTuning');
  const chkExtractNoVocals = document.getElementById('chkExtractNoVocals');
  const btnRunLocalExtract = document.getElementById('btnRunLocalExtract');
  const localExtractProgressWrap = document.getElementById('localExtractProgressWrap');
  const localExtractStage = document.getElementById('localExtractStage');
  const localExtractPct = document.getElementById('localExtractPct');
  const localExtractBar = document.getElementById('localExtractBar');
  const localExtractDoneRow = document.getElementById('localExtractDoneRow');
  const btnLoadExtractedBacking = document.getElementById('btnLoadExtractedBacking');
  const btnLoadExtractedGuitar = document.getElementById('btnLoadExtractedGuitar');
  const btnViewExtractedTab = document.getElementById('btnViewExtractedTab');
  const btnOpenExtractedFolder = document.getElementById('btnOpenExtractedFolder');
  const ytPlayerMount = document.getElementById('ytPlayerMount');
  const btnYtPlayPause = document.getElementById('btnYtPlayPause');
  const btnYtBack5 = document.getElementById('btnYtBack5');
  const btnYtFwd5 = document.getElementById('btnYtFwd5');
  const ytTimeDisplay = document.getElementById('ytTimeDisplay');
  const ytSpeedPresets = document.getElementById('ytSpeedPresets');
  const btnYtSetA = document.getElementById('btnYtSetA');
  const btnYtSetB = document.getElementById('btnYtSetB');
  const btnYtLoopToggle = document.getElementById('btnYtLoopToggle');
  const btnYtLoopClear = document.getElementById('btnYtLoopClear');
  const ytLoopRangeText = document.getElementById('ytLoopRangeText');
  const ytBookmarkForm = document.getElementById('ytBookmarkForm');
  const inputBookmarkLabel = document.getElementById('inputBookmarkLabel');
  const ytBookmarkList = document.getElementById('ytBookmarkList');

  // PDF / 이미지 DOM
  const inputSheetFile = document.getElementById('inputSheetFile');
  const sheetFileName = document.getElementById('sheetFileName');
  const btnSheetAutoScroll = document.getElementById('btnSheetAutoScroll');
  const rangeSheetScrollSpeed = document.getElementById('rangeSheetScrollSpeed');
  const btnSheetZoomOut = document.getElementById('btnSheetZoomOut');
  const btnSheetZoomIn = document.getElementById('btnSheetZoomIn');
  const sheetZoomLabel = document.getElementById('sheetZoomLabel');
  const sheetViewport = document.getElementById('sheetViewport');

  // 텍스트 타브 DOM
  const inputTextTabFile = document.getElementById('inputTextTabFile');
  const btnToggleTextEdit = document.getElementById('btnToggleTextEdit');
  const btnTextAutoScroll = document.getElementById('btnTextAutoScroll');
  const rangeTextScrollSpeed = document.getElementById('rangeTextScrollSpeed');
  const rangeTextFontSize = document.getElementById('rangeTextFontSize');
  const textTabReadWrap = document.getElementById('textTabReadWrap');
  const textTabViewer = document.getElementById('textTabViewer');
  const textTabEditWrap = document.getElementById('textTabEditWrap');
  const textareaTextTab = document.getElementById('textareaTextTab');

  // MP3 배킹 도크 DOM
  const inputAudioFile = document.getElementById('inputAudioFile');
  const audioFileName = document.getElementById('audioFileName');
  const driveSyncBar = document.getElementById('driveSyncBar');
  const driveSyncStatusText = document.getElementById('driveSyncStatusText');
  const btnDriveFetchNow = document.getElementById('btnDriveFetchNow');
  const waveformCanvas = document.getElementById('waveformCanvas');
  const waveformPlaceholder = document.getElementById('waveformPlaceholder');
  const audioCurrentTime = document.getElementById('audioCurrentTime');
  const audioDuration = document.getElementById('audioDuration');
  const btnAudioBack5 = document.getElementById('btnAudioBack5');
  const btnAudioPlayPause = document.getElementById('btnAudioPlayPause');
  const btnAudioFwd5 = document.getElementById('btnAudioFwd5');
  const rangeAudioSpeed = document.getElementById('rangeAudioSpeed');
  const audioSpeedLabel = document.getElementById('audioSpeedLabel');
  const btnAudioSetA = document.getElementById('btnAudioSetA');
  const btnAudioSetB = document.getElementById('btnAudioSetB');
  const btnAudioLoopToggle = document.getElementById('btnAudioLoopToggle');
  const btnAudioLoopClear = document.getElementById('btnAudioLoopClear');
  const audioLoopRangeText = document.getElementById('audioLoopRangeText');
  const rangeAudioVolume = document.getElementById('rangeAudioVolume');

  // 메트로놈 DOM
  const btnTapTempo = document.getElementById('btnTapTempo');
  const btnBpmMinus5 = document.getElementById('btnBpmMinus5');
  const btnBpmMinus1 = document.getElementById('btnBpmMinus1');
  const btnBpmPlus1 = document.getElementById('btnBpmPlus1');
  const btnBpmPlus5 = document.getElementById('btnBpmPlus5');
  const metroBpmValue = document.getElementById('metroBpmValue');
  const rangeMetroBpm = document.getElementById('rangeMetroBpm');
  const metroBeatDots = document.getElementById('metroBeatDots');
  const selectTimeSig = document.getElementById('selectTimeSig');
  const selectSubdivision = document.getElementById('selectSubdivision');
  const selectMetroSound = document.getElementById('selectMetroSound');
  const checkSpeedTrainer = document.getElementById('checkSpeedTrainer');
  const trainerSettings = document.getElementById('trainerSettings');
  const inputTrainerBars = document.getElementById('inputTrainerBars');
  const inputTrainerStep = document.getElementById('inputTrainerStep');
  const inputTrainerMax = document.getElementById('inputTrainerMax');
  const rangeMetroVolume = document.getElementById('rangeMetroVolume');
  const btnMetroToggle = document.getElementById('btnMetroToggle');

  // ==================== 상태 ====================
  let songs = [];
  let activeSongId = '';
  let activeViewerTab = 'gp';
  let cloudSync = null;
  let syncDebounceTimer = null;
  let driveRootFolderId = '';
  let driveAccessToken = '';

  // alphaTab 상태
  let alphaTabApi = null;
  let alphaTabModulePromise = null;
  let gpMutedSet = new Set();
  let gpSoloSet = new Set();
  let gpActiveTrackIndex = 0;

  // PDF/이미지 상태
  let pdfJsPromise = null;
  let sheetZoom = 100;
  let sheetObjectUrl = null;
  let sheetAutoScrollRaf = null;
  let textAutoScrollRaf = null;
  let isTextEditing = false;

  // 맥 로컬 추출기 브리지 상태
  const LOCAL_BRIDGE_URL = 'http://127.0.0.1:8765';
  let localBridgeReady = false;
  let localExtractRunning = false;
  let lastExtractedJob = null;

  // ==================== 엔진 초기화 ====================
  const metro = new window.MetronomeEngine({
    onBeat(beatIdx) {
      const dots = metroBeatDots.querySelectorAll('.beat-dot');
      dots.forEach((d, idx) => d.classList.toggle('is-active', idx === beatIdx));
    },
    onBpmChange(bpm) {
      metroBpmValue.textContent = String(bpm);
      rangeMetroBpm.value = String(bpm);
    },
    onStateChange(running) {
      btnMetroToggle.textContent = running ? '■ 메트로놈 정지 (단축키 M)' : '▶ 메트로놈 시작 (단축키 M)';
      if (!running) {
        metroBeatDots.querySelectorAll('.beat-dot').forEach((d) => d.classList.remove('is-active'));
      }
    }
  });

  const audioPlayer = new window.AudioBackingPlayer(waveformCanvas, {
    onTimeUpdate(cur, dur) {
      audioCurrentTime.textContent = formatTime(cur);
      audioDuration.textContent = formatTime(dur);
    },
    onStateChange(playing) {
      btnAudioPlayPause.textContent = playing ? '⏸ 일시정지' : '▶ 재생';
    },
    onLoopChange(a, b, enabled) {
      btnAudioLoopToggle.textContent = enabled ? '🔁 루프 ON' : '🔁 루프 OFF';
      btnAudioLoopToggle.classList.toggle('is-on', enabled);
      if (a != null) {
        audioLoopRangeText.hidden = false;
        audioLoopRangeText.textContent = `A ${formatTime(a)} → B ${b != null ? formatTime(b) : '미설정'}`;
      } else {
        audioLoopRangeText.hidden = true;
      }
    }
  });

  const ytController = new window.YouTubeBackingController(ytPlayerMount, {
    onTimeUpdate(cur, dur) {
      ytTimeDisplay.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
    },
    onLoopChange(a, b, enabled) {
      btnYtLoopToggle.textContent = enabled ? '🔁 구간 반복 ON' : '🔁 구간 반복 OFF';
      btnYtLoopToggle.classList.toggle('is-on', enabled);
      if (a != null) {
        ytLoopRangeText.hidden = false;
        ytLoopRangeText.textContent = `A ${formatTime(a)} → B ${b != null ? formatTime(b) : '미설정'}`;
      } else {
        ytLoopRangeText.hidden = true;
      }
    }
  });

  // ==================== 곡 데이터 모델 ====================
  function createDefaultDemoSong() {
    return {
      id: 'song_demo_blues',
      title: 'A Minor Blues Rock Riff (데모)',
      artist: '내장 데모 · GP/텍스트 체험용',
      bpm: 105,
      preferredTab: 'gp',
      useGpDemo: true,
      gpFileName: '내장 데모 리프 (alphaTex)',
      sheetFileName: '',
      audioFileName: '',
      youtubeUrl: '',
      textTab: DEMO_TEXT_TAB,
      bookmarks: [],
      updatedAt: Date.now()
    };
  }

  function createEmptySong() {
    return {
      id: `song_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title: '새 연습곡',
      artist: '',
      bpm: 100,
      preferredTab: 'youtube',
      useGpDemo: false,
      gpFileName: '',
      sheetFileName: '',
      audioFileName: '',
      youtubeUrl: '',
      textTab: '',
      bookmarks: [],
      updatedAt: Date.now()
    };
  }

  function getActiveSong() {
    return songs.find((s) => s.id === activeSongId) || songs[0] || null;
  }

  function persistSongs(pushCloud = true) {
    Storage.saveSongs(songs);
    Storage.saveActiveSongId(activeSongId);
    renderSongList();

    if (pushCloud && cloudSync && cloudSync.isSignedIn()) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = setTimeout(() => {
        cloudSync.push({
          songs: songs.map((s) => ({
            id: s.id,
            title: s.title,
            artist: s.artist,
            bpm: s.bpm,
            preferredTab: s.preferredTab,
            useGpDemo: Boolean(s.useGpDemo),
            gpFileName: s.gpFileName || '',
            sheetFileName: s.sheetFileName || '',
            audioFileName: s.audioFileName || '',
            youtubeUrl: s.youtubeUrl || '',
            textTab: s.textTab || '',
            bookmarks: Array.isArray(s.bookmarks) ? s.bookmarks : [],
            driveFolderId: s.driveFolderId || '',
            driveFiles: s.driveFiles || {},
            updatedAt: s.updatedAt || Date.now()
          })),
          activeSongId,
          driveRootFolderId: driveRootFolderId || ''
        });
      }, 600);
    }
  }

  function renderSongList() {
    const q = inputSongSearch.value.trim().toLowerCase();
    const filtered = songs.filter((s) => {
      if (!q) return true;
      return `${s.title} ${s.artist}`.toLowerCase().includes(q);
    });

    songCountBadge.textContent = String(songs.length);
    songListEl.innerHTML = '';

    for (const song of filtered) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `song-item${song.id === activeSongId ? ' is-selected' : ''}`;
      btn.addEventListener('click', () => selectSong(song.id));

      const title = document.createElement('div');
      title.className = 'song-item-title';
      title.textContent = song.title || '제목 없음';

      const sub = document.createElement('div');
      sub.className = 'song-item-sub';
      sub.textContent = [song.artist, `${song.bpm || 100} BPM`].filter(Boolean).join(' · ');

      const tags = document.createElement('div');
      tags.className = 'song-item-tags';
      if (song.gpFileName || song.useGpDemo) {
        const t = document.createElement('span');
        t.className = 'mini-tag mini-tag-gp';
        t.textContent = 'GP';
        tags.appendChild(t);
      }
      if (song.youtubeUrl) {
        const t = document.createElement('span');
        t.className = 'mini-tag mini-tag-yt';
        t.textContent = 'YT';
        tags.appendChild(t);
      }
      if (song.audioFileName) {
        const t = document.createElement('span');
        t.className = 'mini-tag mini-tag-mp3';
        t.textContent = 'MP3';
        tags.appendChild(t);
      }
      if (song.sheetFileName) {
        const t = document.createElement('span');
        t.className = 'mini-tag mini-tag-sheet';
        t.textContent = 'PDF/IMG';
        tags.appendChild(t);
      }

      btn.appendChild(title);
      btn.appendChild(sub);
      if (tags.childElementCount > 0) btn.appendChild(tags);
      songListEl.appendChild(btn);
    }
  }

  // ==================== 뷰어 탭 전환 ====================
  function switchViewerTab(tabId, savePref = true) {
    activeViewerTab = tabId;
    for (const entry of viewerTabs) {
      const selected = entry.id === tabId;
      entry.tab.setAttribute('aria-selected', String(selected));
      entry.tab.tabIndex = selected ? 0 : -1;
      entry.tab.toggleAttribute('focusgroupstart', selected);
      entry.panel.hidden = !selected;
    }

    stopAutoScroll();
    const song = getActiveSong();
    if (song && savePref && song.preferredTab !== tabId) {
      song.preferredTab = tabId;
      persistSongs();
    }
  }

  viewerTabs.forEach((entry, idx) => {
    entry.tab.addEventListener('click', () => switchViewerTab(entry.id));
    entry.tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowRight') next = (idx + 1) % viewerTabs.length;
      else if (e.key === 'ArrowLeft') next = (idx - 1 + viewerTabs.length) % viewerTabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = viewerTabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        viewerTabs[next].tab.focus();
      }
    });
  });

  // ==================== alphaTab (Guitar Pro) ====================
  function setGpStatus(msg) {
    if (!msg) {
      gpStatusBanner.hidden = true;
      gpStatusBanner.textContent = '';
    } else {
      gpStatusBanner.hidden = false;
      gpStatusBanner.textContent = msg;
    }
  }

  function setGpControlsEnabled(enabled) {
    btnGpPlayPause.disabled = !enabled;
    btnGpStop.disabled = !enabled;
    btnGpLoop.disabled = !enabled;
    btnGpCountIn.disabled = !enabled;
    btnGpMetro.disabled = !enabled;
  }

  async function ensureAlphaTab() {
    if (alphaTabApi) return alphaTabApi;
    setGpStatus('🎸 Guitar Pro 타브 엔진(alphaTab) & 사운드폰트를 불러오는 중...');

    if (!alphaTabModulePromise) {
      alphaTabModulePromise = import(`${ALPHATAB_CDN}/alphaTab.min.mjs`);
    }
    const alphaTab = await alphaTabModulePromise;

    alphaTabContainer.innerHTML = '';
    const api = new alphaTab.AlphaTabApi(alphaTabContainer, {
      core: {
        fontDirectory: `${ALPHATAB_CDN}/font/`
      },
      display: {
        layoutMode: alphaTab.LayoutMode.Page,
        staveProfile: alphaTab.StaveProfile.Default
      },
      player: {
        enablePlayer: true,
        enableCursor: true,
        enableUserInteraction: true,
        soundFont: `${ALPHATAB_CDN}/soundfont/sonivox.sf2`,
        scrollElement: gpDropZone
      }
    });

    api.scoreLoaded.on((score) => {
      gpMutedSet.clear();
      gpSoloSet.clear();
      gpActiveTrackIndex = 0;
      renderGpTrackMixer(score);
      setGpControlsEnabled(true);
      setGpStatus('');
    });

    api.playerStateChanged.on((args) => {
      const playing = args.state === 1;
      btnGpPlayPause.textContent = playing ? '⏸ 일시정지' : '▶ 재생';
    });

    api.soundFontLoaded.on(() => {
      setGpStatus('');
    });

    api.error.on((err) => {
      console.error('alphaTab error:', err);
      setGpStatus(`⚠️ 악보 로딩 오류: ${err?.message || '지원되는 Guitar Pro(.gp/.gp3~5/.gpx) 파일인지 확인해 주세요.'}`);
    });

    alphaTabApi = api;
    return api;
  }

  function renderGpTrackMixer(score) {
    if (!score || !Array.isArray(score.tracks) || score.tracks.length === 0) {
      gpTrackMixer.hidden = true;
      return;
    }

    gpTrackMixer.hidden = false;
    gpTrackList.innerHTML = '';

    score.tracks.forEach((track, idx) => {
      const pill = document.createElement('div');
      pill.className = `track-pill${idx === gpActiveTrackIndex ? ' is-active-view' : ''}`;

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'track-name-btn';
      nameBtn.textContent = track.name || `Track ${idx + 1}`;
      nameBtn.title = '이 트랙 악보 보기';
      nameBtn.addEventListener('click', () => {
        gpActiveTrackIndex = idx;
        alphaTabApi.renderTracks([track]);
        renderGpTrackMixer(score);
      });

      const muteBtn = document.createElement('button');
      muteBtn.type = 'button';
      muteBtn.className = `track-ms-btn${gpMutedSet.has(idx) ? ' is-muted' : ''}`;
      muteBtn.textContent = 'M';
      muteBtn.title = '트랙 음소거 (내 기타 트랙을 끄고 배킹으로 연습)';
      muteBtn.addEventListener('click', () => {
        const nextMute = !gpMutedSet.has(idx);
        if (nextMute) gpMutedSet.add(idx);
        else gpMutedSet.delete(idx);
        alphaTabApi.changeTrackMute([track], nextMute);
        muteBtn.classList.toggle('is-muted', nextMute);
      });

      const soloBtn = document.createElement('button');
      soloBtn.type = 'button';
      soloBtn.className = `track-ms-btn${gpSoloSet.has(idx) ? ' is-solo' : ''}`;
      soloBtn.textContent = 'S';
      soloBtn.title = '이 트랙만 솔로 재생';
      soloBtn.addEventListener('click', () => {
        const nextSolo = !gpSoloSet.has(idx);
        if (nextSolo) gpSoloSet.add(idx);
        else gpSoloSet.delete(idx);
        alphaTabApi.changeTrackSolo([track], nextSolo);
        soloBtn.classList.toggle('is-solo', nextSolo);
      });

      pill.appendChild(nameBtn);
      pill.appendChild(muteBtn);
      pill.appendChild(soloBtn);
      gpTrackList.appendChild(pill);
    });
  }

  async function loadGpDemoForActiveSong() {
    const song = getActiveSong();
    if (!song) return;
    const api = await ensureAlphaTab();
    song.useGpDemo = true;
    song.gpFileName = '내장 데모 리프 (alphaTex)';
    gpFileName.textContent = song.gpFileName;
    api.tex(DEMO_ALPHATEX);
    persistSongs();
  }

  async function loadGpBlob(blob, displayName) {
    const api = await ensureAlphaTab();
    gpFileName.textContent = displayName || 'Guitar Pro 악보';
    setGpStatus('악보를 렌더링하고 있습니다...');
    const buf = await blob.arrayBuffer();
    api.load(new Uint8Array(buf));
  }

  function applyGpSpeed(pct) {
    const clamped = Math.max(25, Math.min(150, Number(pct) || 100));
    rangeGpSpeed.value = String(clamped);
    gpSpeedLabel.textContent = `${clamped}%`;
    document.querySelectorAll('[data-gp-speed]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.gpSpeed) === clamped);
    });
    if (alphaTabApi) {
      alphaTabApi.playbackSpeed = clamped / 100;
    }
  }

  // ==================== PDF / 이미지 뷰어 & 자동 스크롤 ====================
  async function loadPdfJs() {
    if (!pdfJsPromise) {
      pdfJsPromise = import(`${PDFJS_CDN}/pdf.min.mjs`).then((pdfjsLib) => {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.mjs`;
        return pdfjsLib;
      });
    }
    return pdfJsPromise;
  }

  async function renderSheetBlob(blob, name = '') {
    if (sheetObjectUrl) {
      URL.revokeObjectURL(sheetObjectUrl);
      sheetObjectUrl = null;
    }

    sheetViewport.innerHTML = '';
    if (!blob) {
      sheetFileName.textContent = 'PDF 또는 PNG/JPG 타브 이미지를 올려주세요';
      sheetViewport.innerHTML = `
        <div class="empty-stage">
          <div class="empty-stage-icon">📄</div>
          <p>PDF 또는 이미지 타브 악보를 올리면 여기서 <strong>확대·자동 스크롤</strong>하면서 배킹 트랙·메트로놈과 함께 연습할 수 있습니다.</p>
        </div>
      `;
      return;
    }

    sheetFileName.textContent = name || '업로드된 악보';
    const isPdf = blob.type === 'application/pdf' || /\.pdf$/i.test(name);

    if (!isPdf) {
      sheetObjectUrl = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = sheetObjectUrl;
      img.alt = name || '타브 악보 이미지';
      img.style.width = `${sheetZoom}%`;
      sheetViewport.appendChild(img);
      return;
    }

    const loading = document.createElement('p');
    loading.className = 'dock-sub';
    loading.textContent = 'PDF 페이지를 렌더링하는 중...';
    sheetViewport.appendChild(loading);

    try {
      const pdfjsLib = await loadPdfJs();
      const buf = await blob.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
      sheetViewport.innerHTML = '';

      const scale = (sheetZoom / 100) * 1.45;
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        sheetViewport.appendChild(canvas);
      }
    } catch (err) {
      sheetViewport.innerHTML = `<div class="empty-stage"><p>⚠️ PDF를 열지 못했습니다: ${err?.message || ''}</p></div>`;
    }
  }

  function stopAutoScroll() {
    if (sheetAutoScrollRaf) {
      cancelAnimationFrame(sheetAutoScrollRaf);
      sheetAutoScrollRaf = null;
      btnSheetAutoScroll.textContent = '⏬ 자동 스크롤';
      btnSheetAutoScroll.classList.remove('is-on');
    }
    if (textAutoScrollRaf) {
      cancelAnimationFrame(textAutoScrollRaf);
      textAutoScrollRaf = null;
      btnTextAutoScroll.textContent = '⏬ 자동 스크롤';
      btnTextAutoScroll.classList.remove('is-on');
    }
  }

  function toggleAutoScroll(viewportEl, speedRangeEl, btnEl, isText) {
    const running = isText ? Boolean(textAutoScrollRaf) : Boolean(sheetAutoScrollRaf);
    if (running) {
      stopAutoScroll();
      return;
    }
    stopAutoScroll();
    btnEl.textContent = '⏸ 스크롤 정지';
    btnEl.classList.add('is-on');

    let lastTs = performance.now();
    const step = (now) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      const pxPerSec = Number(speedRangeEl.value || 3) * 14;
      viewportEl.scrollTop += pxPerSec * dt;
      if (viewportEl.scrollTop + viewportEl.clientHeight >= viewportEl.scrollHeight - 2) {
        stopAutoScroll();
        return;
      }
      const raf = requestAnimationFrame(step);
      if (isText) textAutoScrollRaf = raf;
      else sheetAutoScrollRaf = raf;
    };
    const raf = requestAnimationFrame(step);
    if (isText) textAutoScrollRaf = raf;
    else sheetAutoScrollRaf = raf;
  }

  // ==================== 유튜브 북마크 ====================
  function renderBookmarks() {
    const song = getActiveSong();
    ytBookmarkList.innerHTML = '';
    const list = song && Array.isArray(song.bookmarks) ? song.bookmarks : [];

    if (list.length === 0) {
      const hint = document.createElement('span');
      hint.className = 'dock-sub';
      hint.textContent = '저장된 구간 북마크가 없습니다. 원하는 시점에서 이름을 입력해 저장해 보세요.';
      ytBookmarkList.appendChild(hint);
      return;
    }

    list.forEach((bm, idx) => {
      const chip = document.createElement('div');
      chip.className = 'bookmark-chip';

      const jumpBtn = document.createElement('button');
      jumpBtn.type = 'button';
      jumpBtn.className = 'bookmark-jump-btn';
      const rangeStr = bm.end != null ? `${formatTime(bm.start)}~${formatTime(bm.end)}` : formatTime(bm.start);
      jumpBtn.textContent = `${bm.label} (${rangeStr})`;
      jumpBtn.addEventListener('click', () => {
        if (bm.end != null && bm.end > bm.start) {
          ytController.setLoopA(bm.start);
          ytController.setLoopB(bm.end);
        } else {
          ytController.clearLoop();
        }
        ytController.seekTo(bm.start, true);
      });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'bookmark-del-btn';
      delBtn.textContent = '✕';
      delBtn.ariaLabel = '북마크 삭제';
      delBtn.addEventListener('click', () => {
        song.bookmarks.splice(idx, 1);
        persistSongs();
        renderBookmarks();
      });

      chip.appendChild(jumpBtn);
      chip.appendChild(delBtn);
      ytBookmarkList.appendChild(chip);
    });
  }

  // ==================== MP3 배킹 도크 활성화 ====================
  function setAudioControlsEnabled(enabled) {
    btnAudioBack5.disabled = !enabled;
    btnAudioPlayPause.disabled = !enabled;
    btnAudioFwd5.disabled = !enabled;
    rangeAudioSpeed.disabled = !enabled;
    btnAudioSetA.disabled = !enabled;
    btnAudioSetB.disabled = !enabled;
    btnAudioLoopToggle.disabled = !enabled;
    btnAudioLoopClear.disabled = !enabled;
    waveformPlaceholder.hidden = enabled;
  }

  function applyAudioSpeed(pct) {
    const clamped = Math.max(50, Math.min(150, Number(pct) || 100));
    rangeAudioSpeed.value = String(clamped);
    audioSpeedLabel.textContent = `${clamped}%`;
    document.querySelectorAll('[data-audio-speed]').forEach((b) => {
      b.classList.toggle('is-active', Number(b.dataset.audioSpeed) === clamped);
    });
    audioPlayer.setSpeed(clamped / 100);
  }

  // ==================== 메트로놈 UI ====================
  function renderMetroBeatDots() {
    metroBeatDots.innerHTML = '';
    metro.beatStates.forEach((state, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `beat-dot${state === 2 ? ' is-accent' : ''}${state === 0 ? ' is-muted' : ''}`;
      dot.title = `${idx + 1}박자 클릭하여 강박/보통/음소거 전환`;
      dot.addEventListener('click', () => {
        metro.toggleBeatState(idx);
        renderMetroBeatDots();
      });
      metroBeatDots.appendChild(dot);
    });
  }

  // ==================== Google Drive 바이너리 동기화 ====================
  function setDriveBarStatus(msg, showFetchBtn = false) {
    if (!msg) {
      driveSyncBar.hidden = true;
      driveSyncStatusText.textContent = '';
      btnDriveFetchNow.hidden = true;
    } else {
      driveSyncBar.hidden = false;
      driveSyncStatusText.textContent = msg;
      btnDriveFetchNow.hidden = !showFetchBtn;
    }
  }

  function updateDriveHeaderButton() {
    const signedIn = Boolean(cloudSync && cloudSync.isSignedIn());
    btnDriveSync.hidden = !signedIn;
    if (!signedIn) return;

    if (driveAccessToken) {
      btnDriveSync.classList.add('is-connected');
      btnDriveSyncLabel.textContent = driveRootFolderId ? '드라이브 폴더 열기' : '드라이브 연결됨';
    } else {
      btnDriveSync.classList.remove('is-connected');
      btnDriveSyncLabel.textContent = '드라이브 연결';
    }
  }

  function handleDriveError(err) {
    if (!err) return;
    if (err.code === 'AUTH_EXPIRED' || err.status === 401) {
      driveAccessToken = '';
      cloudSync?.clearAccessToken();
      updateDriveHeaderButton();
      setDriveBarStatus('⚠️ Google Drive 세션이 만료되었습니다. 상단 "드라이브 연결"을 눌러주세요.', true);
    } else if (err.code === 'API_NOT_ENABLED') {
      setDriveBarStatus('⚠️ Google Cloud Console에서 "Google Drive API"를 사용 설정해 주세요.');
    } else {
      setDriveBarStatus(`⚠️ 드라이브 동기화 오류: ${err.message || '실패'}`);
    }
  }

  async function uploadBlobToDrive(song, kind, blob, fileName) {
    if (!window.DriveSync || !driveAccessToken || !song || !blob) return;
    try {
      setDriveBarStatus(`☁️ 구글 드라이브 폴더 준비 중...`);
      driveRootFolderId = await window.DriveSync.ensureRootFolder(driveAccessToken, driveRootFolderId);
      updateDriveHeaderButton();

      const folderId = await window.DriveSync.ensureSongFolder(
        driveAccessToken,
        driveRootFolderId,
        song.title || '새 연습곡',
        song.driveFolderId || ''
      );
      song.driveFolderId = folderId;

      if (!song.driveFiles || typeof song.driveFiles !== 'object') {
        song.driveFiles = {};
      }
      const existingFileId = song.driveFiles[kind]?.fileId || '';

      const uploaded = await window.DriveSync.uploadFileResumable(driveAccessToken, {
        folderId,
        existingFileId,
        fileName: fileName || `${kind}.bin`,
        blob,
        onProgress(pct) {
          setDriveBarStatus(`☁️ 드라이브 업로드 중 (${fileName}) ${pct}%...`);
        }
      });

      song.driveFiles[kind] = uploaded;
      song.updatedAt = Date.now();
      persistSongs();
      setDriveBarStatus(`✅ 구글 드라이브 동기화 완료 (${window.DriveSync.ROOT_FOLDER_NAME})`);
      setTimeout(() => {
        if (driveSyncStatusText.textContent.startsWith('✅ 구글 드라이브 동기화 완료')) {
          setDriveBarStatus('');
        }
      }, 4500);
    } catch (err) {
      console.error('Drive upload failed:', err);
      handleDriveError(err);
    }
  }

  async function downloadKindFromDriveIfMissing(song, kind) {
    const fileMeta = song?.driveFiles?.[kind];
    if (!window.DriveSync || !driveAccessToken || !fileMeta?.fileId) return null;
    try {
      setDriveBarStatus(`📥 구글 드라이브에서 "${fileMeta.name}" 불러오는 중...`);
      const blob = await window.DriveSync.downloadFileBlob(driveAccessToken, fileMeta.fileId);
      await Storage.saveBlob(song.id, kind, blob, {
        name: fileMeta.name,
        type: fileMeta.mimeType || blob.type
      });
      setDriveBarStatus('');
      return { blob, name: fileMeta.name };
    } catch (err) {
      console.error(`Drive download (${kind}) failed:`, err);
      handleDriveError(err);
      return null;
    }
  }

  async function syncMissingLocalBlobsToDrive(song) {
    if (!song || !driveAccessToken) return;
    for (const kind of ['audio', 'gp', 'sheet']) {
      if (song.driveFiles?.[kind]?.fileId) continue;
      const rec = await Storage.getBlob(song.id, kind);
      if (rec?.blob) {
        await uploadBlobToDrive(song, kind, rec.blob, rec.name || `${kind}.bin`);
      }
    }
  }

  // ==================== 곡 선택 & 상태 복원 ====================
  async function selectSong(songId) {
    stopAutoScroll();
    audioPlayer.stop();
    setDriveBarStatus('');
    if (alphaTabApi) {
      try {
        alphaTabApi.stop();
      } catch {}
    }

    activeSongId = songId;
    const song = getActiveSong();
    if (!song) return;

    Storage.saveActiveSongId(song.id);
    renderSongList();

    // 메타 입력 반영
    inputSongTitle.value = song.title || '';
    inputSongArtist.value = song.artist || '';
    inputSongBpm.value = String(song.bpm || 100);
    metro.setBpm(song.bpm || 100);

    // 텍스트 타브 반영
    textareaTextTab.value = song.textTab || '';
    textTabViewer.textContent = song.textTab || '아직 작성된 텍스트 타브가 없습니다. 상단 "편집 / 보기 전환" 버튼으로 붙여넣어 보세요!';

    // 유튜브 반영
    inputYoutubeUrl.value = song.youtubeUrl || '';
    renderBookmarks();
    if (song.youtubeUrl) {
      ytController.loadVideo(song.youtubeUrl);
    } else {
      ytController.clearPlayer();
    }

    // 선호 탭 전환
    switchViewerTab(song.preferredTab || 'gp', false);

    // IndexedDB에서 저장된 GP / PDF·이미지 / MP3 복원 (없으면 Google Drive에서 자동 다운로드!)
    let [gpRec, sheetRec, audioRec] = await Promise.all([
      Storage.getBlob(song.id, 'gp'),
      Storage.getBlob(song.id, 'sheet'),
      Storage.getBlob(song.id, 'audio')
    ]);

    let needsDriveConnectForDownload = false;

    if (!gpRec?.blob && song.driveFiles?.gp?.fileId) {
      if (driveAccessToken) gpRec = await downloadKindFromDriveIfMissing(song, 'gp');
      else needsDriveConnectForDownload = true;
    }
    if (!sheetRec?.blob && song.driveFiles?.sheet?.fileId) {
      if (driveAccessToken) sheetRec = await downloadKindFromDriveIfMissing(song, 'sheet');
      else needsDriveConnectForDownload = true;
    }
    if (!audioRec?.blob && song.driveFiles?.audio?.fileId) {
      if (driveAccessToken) audioRec = await downloadKindFromDriveIfMissing(song, 'audio');
      else needsDriveConnectForDownload = true;
    }

    if (gpRec?.blob) {
      loadGpBlob(gpRec.blob, gpRec.name || song.gpFileName);
    } else if (song.useGpDemo) {
      loadGpDemoForActiveSong();
    } else {
      gpFileName.textContent = song.gpFileName
        ? (song.driveFiles?.gp?.fileId
          ? `☁️ "${song.gpFileName}" — 드라이브 연결 시 자동 다운로드됩니다.`
          : `⚠️ "${song.gpFileName}"은(는) 다른 기기에서 올린 파일입니다.`)
        : '파일을 올리거나 데모를 실행해 보세요';
      gpTrackMixer.hidden = true;
      setGpControlsEnabled(false);
      if (alphaTabApi) alphaTabContainer.innerHTML = '';
    }

    if (sheetRec?.blob) {
      renderSheetBlob(sheetRec.blob, sheetRec.name || song.sheetFileName);
    } else {
      renderSheetBlob(null);
      if (song.sheetFileName) {
        sheetFileName.textContent = song.driveFiles?.sheet?.fileId
          ? `☁️ "${song.sheetFileName}" — 드라이브 연결 시 자동 다운로드됩니다.`
          : `⚠️ "${song.sheetFileName}"은(는) 다른 기기에서 올린 파일입니다.`;
      }
    }

    if (audioRec?.blob) {
      audioFileName.textContent = `🎵 ${audioRec.name || song.audioFileName}`;
      await audioPlayer.loadBlob(audioRec.blob);
      setAudioControlsEnabled(true);
    } else {
      await audioPlayer.loadBlob(null);
      setAudioControlsEnabled(false);
      audioFileName.textContent = song.audioFileName
        ? (song.driveFiles?.audio?.fileId
          ? `☁️ "${song.audioFileName}" (구글 드라이브에 보관됨)`
          : `⚠️ "${song.audioFileName}" 음원은 이 기기에서 다시 올려주세요.`)
        : '배킹 MP3/WAV를 올리면 음정 유지 속도 조절 + A-B 루프가 가능합니다.';
    }

    if (needsDriveConnectForDownload) {
      setDriveBarStatus('☁️ 다른 기기에서 올린 배킹/악보 파일이 드라이브에 있습니다.', true);
    }
  }

  // ==================== 이벤트 연결 ====================
  btnNewSong.addEventListener('click', () => {
    const created = createEmptySong();
    songs.unshift(created);
    persistSongs();
    selectSong(created.id);
    inputSongTitle.focus();
    inputSongTitle.select();
  });

  inputSongSearch.addEventListener('input', () => renderSongList());

  inputSongTitle.addEventListener('input', () => {
    const song = getActiveSong();
    if (!song) return;
    song.title = inputSongTitle.value;
    song.updatedAt = Date.now();
    persistSongs();
  });

  inputSongArtist.addEventListener('input', () => {
    const song = getActiveSong();
    if (!song) return;
    song.artist = inputSongArtist.value;
    song.updatedAt = Date.now();
    persistSongs();
  });

  inputSongBpm.addEventListener('change', () => {
    const song = getActiveSong();
    if (!song) return;
    const bpm = Math.max(30, Math.min(240, Number(inputSongBpm.value) || 100));
    song.bpm = bpm;
    inputSongBpm.value = String(bpm);
    metro.setBpm(bpm);
    song.updatedAt = Date.now();
    persistSongs();
  });

  btnDeleteSong.addEventListener('click', async () => {
    const song = getActiveSong();
    if (!song) return;
    if (!confirm(`"${song.title || '이 곡'}"을(를) 연습 목록에서 삭제할까요?`)) return;
    if (driveAccessToken && song.driveFolderId && window.DriveSync) {
      window.DriveSync.trashItem(driveAccessToken, song.driveFolderId);
    }
    await Storage.deleteSongBlobs(song.id);
    songs = songs.filter((s) => s.id !== song.id);
    if (songs.length === 0) {
      songs = [createDefaultDemoSong()];
    }
    activeSongId = songs[0].id;
    persistSongs();
    selectSong(activeSongId);
  });

  // Guitar Pro 이벤트
  async function handleGpFileUpload(file) {
    if (!file) return;
    const song = getActiveSong();
    if (!song) return;
    await Storage.saveBlob(song.id, 'gp', file, { name: file.name, type: file.type });
    song.gpFileName = file.name;
    song.useGpDemo = false;
    if (song.title === '새 연습곡') {
      song.title = file.name.replace(/\.[^.]+$/, '');
      inputSongTitle.value = song.title;
    }
    song.updatedAt = Date.now();
    persistSongs();
    await loadGpBlob(file, file.name);
    uploadBlobToDrive(song, 'gp', file, file.name);
  }

  inputGpFile.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) handleGpFileUpload(file);
    e.target.value = '';
  });

  gpDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
  });
  gpDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (file) handleGpFileUpload(file);
  });

  btnLoadGpDemo.addEventListener('click', () => loadGpDemoForActiveSong());
  btnGpPlayPause.addEventListener('click', () => alphaTabApi?.playPause());
  btnGpStop.addEventListener('click', () => alphaTabApi?.stop());

  btnGpLoop.addEventListener('click', () => {
    if (!alphaTabApi) return;
    alphaTabApi.isLooping = !alphaTabApi.isLooping;
    btnGpLoop.classList.toggle('is-on', alphaTabApi.isLooping);
  });

  btnGpCountIn.addEventListener('click', () => {
    if (!alphaTabApi) return;
    const on = !(alphaTabApi.countInVolume > 0);
    alphaTabApi.countInVolume = on ? 1 : 0;
    btnGpCountIn.classList.toggle('is-on', on);
  });

  btnGpMetro.addEventListener('click', () => {
    if (!alphaTabApi) return;
    const on = !(alphaTabApi.metronomeVolume > 0);
    alphaTabApi.metronomeVolume = on ? 1 : 0;
    btnGpMetro.classList.toggle('is-on', on);
  });

  rangeGpSpeed.addEventListener('input', () => applyGpSpeed(rangeGpSpeed.value));
  document.querySelectorAll('[data-gp-speed]').forEach((btn) => {
    btn.addEventListener('click', () => applyGpSpeed(btn.dataset.gpSpeed));
  });

  // 유튜브 이벤트
  ytUrlForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const raw = inputYoutubeUrl.value.trim();
    const vid = window.extractYouTubeVideoId(raw);
    if (!vid) {
      alert('유효한 유튜브 링크를 입력해 주세요.');
      return;
    }
    const song = getActiveSong();
    if (!song) return;
    song.youtubeUrl = `https://www.youtube.com/watch?v=${vid}`;
    inputYoutubeUrl.value = song.youtubeUrl;
    song.updatedAt = Date.now();
    persistSongs();
    await ytController.loadVideo(song.youtubeUrl);
  });

  btnSearchYtBacking.addEventListener('click', () => {
    const song = getActiveSong();
    const q = encodeURIComponent(`${song?.title || ''} ${song?.artist || ''} guitar backing track`.trim());
    window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank', 'noopener,noreferrer');
  });

  btnSearchYtTab.addEventListener('click', () => {
    const song = getActiveSong();
    const q = encodeURIComponent(`${song?.title || ''} ${song?.artist || ''} guitar tab`.trim());
    window.open(`https://www.youtube.com/results?search_query=${q}`, '_blank', 'noopener,noreferrer');
  });

  // ==================== 맥 로컬 AI 추출기(127.0.0.1:8765) 연동 ====================
  async function checkLocalExtractorBridge() {
    localBridgePill.textContent = '⚪ 연결 확인 중...';
    localBridgePill.className = 'bridge-pill bridge-off';
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 1800);
      const res = await fetch(`${LOCAL_BRIDGE_URL}/api/health`, { signal: ctrl.signal });
      clearTimeout(t);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        if (data.envReady) {
          localBridgeReady = true;
          localBridgePill.textContent = '● 맥 로컬 추출기 연결됨';
          localBridgePill.className = 'bridge-pill bridge-on';
          localBridgeHint.textContent = '유튜브 링크를 입력한 뒤 버튼을 누르면 기타 제거 배킹 MP3·초안 타브·BPM이 자동으로 로드됩니다.';
          btnRunLocalExtract.disabled = localExtractRunning;
        } else {
          localBridgeReady = false;
          localBridgePill.textContent = '⚠ setup.sh 1회 설치 필요';
          localBridgePill.className = 'bridge-pill bridge-warn';
          localBridgeHint.textContent = '로컬 서버는 켜져 있지만 전용 conda 환경이 아직 없습니다. 터미널에서 ./setup.sh를 1회 실행해 주세요.';
          btnRunLocalExtract.disabled = true;
        }
        return;
      }
    } catch {}

    localBridgeReady = false;
    localBridgePill.textContent = '⚪ 맥 로컬 추출기 미실행';
    localBridgePill.className = 'bridge-pill bridge-off';
    localBridgeHint.innerHTML = '맥북에서 <strong>🎸 기타 추출 서버 켜기.command</strong>를 더블클릭(또는 자동 시작 등록)하면 버튼 한 번으로 배킹 MP3와 초안 타브가 앱에 자동 로드됩니다.';
    btnRunLocalExtract.disabled = true;
  }

  async function loadAudioFromBridgeUrl(relUrl, fileName) {
    const song = getActiveSong();
    if (!song || !relUrl) return;
    const res = await fetch(`${LOCAL_BRIDGE_URL}${relUrl}`);
    if (!res.ok) throw new Error('음원 파일을 불러오지 못했습니다.');
    const blob = await res.blob();
    await Storage.saveBlob(song.id, 'audio', blob, { name: fileName, type: blob.type || 'audio/mpeg' });
    song.audioFileName = fileName;
    audioFileName.textContent = `🎵 ${fileName}`;
    song.updatedAt = Date.now();
    persistSongs();
    await audioPlayer.loadBlob(blob);
    setAudioControlsEnabled(true);
    // 맥에서 추출한 배킹 MP3도 자동으로 Google Drive 전용 폴더에 백업·동기화
    uploadBlobToDrive(song, 'audio', blob, fileName);
  }

  btnCheckLocalBridge.addEventListener('click', () => checkLocalExtractorBridge());

  btnRunLocalExtract.addEventListener('click', async () => {
    if (!localBridgeReady || localExtractRunning) return;
    const rawUrl = inputYoutubeUrl.value.trim() || getActiveSong()?.youtubeUrl || '';
    const vid = window.extractYouTubeVideoId(rawUrl);
    if (!vid) {
      alert('먼저 위 입력창에 유튜브 링크를 붙여넣어 주세요!');
      inputYoutubeUrl.focus();
      return;
    }

    const canonicalUrl = `https://www.youtube.com/watch?v=${vid}`;
    const song = getActiveSong();
    if (song && song.youtubeUrl !== canonicalUrl) {
      song.youtubeUrl = canonicalUrl;
      inputYoutubeUrl.value = canonicalUrl;
      persistSongs();
      ytController.loadVideo(canonicalUrl);
    }

    localExtractRunning = true;
    btnRunLocalExtract.disabled = true;
    localExtractProgressWrap.hidden = false;
    localExtractDoneRow.hidden = true;
    localExtractStage.textContent = '맥 로컬 AI 추출 요청 중...';
    localExtractPct.textContent = '5%';
    localExtractBar.style.width = '5%';

    try {
      const startRes = await fetch(`${LOCAL_BRIDGE_URL}/api/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: canonicalUrl,
          tuning: selectExtractTuning.value,
          noVocals: chkExtractNoVocals.checked,
          noTab: false
        })
      });
      const startData = await startRes.json().catch(() => ({}));
      if (!startRes.ok || !startData.ok) {
        throw new Error(startData.error || '추출 시작 실패');
      }

      const jobId = startData.jobId;
      const poll = setInterval(async () => {
        try {
          const jr = await fetch(`${LOCAL_BRIDGE_URL}/api/job/${jobId}`);
          const jd = await jr.json().catch(() => ({}));
          const job = jd.job;
          if (!job) return;

          localExtractStage.textContent = job.stageText || '처리 중...';
          localExtractPct.textContent = `${job.percent || 0}%`;
          localExtractBar.style.width = `${job.percent || 0}%`;

          if (job.status === 'done' && job.result) {
            clearInterval(poll);
            lastExtractedJob = { jobId, result: job.result };

            const targetSong = getActiveSong();
            if (targetSong) {
              if (targetSong.title === '새 연습곡' && job.result.title) {
                targetSong.title = job.result.title;
                inputSongTitle.value = targetSong.title;
              }
              if (job.result.bpm) {
                targetSong.bpm = Math.max(30, Math.min(240, Math.round(job.result.bpm)));
                inputSongBpm.value = String(targetSong.bpm);
                metro.setBpm(targetSong.bpm);
              }
              if (job.result.tabText) {
                targetSong.textTab = job.result.tabText;
                textareaTextTab.value = job.result.tabText;
                textTabViewer.textContent = job.result.tabText;
              }
              targetSong.updatedAt = Date.now();
              persistSongs();
            }

            // 배킹 트랙 MP3를 자동으로 우측 배킹 플레이어에 로드
            const backingRel = chkExtractNoVocals.checked && job.result.noVocalsUrl
              ? job.result.noVocalsUrl
              : job.result.backingUrl;
            const backingName = chkExtractNoVocals.checked && job.result.noVocalsFile
              ? job.result.noVocalsFile
              : job.result.backingFile;

            await loadAudioFromBridgeUrl(backingRel, backingName);
            localExtractStage.textContent = `✅ 완료! 배킹 트랙·초안 타브·BPM(${job.result.bpm})이 앱에 자동 로드되었습니다.`;
            localExtractDoneRow.hidden = false;
            localExtractRunning = false;
            btnRunLocalExtract.disabled = !localBridgeReady;
          } else if (job.status === 'error') {
            clearInterval(poll);
            localExtractStage.textContent = `❌ 추출 실패: ${job.error || '오류 발생'}`;
            localExtractRunning = false;
            btnRunLocalExtract.disabled = !localBridgeReady;
          }
        } catch {}
      }, 1000);
    } catch (err) {
      localExtractStage.textContent = `❌ ${err?.message || '로컬 서버와 통신할 수 없습니다.'}`;
      localExtractRunning = false;
      btnRunLocalExtract.disabled = !localBridgeReady;
    }
  });

  btnLoadExtractedBacking.addEventListener('click', async () => {
    if (!lastExtractedJob?.result) return;
    const r = lastExtractedJob.result;
    await loadAudioFromBridgeUrl(r.backingUrl, r.backingFile);
    btnLoadExtractedBacking.classList.add('is-active');
    btnLoadExtractedGuitar.classList.remove('is-active');
  });

  btnLoadExtractedGuitar.addEventListener('click', async () => {
    if (!lastExtractedJob?.result) return;
    const r = lastExtractedJob.result;
    await loadAudioFromBridgeUrl(r.guitarUrl, r.guitarFile);
    btnLoadExtractedGuitar.classList.add('is-active');
    btnLoadExtractedBacking.classList.remove('is-active');
  });

  btnViewExtractedTab.addEventListener('click', () => {
    switchViewerTab('text');
  });

  btnOpenExtractedFolder.addEventListener('click', () => {
    if (!lastExtractedJob?.jobId) return;
    fetch(`${LOCAL_BRIDGE_URL}/api/open-folder/${lastExtractedJob.jobId}`, { method: 'POST' }).catch(() => {});
  });

  btnYtPlayPause.addEventListener('click', () => ytController.playPause());
  btnYtBack5.addEventListener('click', () => ytController.seekRelative(-5));
  btnYtFwd5.addEventListener('click', () => ytController.seekRelative(5));

  ytSpeedPresets.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-yt-speed]');
    if (!btn) return;
    const rate = Number(btn.dataset.ytSpeed);
    ytController.setSpeed(rate);
    ytSpeedPresets.querySelectorAll('[data-yt-speed]').forEach((b) => b.classList.toggle('is-active', b === btn));
  });

  btnYtSetA.addEventListener('click', () => ytController.setLoopA());
  btnYtSetB.addEventListener('click', () => ytController.setLoopB());
  btnYtLoopToggle.addEventListener('click', () => ytController.toggleLoop());
  btnYtLoopClear.addEventListener('click', () => ytController.clearLoop());

  ytBookmarkForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const song = getActiveSong();
    if (!song) return;
    const label = inputBookmarkLabel.value.trim() || `구간 ${(song.bookmarks?.length || 0) + 1}`;
    const start = ytController.loopA != null ? ytController.loopA : ytController.getCurrentTime();
    const end = ytController.loopA != null && ytController.loopB != null ? ytController.loopB : null;
    if (!Array.isArray(song.bookmarks)) song.bookmarks = [];
    song.bookmarks.push({ label, start: Math.floor(start), end: end != null ? Math.floor(end) : null });
    inputBookmarkLabel.value = '';
    song.updatedAt = Date.now();
    persistSongs();
    renderBookmarks();
  });

  // PDF / 이미지 이벤트
  inputSheetFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const song = getActiveSong();
    if (!song) return;
    await Storage.saveBlob(song.id, 'sheet', file, { name: file.name, type: file.type });
    song.sheetFileName = file.name;
    song.updatedAt = Date.now();
    persistSongs();
    await renderSheetBlob(file, file.name);
    uploadBlobToDrive(song, 'sheet', file, file.name);
    e.target.value = '';
  });

  btnSheetAutoScroll.addEventListener('click', () => {
    toggleAutoScroll(sheetViewport, rangeSheetScrollSpeed, btnSheetAutoScroll, false);
  });

  async function changeSheetZoom(delta) {
    sheetZoom = Math.max(60, Math.min(180, sheetZoom + delta));
    sheetZoomLabel.textContent = `${sheetZoom}%`;
    const song = getActiveSong();
    if (!song) return;
    const rec = await Storage.getBlob(song.id, 'sheet');
    if (rec?.blob) renderSheetBlob(rec.blob, rec.name || song.sheetFileName);
  }
  btnSheetZoomOut.addEventListener('click', () => changeSheetZoom(-15));
  btnSheetZoomIn.addEventListener('click', () => changeSheetZoom(15));

  // 텍스트 타브 이벤트
  inputTextTabFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const song = getActiveSong();
    if (!song) return;
    song.textTab = content;
    textareaTextTab.value = content;
    textTabViewer.textContent = content;
    song.updatedAt = Date.now();
    persistSongs();
    e.target.value = '';
  });

  btnToggleTextEdit.addEventListener('click', () => {
    isTextEditing = !isTextEditing;
    textTabReadWrap.hidden = isTextEditing;
    textTabEditWrap.hidden = !isTextEditing;
    if (isTextEditing) {
      stopAutoScroll();
      textareaTextTab.focus();
    } else {
      const song = getActiveSong();
      if (song) {
        song.textTab = textareaTextTab.value;
        textTabViewer.textContent = song.textTab || '텍스트 타브가 비어 있습니다.';
        song.updatedAt = Date.now();
        persistSongs();
      }
    }
  });

  textareaTextTab.addEventListener('input', () => {
    const song = getActiveSong();
    if (!song) return;
    song.textTab = textareaTextTab.value;
    textTabViewer.textContent = song.textTab;
    song.updatedAt = Date.now();
    persistSongs();
  });

  btnTextAutoScroll.addEventListener('click', () => {
    if (isTextEditing) btnToggleTextEdit.click();
    toggleAutoScroll(textTabReadWrap, rangeTextScrollSpeed, btnTextAutoScroll, true);
  });

  rangeTextFontSize.addEventListener('input', () => {
    textTabViewer.style.fontSize = `${rangeTextFontSize.value}px`;
  });

  // MP3 / WAV 배킹 도크 이벤트
  inputAudioFile.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const song = getActiveSong();
    if (!song) return;
    await Storage.saveBlob(song.id, 'audio', file, { name: file.name, type: file.type });
    song.audioFileName = file.name;
    audioFileName.textContent = `🎵 ${file.name}`;
    song.updatedAt = Date.now();
    persistSongs();
    await audioPlayer.loadBlob(file);
    setAudioControlsEnabled(true);
    uploadBlobToDrive(song, 'audio', file, file.name);
    e.target.value = '';
  });

  async function connectDriveAndSyncActiveSong() {
    if (!cloudSync) return;
    const token = await cloudSync.connectScopes();
    if (!token) return;
    driveAccessToken = token;
    updateDriveHeaderButton();
    try {
      driveRootFolderId = await window.DriveSync.ensureRootFolder(driveAccessToken, driveRootFolderId);
      persistSongs();
      updateDriveHeaderButton();
      const cur = getActiveSong();
      if (cur) {
        await syncMissingLocalBlobsToDrive(cur);
        await selectSong(cur.id);
      }
    } catch (err) {
      handleDriveError(err);
    }
  }

  btnDriveSync.addEventListener('click', async () => {
    if (driveAccessToken && driveRootFolderId && window.DriveSync) {
      window.open(window.DriveSync.getFolderWebUrl(driveRootFolderId), '_blank', 'noopener,noreferrer');
      return;
    }
    await connectDriveAndSyncActiveSong();
  });

  btnDriveFetchNow.addEventListener('click', async () => {
    await connectDriveAndSyncActiveSong();
  });

  btnAudioPlayPause.addEventListener('click', () => audioPlayer.playPause());
  btnAudioBack5.addEventListener('click', () => audioPlayer.seekRelative(-5));
  btnAudioFwd5.addEventListener('click', () => audioPlayer.seekRelative(5));
  rangeAudioSpeed.addEventListener('input', () => applyAudioSpeed(rangeAudioSpeed.value));
  document.querySelectorAll('[data-audio-speed]').forEach((btn) => {
    btn.addEventListener('click', () => applyAudioSpeed(btn.dataset.audioSpeed));
  });
  btnAudioSetA.addEventListener('click', () => audioPlayer.setLoopA());
  btnAudioSetB.addEventListener('click', () => audioPlayer.setLoopB());
  btnAudioLoopToggle.addEventListener('click', () => audioPlayer.toggleLoop());
  btnAudioLoopClear.addEventListener('click', () => audioPlayer.clearLoop());
  rangeAudioVolume.addEventListener('input', () => audioPlayer.setVolume(Number(rangeAudioVolume.value) / 100));

  // 메트로놈 이벤트
  btnMetroToggle.addEventListener('click', () => metro.toggle());
  btnTapTempo.addEventListener('click', () => metro.tapTempo());
  btnBpmMinus5.addEventListener('click', () => metro.setBpm(metro.bpm - 5));
  btnBpmMinus1.addEventListener('click', () => metro.setBpm(metro.bpm - 1));
  btnBpmPlus1.addEventListener('click', () => metro.setBpm(metro.bpm + 1));
  btnBpmPlus5.addEventListener('click', () => metro.setBpm(metro.bpm + 5));
  rangeMetroBpm.addEventListener('input', () => metro.setBpm(rangeMetroBpm.value));

  selectTimeSig.addEventListener('change', () => {
    metro.setBeatsPerBar(selectTimeSig.value);
    renderMetroBeatDots();
  });
  selectSubdivision.addEventListener('change', () => metro.setSubdivision(selectSubdivision.value));
  selectMetroSound.addEventListener('change', () => metro.setSoundType(selectMetroSound.value));
  rangeMetroVolume.addEventListener('input', () => metro.setVolume(Number(rangeMetroVolume.value) / 100));

  function syncTrainerOptions() {
    trainerSettings.hidden = !checkSpeedTrainer.checked;
    metro.setTrainer({
      enabled: checkSpeedTrainer.checked,
      everyBars: inputTrainerBars.value,
      stepBpm: inputTrainerStep.value,
      maxBpm: inputTrainerMax.value
    });
  }
  checkSpeedTrainer.addEventListener('change', syncTrainerOptions);
  inputTrainerBars.addEventListener('change', syncTrainerOptions);
  inputTrainerStep.addEventListener('change', syncTrainerOptions);
  inputTrainerMax.addEventListener('change', syncTrainerOptions);

  // 키보드 단축키 (입력창에 포커스 없을 때만)
  document.addEventListener('keydown', (e) => {
    const tag = (e.target?.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key.toLowerCase() === 'm') {
      e.preventDefault();
      metro.toggle();
    } else if (e.code === 'Space') {
      e.preventDefault();
      if (audioPlayer.hasAudio) audioPlayer.playPause();
      else if (activeViewerTab === 'gp' && alphaTabApi) alphaTabApi.playPause();
      else if (activeViewerTab === 'youtube') ytController.playPause();
    }
  });

  // ==================== Firebase 실시간 클라우드 동기화 + Google Drive 연동 ====================
  async function initCloudSync() {
    if (typeof window.createFirebaseAppSync !== 'function') return;

    cloudSync = await window.createFirebaseAppSync({
      appId: 'guitar-practice',
      scopes: ['https://www.googleapis.com/auth/drive.file'],
      onStatusChange(state, text) {
        syncStatusDot.className = `sync-dot dot-${state}`;
        syncStatusText.textContent = text;
      },
      onAuthChange(user) {
        btnCloudAuthLabel.textContent = user ? `${user.displayName || '내 계정'} (로그아웃)` : 'Google 로그인';
        if (!user) {
          driveAccessToken = '';
          setDriveBarStatus('');
        }
        updateDriveHeaderButton();
      },
      async onAccessTokenChange(token) {
        driveAccessToken = token || '';
        updateDriveHeaderButton();
        if (driveAccessToken && window.DriveSync) {
          try {
            driveRootFolderId = await window.DriveSync.ensureRootFolder(driveAccessToken, driveRootFolderId);
            updateDriveHeaderButton();
            const cur = getActiveSong();
            if (cur) {
              await syncMissingLocalBlobsToDrive(cur);
              // 드라이브에만 있던 파일이 있으면 자동 다운로드
              const hasRemoteAudio = Boolean(cur.driveFiles?.audio?.fileId);
              const localAudio = await Storage.getBlob(cur.id, 'audio');
              if (hasRemoteAudio && !localAudio?.blob) {
                selectSong(cur.id);
              }
            }
          } catch (err) {
            handleDriveError(err);
          }
        }
      },
      onRemoteData(data) {
        if (data?.driveRootFolderId) {
          driveRootFolderId = data.driveRootFolderId;
          updateDriveHeaderButton();
        }
        if (!data || !Array.isArray(data.songs) || data.songs.length === 0) return;
        songs = data.songs;
        Storage.saveSongs(songs);
        const targetId = songs.some((s) => s.id === activeSongId)
          ? activeSongId
          : (data.activeSongId && songs.some((s) => s.id === data.activeSongId) ? data.activeSongId : songs[0].id);
        activeSongId = targetId;
        renderSongList();
        const cur = getActiveSong();
        if (cur) {
          inputSongTitle.value = cur.title || '';
          inputSongArtist.value = cur.artist || '';
          inputSongBpm.value = String(cur.bpm || 100);
          renderBookmarks();
          // 다른 기기에서 새로 올라온 드라이브 파일이 있으면 바로 안내/다운로드
          if (cur.driveFiles?.audio?.fileId && !audioPlayer.hasAudio) {
            if (driveAccessToken) {
              selectSong(cur.id);
            } else {
              setDriveBarStatus('☁️ 다른 기기에서 올린 배킹/악보 파일이 드라이브에 있습니다.', true);
            }
          }
        }
      },
      getLocalPayload() {
        return { songs, activeSongId, driveRootFolderId: driveRootFolderId || '' };
      }
    });

    btnCloudAuth.addEventListener('click', () => cloudSync.toggleAuth());
    updateDriveHeaderButton();
  }

  // ==================== 초기 실행 ====================
  renderMetroBeatDots();
  songs = Storage.loadSongs();
  if (songs.length === 0) {
    songs = [createDefaultDemoSong()];
    Storage.saveSongs(songs);
  }

  const savedActive = Storage.loadActiveSongId();
  activeSongId = songs.some((s) => s.id === savedActive) ? savedActive : songs[0].id;

  selectSong(activeSongId);
  initCloudSync();
  checkLocalExtractorBridge();
});
