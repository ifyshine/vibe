// 애플리케이션 메인 컨트롤러 및 이벤트 바인딩

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('fretboardCanvas');
  const fretboard = new FretboardEngine(canvas);
  const ChordEngine = window.ChordEngine;

  const SAVED_FORMS_STORAGE_KEY = 'guitar_fretboard_saved_forms_v1';

  // 기존 DOM 요소 참조
  const inputTitle = document.getElementById('inputDiagramTitle');
  const selectTuning = document.getElementById('selectTuning');
  const selectFretPreset = document.getElementById('selectFretPreset');
  const selectStartFret = document.getElementById('selectStartFret');
  const selectEndFret = document.getElementById('selectEndFret');
  const btnClearAll = document.getElementById('btnClearAll');
  const btnStrum = document.getElementById('btnStrum');
  const selectGuitarTone = document.getElementById('selectGuitarTone');
  const rangeAudioVolume = document.getElementById('rangeAudioVolume');
  const labelAudioVolume = document.getElementById('labelAudioVolume');
  const rangeStrumSpeed = document.getElementById('rangeStrumSpeed');
  const labelStrumSpeed = document.getElementById('labelStrumSpeed');
  const btnPreviewStrum = document.getElementById('btnPreviewStrum');
  const cardModeHeader = document.getElementById('cardModeHeader');
  const cardModeTitle = document.getElementById('cardModeTitle');
  const cardModeTab = document.getElementById('cardModeTab');
  const cardModeExtra = document.getElementById('cardModeExtra');
  const btnMuteToggle = document.getElementById('btnMuteToggle');
  const btnQuickSaveForm = document.getElementById('btnQuickSaveForm');
  const btnCopyShareLink = document.getElementById('btnCopyShareLink');
  const btnCopyClipboard = document.getElementById('btnCopyClipboard');
  const btnDownloadImage = document.getElementById('btnDownloadImage');
  const displayModeButtons = document.querySelectorAll('#displayModeControl .seg-btn');
  const inputModeButtons = document.querySelectorAll('#inputModeControl .seg-btn');
  const scaleGuidePicker = document.getElementById('scaleGuidePicker');
  const btnScaleGuideToggle = document.getElementById('btnScaleGuideToggle');
  const scaleGuideLabel = document.getElementById('scaleGuideLabel');
  const selectGuideKey = document.getElementById('selectGuideKey');
  const selectGuideScale = document.getElementById('selectGuideScale');

  // 하단 상태 표시
  const activeNotesList = document.getElementById('activeNotesList');
  const currentRootDisplay = document.getElementById('currentRootDisplay');
  const toastContainer = document.getElementById('toastContainer');

  // 기능 2: 코드 검색 DOM 요소
  const chordSearchForm = document.getElementById('chordSearchForm');
  const inputChordSearch = document.getElementById('inputChordSearch');
  const chordSuggestionList = document.getElementById('chordSuggestionList');
  const quickChordChips = document.querySelectorAll('.quick-chord-chip');
  const voicingBar = document.getElementById('voicingBar');
  const voicingChordBadge = document.getElementById('voicingChordBadge');
  const voicingChordKr = document.getElementById('voicingChordKr');
  const voicingPositionText = document.getElementById('voicingPositionText');
  const voicingTabText = document.getElementById('voicingTabText');
  const btnPrevVoicing = document.getElementById('btnPrevVoicing');
  const btnNextVoicing = document.getElementById('btnNextVoicing');
  const btnSaveSearchedVoicing = document.getElementById('btnSaveSearchedVoicing');

  // 기능 5: 내장 AI 기타 코치 DOM 요소
  const aiCoachStatusPill = document.getElementById('aiCoachStatusPill');
  const btnAiPasscodeToggle = document.getElementById('btnAiPasscodeToggle');
  const btnAiClearHistory = document.getElementById('btnAiClearHistory');
  const aiPasscodeRow = document.getElementById('aiPasscodeRow');
  const inputAiPasscode = document.getElementById('inputAiPasscode');
  const aiCoachForm = document.getElementById('aiCoachForm');
  const inputAiPrompt = document.getElementById('inputAiPrompt');
  const btnAiAsk = document.getElementById('btnAiAsk');
  const aiPromptChips = document.querySelectorAll('.ai-prompt-chip');
  const aiCoachError = document.getElementById('aiCoachError');
  const aiCoachResult = document.getElementById('aiCoachResult');
  const aiCoachReplyText = document.getElementById('aiCoachReplyText');
  const btnAiPlayProgression = document.getElementById('btnAiPlayProgression');
  const aiCoachPresets = document.getElementById('aiCoachPresets');
  const aiCoachTip = document.getElementById('aiCoachTip');

  // 기능 3: 코드 검증 DOM 요소
  const verifierStatusBadge = document.getElementById('verifierStatusBadge');
  const btnRunVerify = document.getElementById('btnRunVerify');
  const verifierPrimarySymbol = document.getElementById('verifierPrimarySymbol');
  const verifierVerdictTitle = document.getElementById('verifierVerdictTitle');
  const verifierVerdictDesc = document.getElementById('verifierVerdictDesc');
  const verifierBreakdown = document.getElementById('verifierBreakdown');
  const verifierPlayability = document.getElementById('verifierPlayability');
  const verifierActions = document.getElementById('verifierActions');
  const btnApplyChordTitle = document.getElementById('btnApplyChordTitle');
  const btnAutoSetRoot = document.getElementById('btnAutoSetRoot');
  const btnSaveVerifiedForm = document.getElementById('btnSaveVerifiedForm');
  const verifierExtras = document.getElementById('verifierExtras');
  const verifierExtrasLabel = document.getElementById('verifierExtrasLabel');
  const verifierExtrasList = document.getElementById('verifierExtrasList');

  // 클라우드 동기화 DOM 요소
  const syncStatusDot = document.getElementById('syncStatusDot');
  const syncStatusText = document.getElementById('syncStatusText');
  const btnCloudAuth = document.getElementById('btnCloudAuth');
  const btnCloudAuthLabel = document.getElementById('btnCloudAuthLabel');

  // 기능 1: 저장된 코드 폼 DOM 요소
  const saveFormForm = document.getElementById('saveFormForm');
  const inputSaveFormName = document.getElementById('inputSaveFormName');
  const savedFormsCount = document.getElementById('savedFormsCount');
  const savedFormsGrid = document.getElementById('savedFormsGrid');

  // 기능 4: 키(Key) 구성음 & 피아노 건반 DOM 요소
  const pianoScaleTitleBadge = document.getElementById('pianoScaleTitleBadge');
  const pianoKeySigBadge = document.getElementById('pianoKeySigBadge');
  const chkSyncFretboardToPiano = document.getElementById('chkSyncFretboardToPiano');
  const btnPlayPianoScale = document.getElementById('btnPlayPianoScale');
  const btnApplyScaleToFretboard = document.getElementById('btnApplyScaleToFretboard');
  const pianoKeyButtons = document.getElementById('pianoKeyButtons');
  const selectPianoScale = document.getElementById('selectPianoScale');
  const pianoScaleNotesList = document.getElementById('pianoScaleNotesList');
  const pianoKeyboard = document.getElementById('pianoKeyboard');
  const diatonicChordsWrap = document.getElementById('diatonicChordsWrap');
  const diatonicChordsList = document.getElementById('diatonicChordsList');

  // 상태 변수
  let searchState = {
    parsedChord: null,
    voicings: [],
    currentIndex: 0
  };
  let suggestionItems = [];
  let activeSuggestionIdx = -1;

  let currentVerification = null;
  let activeVerifiedCandidate = null;
  let savedForms = [];
  let cloudSync = null;

  let pianoState = {
    rootPc: 0, // C
    scaleId: 'major',
    playTimers: [],
    showScaleGuide: false
  };

  // 안전한 HTML 이스케이프 헬퍼 (토스트 강조 등에 사용)
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 토스트 메시지 띄우기 함수
  function showToast(message, type = 'normal') {
    const toast = document.createElement('div');
    toast.className = `toast ${type === 'success' ? 'toast-success' : ''}`;
    toast.innerHTML = message;
    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s, transform 0.3s';
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  // 프렛 범위 UI 동기화 헬퍼
  function syncFretRangeUI(start, end) {
    selectStartFret.value = String(start);
    selectEndFret.value = String(end);
    const presetKey = `${start}_${end}`;
    const hasPreset = Array.from(selectFretPreset.options).some(opt => opt.value === presetKey);
    selectFretPreset.value = hasPreset ? presetKey : 'custom';
  }

  // 마커가 현재 프렛 구간 밖에 있으면 자동으로 범위 조정
  function ensureFretsVisible(markers) {
    if (!markers || markers.length === 0) return;
    const frets = markers.map(m => m.fret);
    const hasOpen = frets.includes(0);
    const positiveFrets = frets.filter(f => f > 0);
    const minPos = positiveFrets.length > 0 ? Math.min(...positiveFrets) : 0;
    const maxFret = Math.max(...frets);

    const outOfRange =
      (hasOpen && fretboard.startFret > 0) ||
      (minPos > 0 && minPos < fretboard.startFret) ||
      maxFret > fretboard.endFret;

    if (!outOfRange) return;

    let nextStart = 0;
    let nextEnd = 15;

    if (!hasOpen && maxFret > 15) {
      nextStart = Math.max(0, minPos - 1);
      nextEnd = Math.min(24, Math.max(maxFret + 2, nextStart + 8));
    } else if (maxFret > 15) {
      nextStart = 0;
      nextEnd = 24;
    }

    fretboard.setFretRange(nextStart, nextEnd);
    syncFretRangeUI(nextStart, nextEnd);
  }

  // 상태 바 요약 갱신
  function updateStatusBar() {
    const markers = Array.from(fretboard.markers.values());

    if (markers.length === 0) {
      activeNotesList.innerHTML = '<span class="note-pill">선택된 음 없음</span>';
      currentRootDisplay.textContent = '미지정';
      currentRootDisplay.style.color = '#94a3b8';
      return;
    }

    const uniqueNotes = Array.from(new Set(markers.map(m => m.noteName)));
    activeNotesList.innerHTML = '';
    for (const n of uniqueNotes) {
      const pill = document.createElement('span');
      pill.className = 'note-pill';
      pill.textContent = n;
      activeNotesList.appendChild(pill);
    }

    const rootMarker = markers.find(m => m.type === 'root');
    if (rootMarker) {
      currentRootDisplay.textContent = `${rootMarker.noteName} (Root)`;
      currentRootDisplay.style.color = '#ef4444';
    } else {
      currentRootDisplay.textContent = '지정되지 않음 (2회 클릭으로 지정)';
      currentRootDisplay.style.color = '#94a3b8';
    }
  }

  // 입력 모드 전환 헬퍼 ('chord': 한 줄 1음 / 'scale': 한 줄 다중 음)
  function setInputMode(mode) {
    const safeMode = mode === 'scale' ? 'scale' : 'chord';
    fretboard.inputMode = safeMode;
    inputModeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.inputMode === safeMode);
    });
  }

  // 지판 배경 스케일 가이드 동기화 (상단 툴바 + 피아노 양방향 연동)
  function syncScaleGuideOverlay() {
    if (!ChordEngine) return;
    const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);

    if (scaleGuidePicker) {
      scaleGuidePicker.classList.toggle('is-on', pianoState.showScaleGuide);
    }
    if (scaleGuideLabel) {
      scaleGuideLabel.textContent = pianoState.showScaleGuide ? '가이드 ON' : '스케일 가이드';
    }
    if (selectGuideKey) {
      selectGuideKey.value = String(pianoState.rootPc);
    }
    if (selectGuideScale) {
      selectGuideScale.value = pianoState.scaleId;
    }

    fretboard.setScaleOverlay(pianoState.showScaleGuide ? info : null);
  }

  // =========================================================================
  // 기능 4: 키(Key) 구성음 & 2옥타브 인터랙티브 피아노 건반
  // =========================================================================
  const BLACK_PCS = new Set([1, 3, 6, 8, 10]);

  function stopPianoScalePlayback() {
    pianoState.playTimers.forEach(t => clearTimeout(t));
    pianoState.playTimers = [];
    pianoKeyboard.querySelectorAll('.piano-key.is-playing').forEach(el => {
      el.classList.remove('is-playing');
    });
  }

  function triggerPianoKeySound(midi, keyEl = null) {
    const freq = 440 * Math.pow(2, (midi - 69) / 12);
    if (window.guitarAudio) {
      if (typeof window.guitarAudio.playPianoNote === 'function') {
        window.guitarAudio.playPianoNote(freq, 0.75, 0, 1.35);
      } else {
        window.guitarAudio.playNote(freq, 0.85, 0);
      }
    }
    const targetEl = keyEl || pianoKeyboard.querySelector(`.piano-key[data-midi="${midi}"]`);
    if (targetEl) {
      targetEl.classList.add('is-playing');
      setTimeout(() => targetEl.classList.remove('is-playing'), 260);
    }
  }

  function getActiveFretboardPcs() {
    const pcs = new Set();
    for (const marker of fretboard.markers.values()) {
      pcs.add(((marker.midi % 12) + 12) % 12);
    }
    return pcs;
  }

  function renderPianoKeyboard() {
    if (!ChordEngine || !pianoKeyboard) return;
    const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
    const activeFretPcs = chkSyncFretboardToPiano.checked ? getActiveFretboardPcs() : new Set();

    // 헤더 배지 업데이트
    pianoScaleTitleBadge.textContent = info.title;
    if (info.keySignatureText) {
      pianoKeySigBadge.hidden = false;
      pianoKeySigBadge.textContent = info.keySignatureText;
    } else {
      pianoKeySigBadge.hidden = true;
    }

    // 키 버튼 활성 상태 갱신
    pianoKeyButtons.querySelectorAll('.key-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.pc) === pianoState.rootPc);
    });

    const isTriadThirdOrFifth = (n) => !n.isRoot && (n.degree === '3' || n.degree === 'b3' || n.degree === '5');

    // 구성음 칩 렌더링
    pianoScaleNotesList.innerHTML = '';
    for (const n of info.notes) {
      const isTriad = isTriadThirdOrFifth(n);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `scale-note-chip${n.isRoot ? ' is-root' : (isTriad ? ' is-triad' : '')}`;
      const degLabel = n.isRoot ? '1(R)' : n.degree;
      chip.title = `${n.name} (${degLabel}${n.isRoot || isTriad ? ' · 1-3-5 코드 톤' : ''}) 소리 듣기`;

      const nameSpan = document.createElement('span');
      nameSpan.textContent = n.name;
      const degSpan = document.createElement('span');
      degSpan.className = 'deg';
      degSpan.textContent = degLabel;

      chip.appendChild(nameSpan);
      chip.appendChild(degSpan);

      // 클릭 시 해당 음(C4 옥타브 근처) 피아노 재생
      chip.addEventListener('click', () => {
        const baseMidi = 48 + info.rootPc + n.interval;
        const midi = baseMidi <= 71 ? baseMidi : baseMidi - 12;
        triggerPianoKeySound(midi);
      });

      pianoScaleNotesList.appendChild(chip);
    }

    // 2옥타브 피아노 건반 렌더링 (C3=48 ~ B4=71, 흰 건반 14개)
    pianoKeyboard.innerHTML = '';
    const TOTAL_WHITE_KEYS = 14;
    let whiteCount = 0;

    for (let midi = 48; midi <= 71; midi++) {
      const pc = midi % 12;
      const octave = Math.floor(midi / 12) - 1;
      const isBlack = BLACK_PCS.has(pc);
      const scaleNote = info.pcMap.get(pc) || null;
      const noteName = scaleNote ? scaleNote.name : ChordEngine.pcToName(pc, info.preferFlats);
      const isOnFretboard = activeFretPcs.has(pc);
      const isTriad = scaleNote ? isTriadThirdOrFifth(scaleNote) : false;

      const keyBtn = document.createElement('button');
      keyBtn.type = 'button';
      keyBtn.dataset.midi = String(midi);
      keyBtn.dataset.pc = String(pc);
      keyBtn.className = `piano-key ${isBlack ? 'black-key' : 'white-key'}`;
      if (scaleNote) {
        keyBtn.classList.add('in-scale');
        if (scaleNote.isRoot) keyBtn.classList.add('is-root');
        else if (isTriad) keyBtn.classList.add('is-triad');
      }

      const keyDegText = scaleNote
        ? (scaleNote.isRoot ? (isBlack ? '1R' : '1(R)') : scaleNote.degree)
        : '';

      keyBtn.setAttribute(
        'aria-label',
        `${noteName}${octave}${scaleNote ? ` (${keyDegText}${scaleNote.isRoot || isTriad ? ', 1-3-5 화음 구성음' : ', 키 구성음'})` : ''}`
      );

      if (isBlack) {
        // 직전 흰 건반과 다음 흰 건반의 경계선에 정확히 중앙 정렬
        keyBtn.style.left = `${(whiteCount / TOTAL_WHITE_KEYS) * 100}%`;
      } else {
        whiteCount++;
      }

      // 기타 지판 음 오버레이 점
      if (isOnFretboard) {
        const dot = document.createElement('span');
        dot.className = 'piano-fret-dot';
        dot.title = '현재 기타 지판에 선택된 음';
        keyBtn.appendChild(dot);
      }

      // 구성음 도수 뱃지 (1도: 1(R), 3·5도: 강조 뱃지, 그 외: 도수)
      if (scaleNote) {
        const degEl = document.createElement('span');
        degEl.className = 'piano-key-degree';
        degEl.textContent = keyDegText;
        keyBtn.appendChild(degEl);
      }

      // 음명 라벨
      const noteEl = document.createElement('span');
      noteEl.className = 'piano-key-note';
      noteEl.textContent = noteName;
      keyBtn.appendChild(noteEl);

      // C3, C4 옥타브 표기
      if (pc === 0) {
        const octEl = document.createElement('span');
        octEl.className = 'piano-key-octave';
        octEl.textContent = `C${octave}`;
        keyBtn.appendChild(octEl);
      }

      keyBtn.addEventListener('click', () => {
        triggerPianoKeySound(midi, keyBtn);
      });

      pianoKeyboard.appendChild(keyBtn);
    }

    // 다이아토닉 코드 렌더링
    diatonicChordsList.innerHTML = '';
    if (info.diatonicChords.length > 0) {
      diatonicChordsWrap.hidden = false;
      for (const ch of info.diatonicChords) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'diatonic-chord-btn';
        btn.title = `${ch.roman} (${ch.symbol}) — 클릭하여 기타 지판에 표시`;

        const romanSpan = document.createElement('span');
        romanSpan.className = 'diatonic-roman';
        romanSpan.textContent = ch.roman;

        const symSpan = document.createElement('span');
        symSpan.textContent = ch.symbol;

        btn.appendChild(romanSpan);
        btn.appendChild(symSpan);

        btn.addEventListener('click', () => {
          executeChordSearch(ch.symbol);
        });

        diatonicChordsList.appendChild(btn);
      }
    } else {
      diatonicChordsWrap.hidden = true;
    }

    // 지판 배경 스케일 가이드 및 상단 드롭다운 실시간 동기화
    syncScaleGuideOverlay();
  }

  function initPianoScaleControls() {
    if (!ChordEngine) return;

    // 상단 툴바 스케일 가이드 키/스케일 드롭다운 초기화
    if (selectGuideKey) {
      selectGuideKey.innerHTML = '';
      for (const opt of ChordEngine.KEY_OPTIONS) {
        const option = document.createElement('option');
        option.value = String(opt.pc);
        option.textContent = opt.altLabel ? `${opt.label} (${opt.altLabel})` : opt.label;
        selectGuideKey.appendChild(option);
      }
      selectGuideKey.value = String(pianoState.rootPc);
      selectGuideKey.addEventListener('change', (e) => {
        stopPianoScalePlayback();
        pianoState.rootPc = parseInt(e.target.value, 10);
        pianoState.showScaleGuide = true;
        renderPianoKeyboard();
        const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
        showToast(`🎹 스케일 가이드: <b>${escapeHtml(info.title)}</b>`, 'success');
      });
    }

    if (selectGuideScale) {
      selectGuideScale.innerHTML = '';
      for (const scale of ChordEngine.SCALE_DEFINITIONS) {
        const option = document.createElement('option');
        option.value = scale.id;
        option.textContent = scale.shortName;
        selectGuideScale.appendChild(option);
      }
      selectGuideScale.value = pianoState.scaleId;
      selectGuideScale.addEventListener('change', (e) => {
        stopPianoScalePlayback();
        pianoState.scaleId = e.target.value;
        pianoState.showScaleGuide = true;
        renderPianoKeyboard();
        const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
        showToast(`🎹 스케일 가이드: <b>${escapeHtml(info.title)}</b>`, 'success');
      });
    }

    // 12개 키 버튼 생성
    pianoKeyButtons.innerHTML = '';
    for (const opt of ChordEngine.KEY_OPTIONS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `key-btn${opt.pc === pianoState.rootPc ? ' active' : ''}`;
      btn.dataset.pc = String(opt.pc);
      btn.textContent = opt.label;
      if (opt.altLabel) btn.title = `${opt.label} / ${opt.altLabel}`;
      btn.addEventListener('click', () => {
        stopPianoScalePlayback();
        pianoState.rootPc = opt.pc;
        renderPianoKeyboard();
      });
      pianoKeyButtons.appendChild(btn);
    }

    // 스케일 셀렉트 채우기
    selectPianoScale.innerHTML = '';
    for (const scale of ChordEngine.SCALE_DEFINITIONS) {
      const option = document.createElement('option');
      option.value = scale.id;
      option.textContent = scale.name;
      selectPianoScale.appendChild(option);
    }
    selectPianoScale.value = pianoState.scaleId;

    selectPianoScale.addEventListener('change', (e) => {
      stopPianoScalePlayback();
      pianoState.scaleId = e.target.value;
      renderPianoKeyboard();
    });

    chkSyncFretboardToPiano.addEventListener('change', () => {
      renderPianoKeyboard();
    });

    // 스케일 순서대로 피아노 연주
    btnPlayPianoScale.addEventListener('click', () => {
      stopPianoScalePlayback();
      const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
      const baseMidi = 48 + info.rootPc; // C3 ~ B3 시작
      const midiSeq = [...info.scale.intervals.map(iv => baseMidi + iv), baseMidi + 12];

      midiSeq.forEach((midi, idx) => {
        const timer = setTimeout(() => {
          const clampedMidi = midi <= 71 ? midi : midi - 12;
          triggerPianoKeySound(clampedMidi);
        }, idx * 230);
        pianoState.playTimers.push(timer);
      });
    });

    // 선택한 키/스케일 구성음을 현재 기타 지판 구간 전체에 표시
    btnApplyScaleToFretboard.addEventListener('click', () => {
      const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
      const scaleMarkers = [];
      const startF = fretboard.startFret;
      const endF = fretboard.endFret;

      for (let str = 0; str < 6; str++) {
        for (let f = startF; f <= endF; f++) {
          const noteInfo = fretboard.getNoteInfo(str, f);
          if (!noteInfo) continue;
          const pc = noteInfo.midi % 12;
          const scaleNote = info.pcMap.get(pc);
          if (scaleNote) {
            scaleMarkers.push({
              stringIndex: str,
              fret: f,
              type: scaleNote.isRoot ? 'root' : 'normal',
              customText: '',
              color: null
            });
          }
        }
      }

      voicingBar.hidden = true;
      setInputMode('scale');
      fretboard.setMarkers(scaleMarkers, {
        useFlats: info.preferFlats,
        selectRoot: false
      });

      const title = `${info.fullTitle} (${startF}~${endF}F)`;
      inputTitle.value = title;
      fretboard.title = title;

      updateStatusBar();
      updateChordVerifier(false);
      renderPianoKeyboard();
      showToast(`🎹 <b>${escapeHtml(info.title)}</b> 구성음을 기타 지판(${startF}~${endF}프렛)에 표시했습니다!`, 'success');
    });

    renderPianoKeyboard();
  }

  // =========================================================================
  // 기능 3: 실시간 코드 검증 UI 렌더링
  // =========================================================================
  function renderBreakdown(candidate) {
    verifierBreakdown.innerHTML = '';
    if (!candidate || !candidate.breakdown) return;

    for (const item of candidate.breakdown) {
      const pill = document.createElement('span');
      pill.className = `breakdown-pill${item.isRoot ? ' is-root' : ''}`;

      const noteEl = document.createElement('span');
      noteEl.textContent = item.note;
      pill.appendChild(noteEl);

      const ivEl = document.createElement('span');
      ivEl.className = 'iv-tag';
      ivEl.textContent = item.isBass && !item.isRoot ? `${item.interval}/Bass` : item.interval;
      pill.appendChild(ivEl);

      verifierBreakdown.appendChild(pill);
    }
  }

  function displayVerifiedCandidate(candidate, result) {
    activeVerifiedCandidate = candidate;
    verifierPrimarySymbol.className = 'verifier-symbol';

    if (candidate) {
      verifierPrimarySymbol.textContent = candidate.symbol;
      if (result.isValidChord) {
        verifierPrimarySymbol.classList.add('is-valid');
        verifierVerdictTitle.textContent = `${candidate.symbol} 코드로 표현 가능`;
        verifierVerdictDesc.textContent = candidate.krName
          + (candidate.matchType === 'omitted'
            ? ` · ${candidate.omittedIntervals.join(', ')}음이 생략되었지만 유효한 기타 코드 보이싱입니다.`
            : (candidate.isSlash
              ? ` · 최저음이 ${candidate.bassName}인 전위(슬래시) 코드입니다.`
              : ' · 선택된 모든 음이 표준 코드 구성음과 정확히 일치합니다.'));
      } else {
        verifierPrimarySymbol.classList.add('is-warn');
        verifierVerdictTitle.textContent = result.verdictTitle;
        verifierVerdictDesc.textContent = result.verdictSubtitle;
      }
      renderBreakdown(candidate);
      verifierActions.hidden = false;
    } else {
      verifierPrimarySymbol.textContent = result.status === 'empty' ? '—' : (result.status === 'not_chord' ? '✕' : '!');
      if (result.status === 'not_chord') verifierPrimarySymbol.classList.add('is-invalid');
      else if (result.status !== 'empty') verifierPrimarySymbol.classList.add('is-warn');

      verifierVerdictTitle.textContent = result.verdictTitle;
      verifierVerdictDesc.textContent = result.verdictSubtitle;
      verifierBreakdown.innerHTML = '';
      verifierActions.hidden = fretboard.markers.size === 0;
    }
  }

  function updateChordVerifier(showFeedbackToast = false) {
    if (!ChordEngine) return;
    const markers = Array.from(fretboard.markers.values());
    const result = ChordEngine.verifyChord(markers);
    currentVerification = result;

    // 상태 배지 갱신
    verifierStatusBadge.className = 'status-pill';
    if (result.status === 'valid') {
      verifierStatusBadge.classList.add('status-valid');
      verifierStatusBadge.textContent = '✅ 코드 성립';
    } else if (result.status === 'valid_omitted') {
      verifierStatusBadge.classList.add('status-valid');
      verifierStatusBadge.textContent = '✅ 코드 성립 (생략형)';
    } else if (result.status === 'scale_match') {
      verifierStatusBadge.classList.add('status-scale');
      verifierStatusBadge.textContent = '🎹 스케일 일치';
    } else if (result.status === 'dyad' || result.status === 'single_note') {
      verifierStatusBadge.classList.add('status-warn');
      verifierStatusBadge.textContent = '⚠️ 불완전 화음';
    } else if (result.status === 'not_chord') {
      verifierStatusBadge.classList.add('status-invalid');
      verifierStatusBadge.textContent = '❌ 표준 코드 아님';
    } else {
      verifierStatusBadge.classList.add('status-neutral');
      verifierStatusBadge.textContent = '대기 중';
    }

    displayVerifiedCandidate(result.primary, result);

    // 스트럼 가능 여부 태그
    if (markers.length === 0) {
      verifierPlayability.hidden = true;
    } else {
      verifierPlayability.hidden = false;
      const usedStrings = new Set(markers.map(m => m.stringIndex)).size;
      if (result.sameStringConflict) {
        verifierPlayability.className = 'playability-tag is-warning';
        verifierPlayability.textContent = '⚠️ 같은 줄 중복 음 존재 (동시 스트럼 불가)';
      } else {
        const bassNote = result.bassMarker ? `${result.bassMarker.noteName}${result.bassMarker.octave}` : '';
        verifierPlayability.className = 'playability-tag';
        verifierPlayability.textContent = `🎸 스트럼 가능 · ${usedStrings}줄 사용 · 최저음 ${bassNote}`;
      }
    }

    // 버튼 활성 조정 (루트 자동 지정 & 제목 적용은 후보가 있을 때만)
    btnApplyChordTitle.hidden = !result.primary;
    btnAutoSetRoot.hidden = !result.primary;

    // 다른 해석 또는 근사 코드 표시
    verifierExtrasList.innerHTML = '';
    if (result.alternatives && result.alternatives.length > 0) {
      verifierExtras.hidden = false;
      verifierExtrasLabel.textContent = '다른 가능한 코드 해석:';
      const allCandidates = [result.primary, ...result.alternatives];
      allCandidates.forEach((cand) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'alt-chord-chip';
        chip.textContent = cand.symbol;
        chip.title = cand.krName;
        chip.addEventListener('click', () => {
          displayVerifiedCandidate(cand, result);
        });
        verifierExtrasList.appendChild(chip);
      });
    } else if (result.status === 'scale_match' && result.matchedScales && result.matchedScales.length > 0) {
      verifierExtras.hidden = false;
      verifierExtrasLabel.textContent = '일치하는 스케일 (클릭 시 피아노·가이드 연동):';
      for (const sc of result.matchedScales) {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'alt-chord-chip';
        chip.textContent = sc.title;
        chip.title = `${sc.fullTitle} — 피아노 건반 및 스케일 가이드에 반영`;
        chip.addEventListener('click', () => {
          pianoState.rootPc = sc.rootPc;
          pianoState.scaleId = sc.scale.id;
          selectPianoScale.value = sc.scale.id;
          renderPianoKeyboard();
          syncScaleGuideOverlay();
          showToast(`🎹 피아노·스케일을 <b>${escapeHtml(sc.title)}</b>(으)로 맞췄습니다!`, 'success');
        });
        verifierExtrasList.appendChild(chip);
      }
    } else if (result.nearMatches && result.nearMatches.length > 0) {
      verifierExtras.hidden = false;
      verifierExtrasLabel.textContent = '가장 가까운 코드 힌트:';
      for (const nm of result.nearMatches) {
        const pill = document.createElement('span');
        pill.className = 'near-match-pill';
        const diffParts = [];
        if (nm.extraNotes.length > 0) diffParts.push(`추가음: ${nm.extraNotes.join(', ')}`);
        if (nm.missingNotes.length > 0) diffParts.push(`부족음: ${nm.missingNotes.join(', ')}`);
        pill.textContent = `${nm.symbol} (${diffParts.join(' / ')})`;
        verifierExtrasList.appendChild(pill);
      }
    } else {
      verifierExtras.hidden = true;
    }

    if (showFeedbackToast) {
      if (result.isValidChord && result.primary) {
        showToast(`✅ 검증 완료: <b>${escapeHtml(result.primary.symbol)}</b> (${escapeHtml(result.primary.krName)})`, 'success');
      } else {
        showToast(`🧪 검증 결과: <b>${escapeHtml(result.verdictTitle)}</b>`);
      }
    }

    // 피아노 건반 위의 기타 지판 음 오버레이도 함께 갱신
    if (chkSyncFretboardToPiano && chkSyncFretboardToPiano.checked) {
      renderPianoKeyboard();
    }
  }

  // =========================================================================
  // 기능 2: 코드 검색 & 보이싱 지판 표시
  // =========================================================================
  function hideSuggestions() {
    chordSuggestionList.hidden = true;
    inputChordSearch.setAttribute('aria-expanded', 'false');
    activeSuggestionIdx = -1;
  }

  function renderSuggestions(query) {
    if (!ChordEngine) return;
    suggestionItems = ChordEngine.getSuggestions(query);
    chordSuggestionList.innerHTML = '';
    activeSuggestionIdx = -1;

    if (suggestionItems.length === 0) {
      hideSuggestions();
      return;
    }

    suggestionItems.forEach((item, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'suggestion-item';
      btn.setAttribute('role', 'option');
      btn.dataset.index = String(idx);

      const symSpan = document.createElement('span');
      symSpan.className = 'suggestion-symbol';
      symSpan.textContent = item.displayName;

      const krSpan = document.createElement('span');
      krSpan.className = 'suggestion-kr';
      krSpan.textContent = item.krName;

      btn.appendChild(symSpan);
      btn.appendChild(krSpan);

      btn.addEventListener('mousedown', (e) => {
        // blur보다 먼저 선택되도록 처리
        e.preventDefault();
        inputChordSearch.value = item.displayName;
        hideSuggestions();
        executeChordSearch(item.displayName);
      });

      chordSuggestionList.appendChild(btn);
    });

    chordSuggestionList.hidden = false;
    inputChordSearch.setAttribute('aria-expanded', 'true');
  }

  function applySearchVoicing(index, playAudio = true) {
    const { parsedChord, voicings } = searchState;
    if (!parsedChord || voicings.length === 0) return;

    const safeIdx = ((index % voicings.length) + voicings.length) % voicings.length;
    searchState.currentIndex = safeIdx;
    const voicing = voicings[safeIdx];

    const markers = ChordEngine.frets6to1ToMarkers(voicing.frets, parsedChord, fretboard.tuning);
    const mutedStrings = [];
    for (let i = 0; i < 6; i++) {
      if (voicing.frets[i] < 0) mutedStrings.push(5 - i);
    }
    setInputMode('chord');
    ensureFretsVisible(markers);
    fretboard.setMarkers(markers, {
      useFlats: parsedChord.preferFlats,
      selectRoot: true,
      mutedStrings
    });

    const diagramTitle = `${parsedChord.displayName} (${voicing.posLabel})`;
    inputTitle.value = diagramTitle;
    fretboard.title = diagramTitle;

    // 보이싱 바 업데이트
    voicingBar.hidden = false;
    voicingChordBadge.textContent = parsedChord.displayName;
    voicingChordKr.textContent = parsedChord.krName;
    voicingPositionText.textContent = `포지션 ${safeIdx + 1} / ${voicings.length} · ${voicing.posLabel}`;
    voicingTabText.textContent = `TAB: ${voicing.tab}`;

    const multiple = voicings.length > 1;
    btnPrevVoicing.disabled = !multiple;
    btnNextVoicing.disabled = !multiple;

    updateStatusBar();
    updateChordVerifier(false);

    if (playAudio) {
      fretboard.strumAll();
    }
  }

  function executeChordSearch(rawQuery) {
    if (!ChordEngine) return;
    const query = (rawQuery || '').trim();
    if (!query) {
      showToast('⚠️ 검색할 코드명을 입력해 주세요. (예: C, Am7, Fmaj7, D/F#)');
      return;
    }

    const parsed = ChordEngine.parseChordQuery(query);
    if (!parsed) {
      showToast(`⚠️ <b>${escapeHtml(query)}</b> 코드를 인식하지 못했습니다.<br>예시: C, Cm, Am7, Fmaj7, G7sus4, D/F#, F#m7b5`);
      return;
    }

    const voicings = ChordEngine.findVoicings(parsed, fretboard.tuning, 8);
    if (voicings.length === 0) {
      showToast(`⚠️ 현재 튜닝에서 <b>${escapeHtml(parsed.displayName)}</b>의 연주 가능한 보이싱을 찾지 못했습니다.`);
      return;
    }

    searchState = {
      parsedChord: parsed,
      voicings,
      currentIndex: 0
    };

    inputChordSearch.value = parsed.displayName;
    hideSuggestions();
    applySearchVoicing(0, true);
    showToast(`🎸 <b>${escapeHtml(parsed.displayName)}</b> 코드 보이싱 ${voicings.length}개를 찾았습니다!`, 'success');
  }

  // 코드 검색 폼 제출
  chordSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    executeChordSearch(inputChordSearch.value);
  });

  // 코드 검색 입력 & 자동완성 (IME-safe Enter 처리 포함)
  inputChordSearch.addEventListener('input', () => {
    renderSuggestions(inputChordSearch.value);
  });

  inputChordSearch.addEventListener('focus', () => {
    renderSuggestions(inputChordSearch.value);
  });

  inputChordSearch.addEventListener('blur', () => {
    setTimeout(hideSuggestions, 120);
  });

  inputChordSearch.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown' && !chordSuggestionList.hidden && suggestionItems.length > 0) {
      event.preventDefault();
      activeSuggestionIdx = (activeSuggestionIdx + 1) % suggestionItems.length;
      updateSuggestionHighlight();
      return;
    }
    if (event.key === 'ArrowUp' && !chordSuggestionList.hidden && suggestionItems.length > 0) {
      event.preventDefault();
      activeSuggestionIdx = (activeSuggestionIdx - 1 + suggestionItems.length) % suggestionItems.length;
      updateSuggestionHighlight();
      return;
    }
    if (event.key === 'Escape') {
      hideSuggestions();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      // IME 조합 중(한글/일본어/중국어 및 Safari keyCode 229) 조기 제출 방지
      if (event.isComposing || event.keyCode === 229) {
        return;
      }
      if (!chordSuggestionList.hidden && activeSuggestionIdx >= 0 && suggestionItems[activeSuggestionIdx]) {
        inputChordSearch.value = suggestionItems[activeSuggestionIdx].displayName;
        hideSuggestions();
      }
      chordSearchForm.requestSubmit();
    }
  });

  function updateSuggestionHighlight() {
    const items = chordSuggestionList.querySelectorAll('.suggestion-item');
    items.forEach((el, idx) => {
      el.classList.toggle('is-active', idx === activeSuggestionIdx);
      if (idx === activeSuggestionIdx) {
        el.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  // 추천 코드 칩 클릭
  quickChordChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const chord = chip.dataset.chord;
      if (chord) {
        executeChordSearch(chord);
      }
    });
  });

  // 이전/다음 보이싱 전환
  btnPrevVoicing.addEventListener('click', () => {
    applySearchVoicing(searchState.currentIndex - 1, true);
  });

  btnNextVoicing.addEventListener('click', () => {
    applySearchVoicing(searchState.currentIndex + 1, true);
  });

  // =========================================================================
  // 기능 1: 내가 지정한 코드 폼 저장 / 불러오기 / 연주 / 삭제 (localStorage)
  // =========================================================================
  function loadSavedFormsFromStorage() {
    try {
      const raw = localStorage.getItem(SAVED_FORMS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      console.warn('저장된 코드 폼을 불러오는 중 오류:', err);
      return [];
    }
  }

  function persistSavedForms() {
    try {
      localStorage.setItem(SAVED_FORMS_STORAGE_KEY, JSON.stringify(savedForms));
    } catch (err) {
      console.error('localStorage 저장 실패:', err);
      showToast('⚠️ 브라우저 저장 공간 문제로 코드 폼을 저장하지 못했습니다.');
    }

    if (cloudSync && typeof cloudSync.push === 'function') {
      cloudSync.push({ savedForms });
    }
  }

  async function initCloudSync() {
    if (typeof window.createFirebaseAppSync !== 'function') return;

    cloudSync = await window.createFirebaseAppSync({
      appId: 'guitar-fretboard',
      onStatusChange(state, text) {
        if (syncStatusDot) syncStatusDot.className = `sync-dot dot-${state}`;
        if (syncStatusText) syncStatusText.textContent = text;
      },
      onAuthChange(user) {
        if (!btnCloudAuthLabel || !btnCloudAuth) return;
        if (user) {
          const shortName = user.displayName ? user.displayName.split(' ')[0] : '내 계정';
          btnCloudAuthLabel.textContent = `${shortName} · 로그아웃`;
          btnCloudAuth.title = `${user.email || user.displayName} 로그아웃`;
        } else {
          btnCloudAuthLabel.textContent = 'Google 로그인';
          btnCloudAuth.title = 'Google 계정으로 저장된 코드 폼 실시간 동기화';
        }
      },
      onRemoteData(data) {
        if (data && Array.isArray(data.savedForms)) {
          savedForms = data.savedForms;
          try {
            localStorage.setItem(SAVED_FORMS_STORAGE_KEY, JSON.stringify(savedForms));
          } catch (err) {}
          renderSavedForms();
        }
      },
      getLocalPayload() {
        return { savedForms };
      }
    });

    if (btnCloudAuth) {
      btnCloudAuth.addEventListener('click', () => {
        if (cloudSync) cloudSync.toggleAuth();
      });
    }
  }

  function previewSavedFormAudio(form) {
    if (!window.guitarAudio || !form || !Array.isArray(form.markers)) return;
    const tuningObj = TUNING_PRESETS[form.tuningKey] || TUNING_PRESETS.standard;
    const notesToPlay = form.markers
      .map(m => {
        const str = tuningObj.notes[m.stringIndex];
        if (!str) return null;
        const midi = str.midi + m.fret;
        return {
          stringIndex: m.stringIndex,
          freq: 440 * Math.pow(2, (midi - 69) / 12)
        };
      })
      .filter(Boolean);

    if (notesToPlay.length > 0) {
      window.guitarAudio.strumNotes(notesToPlay);
    }
  }

  function applySavedFormToBoard(form) {
    if (!form) return;

    // 튜닝 복원
    const tuningKey = TUNING_PRESETS[form.tuningKey] ? form.tuningKey : 'standard';
    fretboard.currentTuningKey = tuningKey;
    selectTuning.value = tuningKey;

    // 프렛 구간 복원
    const s = typeof form.startFret === 'number' ? form.startFret : 0;
    const e = typeof form.endFret === 'number' ? form.endFret : 15;
    fretboard.setFretRange(s, e);
    syncFretRangeUI(s, e);

    // 표시 모드 및 입력 모드 복원
    const mode = form.displayMode === 'intervals' ? 'intervals' : 'notes';
    fretboard.displayMode = mode;
    displayModeButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    setInputMode(form.inputMode === 'scale' ? 'scale' : 'chord');

    // 제목 및 마커·뮤트 줄 복원
    inputTitle.value = form.name;
    fretboard.title = form.name;
    fretboard.setMarkers(form.markers || [], {
      useFlats: Boolean(form.useFlats),
      selectRoot: true,
      mutedStrings: Array.isArray(form.mutedStrings) ? form.mutedStrings : []
    });

    // 검색 보이싱 바 숨김
    voicingBar.hidden = true;

    updateStatusBar();
    updateChordVerifier(false);
    fretboard.strumAll();

    showToast(`📚 <b>${escapeHtml(form.name)}</b> 코드 폼을 불러왔습니다!`, 'success');
  }

  function renderSavedForms() {
    savedFormsCount.textContent = String(savedForms.length);
    savedFormsGrid.innerHTML = '';

    if (savedForms.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'saved-empty-state';
      empty.innerHTML = '아직 저장된 코드 폼이 없습니다. 지판에 원하는 운지를 찍은 뒤 <strong>⭐ 현재 폼 저장</strong>을 눌러 나만의 코드북을 만들어 보세요!';
      savedFormsGrid.appendChild(empty);
      return;
    }

    for (const form of savedForms) {
      const card = document.createElement('article');
      card.className = 'saved-form-item';

      const top = document.createElement('div');
      top.className = 'saved-form-top';

      const titleWrap = document.createElement('div');
      const nameEl = document.createElement('div');
      nameEl.className = 'saved-form-name';
      nameEl.textContent = form.name;

      const tuningLabel = TUNING_PRESETS[form.tuningKey]?.name?.split(' ')[0] || '스탠다드';
      const metaEl = document.createElement('div');
      metaEl.className = 'saved-form-meta';
      metaEl.textContent = `${tuningLabel} · ${form.startFret}~${form.endFret}F${form.detectedSymbol ? ` · ${form.detectedSymbol}` : ''}`;

      titleWrap.appendChild(nameEl);
      titleWrap.appendChild(metaEl);

      const tabBadge = document.createElement('code');
      tabBadge.className = 'tab-code';
      tabBadge.textContent = form.tab || ChordEngine.getTabFromMarkers(form.markers || []);

      top.appendChild(titleWrap);
      top.appendChild(tabBadge);
      card.appendChild(top);

      // 구성음 칩
      const notesRow = document.createElement('div');
      notesRow.className = 'saved-form-notes';
      const tuningObj = TUNING_PRESETS[form.tuningKey] || TUNING_PRESETS.standard;
      const seenNotes = new Map();
      for (const m of (form.markers || [])) {
        const str = tuningObj.notes[m.stringIndex];
        if (!str) continue;
        const pc = (str.midi + m.fret) % 12;
        const noteName = ChordEngine.pcToName(pc, Boolean(form.useFlats));
        const prev = seenNotes.get(noteName);
        if (!prev || m.type === 'root') {
          seenNotes.set(noteName, m.type === 'root');
        }
      }
      for (const [noteName, isRoot] of seenNotes.entries()) {
        const chip = document.createElement('span');
        chip.className = `saved-note-chip${isRoot ? ' is-root' : ''}`;
        chip.textContent = isRoot ? `★ ${noteName}` : noteName;
        notesRow.appendChild(chip);
      }
      card.appendChild(notesRow);

      // 액션 버튼들
      const actions = document.createElement('div');
      actions.className = 'saved-form-actions';

      const btnLoad = document.createElement('button');
      btnLoad.type = 'button';
      btnLoad.className = 'btn btn-sm btn-load';
      btnLoad.textContent = '지판에 불러오기';
      btnLoad.addEventListener('click', () => applySavedFormToBoard(form));

      const btnPlay = document.createElement('button');
      btnPlay.type = 'button';
      btnPlay.className = 'btn btn-sm';
      btnPlay.title = '저장된 코드 소리 들어보기';
      btnPlay.textContent = '🎸';
      btnPlay.addEventListener('click', () => previewSavedFormAudio(form));

      const btnDelete = document.createElement('button');
      btnDelete.type = 'button';
      btnDelete.className = 'btn btn-sm btn-danger';
      btnDelete.title = '저장된 코드 폼 삭제';
      btnDelete.textContent = '🗑️';
      btnDelete.addEventListener('click', () => {
        savedForms = savedForms.filter(item => item.id !== form.id);
        persistSavedForms();
        renderSavedForms();
        showToast(`🗑️ <b>${escapeHtml(form.name)}</b> 코드 폼을 삭제했습니다.`);
      });

      actions.appendChild(btnLoad);
      actions.appendChild(btnPlay);
      actions.appendChild(btnDelete);
      card.appendChild(actions);

      savedFormsGrid.appendChild(card);
    }
  }

  function saveCurrentForm(preferredName = '') {
    if (fretboard.markers.size === 0) {
      showToast('⚠️ 저장할 음이 없습니다. 먼저 지판에 음을 찍어주세요.');
      return;
    }

    const verifiedSymbol = activeVerifiedCandidate?.symbol || currentVerification?.primary?.symbol || '';
    const finalName = (preferredName || '').trim()
      || (inputSaveFormName.value || '').trim()
      || (inputTitle.value || '').trim()
      || verifiedSymbol
      || '내 코드 폼';

    const state = fretboard.serializeState();
    const tab = ChordEngine.getTabFromMarkers(state.markers);

    const newForm = {
      id: `form_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: finalName,
      savedAt: Date.now(),
      tuningKey: state.tuningKey,
      startFret: state.startFret,
      endFret: state.endFret,
      displayMode: state.displayMode,
      inputMode: state.inputMode || 'chord',
      useFlats: state.useFlats,
      mutedStrings: state.mutedStrings || [],
      markers: state.markers,
      tab,
      detectedSymbol: verifiedSymbol
    };

    savedForms.unshift(newForm);
    persistSavedForms();
    renderSavedForms();
    inputSaveFormName.value = '';

    showToast(`⭐ <b>${escapeHtml(finalName)}</b> 코드 폼을 저장했습니다!`, 'success');
  }

  // 저장 폼 제출 이벤트
  saveFormForm.addEventListener('submit', (e) => {
    e.preventDefault();
    saveCurrentForm(inputSaveFormName.value);
  });

  // 빠른 저장 버튼들
  btnQuickSaveForm.addEventListener('click', () => saveCurrentForm());
  btnSaveSearchedVoicing.addEventListener('click', () => saveCurrentForm(inputTitle.value));
  btnSaveVerifiedForm.addEventListener('click', () => {
    const suggested = activeVerifiedCandidate?.symbol || inputTitle.value;
    saveCurrentForm(suggested);
  });

  // 검증기 액션 버튼들
  btnRunVerify.addEventListener('click', () => updateChordVerifier(true));

  btnApplyChordTitle.addEventListener('click', () => {
    if (!activeVerifiedCandidate) return;
    const label = `${activeVerifiedCandidate.symbol} (${activeVerifiedCandidate.krName})`;
    inputTitle.value = label;
    fretboard.title = label;
    showToast(`📝 다이어그램 제목을 <b>${escapeHtml(activeVerifiedCandidate.symbol)}</b>(으)로 적용했습니다.`, 'success');
  });

  btnAutoSetRoot.addEventListener('click', () => {
    if (!activeVerifiedCandidate) return;
    fretboard.setRootByPitchClass(activeVerifiedCandidate.rootPc);
    updateStatusBar();
    updateChordVerifier(false);
    showToast(`★ <b>${escapeHtml(activeVerifiedCandidate.rootName)}</b> 음을 루트음(Root)으로 지정했습니다.`, 'success');
  });

  // =========================================================================
  // 기존 지판 컨트롤 이벤트 바인딩
  // =========================================================================
  fretboard.onMarkerChange = () => {
    updateStatusBar();
    updateChordVerifier(false);
  };

  // 제목 입력
  inputTitle.addEventListener('input', (e) => {
    fretboard.title = e.target.value.trim();
  });

  // 튜닝 변경
  selectTuning.addEventListener('change', (e) => {
    fretboard.currentTuningKey = e.target.value;
    if (!voicingBar.hidden && searchState.parsedChord) {
      const voicings = ChordEngine.findVoicings(searchState.parsedChord, fretboard.tuning, 8);
      if (voicings.length > 0) {
        searchState.voicings = voicings;
        applySearchVoicing(0, false);
        showToast(`기타 튜닝이 <b>${escapeHtml(TUNING_PRESETS[e.target.value].name)}</b>(으)로 변경되어 보이싱을 다시 계산했습니다.`);
        return;
      }
    }
    voicingBar.hidden = true;
    fretboard.clearAllMarkers();
    updateStatusBar();
    updateChordVerifier(false);
    showToast(`기타 튜닝이 <b>${escapeHtml(TUNING_PRESETS[e.target.value].name)}</b>(으)로 변경되었습니다.`);
  });

  // 프렛 선택 옵션 동적 생성
  for (let i = 0; i <= 23; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = i === 0 ? '0(Nut)' : `${i}`;
    selectStartFret.appendChild(opt);
  }

  for (let i = 1; i <= 24; i++) {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = `${i}`;
    if (i === 15) opt.selected = true;
    selectEndFret.appendChild(opt);
  }

  // 프렛 프리셋 변경 이벤트
  selectFretPreset.addEventListener('change', (e) => {
    const val = e.target.value;
    if (val === 'custom') return;

    const [startStr, endStr] = val.split('_');
    const start = parseInt(startStr, 10);
    const end = parseInt(endStr, 10);

    selectStartFret.value = start;
    selectEndFret.value = end;

    fretboard.setFretRange(start, end);
    showToast(`프렛 구간이 <b>${start} ~ ${end}프렛</b>으로 설정되었습니다.`);
  });

  // 시작 프렛 직접 변경
  selectStartFret.addEventListener('change', (e) => {
    let start = parseInt(e.target.value, 10);
    let end = parseInt(selectEndFret.value, 10);

    if (start >= end) {
      end = Math.min(24, start + 1);
      selectEndFret.value = end;
    }

    selectFretPreset.value = 'custom';
    fretboard.setFretRange(start, end);
    showToast(`프렛 구간이 <b>${start} ~ ${end}프렛</b>으로 변경되었습니다.`);
  });

  // 종료 프렛 직접 변경
  selectEndFret.addEventListener('change', (e) => {
    let start = parseInt(selectStartFret.value, 10);
    let end = parseInt(e.target.value, 10);

    if (end <= start) {
      start = Math.max(0, end - 1);
      selectStartFret.value = start;
    }

    selectFretPreset.value = 'custom';
    fretboard.setFretRange(start, end);
    showToast(`프렛 구간이 <b>${start} ~ ${end}프렛</b>으로 변경되었습니다.`);
  });

  // 표시 모드 전환 헬퍼 (음명, 도수)
  function setDisplayMode(mode) {
    fretboard.displayMode = mode;
    displayModeButtons.forEach(b => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
    fretboard.render();
  }

  displayModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      setDisplayMode(btn.dataset.mode);
    });
  });

  // 입력 모드 전환 (코드 1음 / 스케일 다중 음)
  inputModeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.inputMode;
      setInputMode(mode);
      if (mode === 'scale') {
        showToast('🎼 <b>스케일(다중 음) 모드</b> — 한 줄에 여러 프렛을 자유롭게 찍을 수 있습니다.');
      } else {
        showToast('🎸 <b>코드(1음) 모드</b> — 한 줄당 1개 음만 유지됩니다.');
      }
    });
  });

  // 지판 배경 스케일 가이드 토글
  if (btnScaleGuideToggle) {
    btnScaleGuideToggle.addEventListener('click', () => {
      pianoState.showScaleGuide = !pianoState.showScaleGuide;
      syncScaleGuideOverlay();
      const info = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
      if (pianoState.showScaleGuide) {
        showToast(`🎹 지판 배경에 <b>${escapeHtml(info.title)}</b> 스케일 가이드를 표시합니다!`, 'success');
      } else {
        showToast('스케일 가이드를 숨겼습니다.');
      }
    });
  }

  // 초기화 버튼
  btnClearAll.addEventListener('click', () => {
    if (fretboard.markers.size === 0 && fretboard.mutedStrings.size === 0) return;
    voicingBar.hidden = true;
    fretboard.clearAllMarkers();
    updateStatusBar();
    updateChordVerifier(false);
    showToast('지판의 모든 음과 ✕ 뮤트 표시가 초기화되었습니다.');
  });

  // 스트럼 연주
  btnStrum.addEventListener('click', () => {
    if (fretboard.markers.size === 0) {
      showToast('⚠️ 지판을 클릭하여 연주할 음을 먼저 찍어주세요.');
      return;
    }
    fretboard.strumAll();
    btnStrum.classList.add('btn-active');
    setTimeout(() => btnStrum.classList.remove('btn-active'), 400);
  });

  // 기타 톤(픽업/앰프) 선택
  if (selectGuitarTone && window.guitarAudio) {
    selectGuitarTone.value = window.guitarAudio.toneKey || 'fenderNeck';
    selectGuitarTone.addEventListener('change', (e) => {
      const nextTone = e.target.value;
      window.guitarAudio.setTone(nextTone);
      const toneLabel = window.GUITAR_TONE_PRESETS?.[nextTone]?.name || nextTone;
      showToast(`🎚️ 기타 음색을 <b>${escapeHtml(toneLabel)}</b>(으)로 변경했습니다.`, 'success');
      if (fretboard.markers.size > 0) {
        fretboard.strumAll();
      }
    });
  }

  // 스트럼 음량 & 속도 슬라이더 (오른쪽 = 빠름 / 왼쪽 = 느린 아르페지오)
  function formatStrumSpeedLabel(ms) {
    if (ms <= 24) return `빠름 (${ms}ms)`;
    if (ms <= 62) return `보통 (${ms}ms)`;
    if (ms <= 105) return `느림 (${ms}ms)`;
    return `아르페지오 (${ms}ms)`;
  }

  if (rangeAudioVolume && window.guitarAudio) {
    const initVolPct = Math.round((window.guitarAudio.volume ?? 0.78) * 100);
    rangeAudioVolume.value = String(initVolPct);
    if (labelAudioVolume) labelAudioVolume.textContent = `${initVolPct}%`;

    rangeAudioVolume.addEventListener('input', (e) => {
      const pct = parseInt(e.target.value, 10) || 78;
      window.guitarAudio.setVolume(pct / 100);
      if (labelAudioVolume) labelAudioVolume.textContent = `${pct}%`;
    });

    rangeAudioVolume.addEventListener('change', () => {
      if (!window.guitarAudio.isMuted && fretboard.markers.size > 0) {
        fretboard.strumAll();
      }
    });
  }

  if (rangeStrumSpeed && window.guitarAudio) {
    const initMs = window.guitarAudio.strumIntervalMs || 44;
    // 슬라이더 값(10..150)을 반전해 오른쪽이 빠름(10ms), 왼쪽이 느림(150ms)이 되도록 매핑
    rangeStrumSpeed.value = String(Math.max(10, Math.min(150, 160 - initMs)));
    if (labelStrumSpeed) labelStrumSpeed.textContent = formatStrumSpeedLabel(initMs);

    rangeStrumSpeed.addEventListener('input', (e) => {
      const sliderVal = parseInt(e.target.value, 10) || 116;
      const ms = Math.max(10, Math.min(150, 160 - sliderVal));
      window.guitarAudio.setStrumIntervalMs(ms);
      if (labelStrumSpeed) labelStrumSpeed.textContent = formatStrumSpeedLabel(ms);
    });

    rangeStrumSpeed.addEventListener('change', () => {
      if (!window.guitarAudio.isMuted && fretboard.markers.size > 0) {
        fretboard.strumAll();
      }
    });
  }

  if (btnPreviewStrum) {
    btnPreviewStrum.addEventListener('click', () => {
      if (fretboard.markers.size === 0) {
        showToast('⚠️ 지판을 클릭하여 연주할 음을 먼저 찍어주세요.');
        return;
      }
      fretboard.strumAll();
      btnPreviewStrum.classList.add('btn-active');
      setTimeout(() => btnPreviewStrum.classList.remove('btn-active'), 400);
    });
  }

  // 사운드 토글
  btnMuteToggle.addEventListener('click', () => {
    if (window.guitarAudio) {
      const isMuted = window.guitarAudio.toggleMute();
      if (isMuted) {
        btnMuteToggle.innerHTML = `<span>🔇</span> 사운드 OFF`;
        btnMuteToggle.classList.add('btn-danger');
        showToast('사운드가 꺼졌습니다.');
      } else {
        btnMuteToggle.innerHTML = `<span>🔊</span> 사운드 ON`;
        btnMuteToggle.classList.remove('btn-danger');
        showToast('사운드가 켜졌습니다.');
      }
    }
  });

  // 클립보드로 복사
  btnCopyClipboard.addEventListener('click', async () => {
    try {
      btnCopyClipboard.disabled = true;
      btnCopyClipboard.innerHTML = `<span>⏳</span> 생성 중...`;

      await fretboard.copyImageToClipboard();

      showToast('📸 <b>클립보드에 이미지가 복사되었습니다!</b><br>노션, 블로그, 카톡 등에 바로 붙여넣기(Cmd/Ctrl+V) 하세요.', 'success');
    } catch (err) {
      console.error(err);
      showToast('⚠️ 클립보드 복사에 실패했습니다. 이미지 저장 버튼을 이용해주세요.');
    } finally {
      btnCopyClipboard.disabled = false;
      btnCopyClipboard.innerHTML = `<span>📋</span> 클립보드 복사`;
    }
  });

  // 이미지 다운로드
  btnDownloadImage.addEventListener('click', () => {
    try {
      fretboard.downloadImage();
      showToast('💾 <b>지판 다이어그램 이미지가 다운로드되었습니다.</b>', 'success');
    } catch (err) {
      console.error(err);
      showToast('⚠️ 이미지 다운로드 중 오류가 발생했습니다.');
    }
  });

  // 키보드 단축키
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) {
      return;
    }

    if (e.code === 'Space') {
      e.preventDefault();
      btnStrum.click();
    } else if (e.key === 'Escape') {
      fretboard.selectedMarkerKey = null;
      fretboard.render();
    } else if ((e.metaKey || e.ctrlKey) && e.key === 'c') {
      e.preventDefault();
      btnCopyClipboard.click();
    }
  });

  // =========================================================================
  // 기능 5: URL 딥링크 (?chord=, ?scale=, ?frets=, ?notes=) & 공유 링크 생성
  // (Gemini Gem 등 외부 AI가 특정 코드·스케일·운지를 바로 여는 링크 생성 지원)
  // =========================================================================
  const SCALE_ID_ALIASES = {
    major: 'major',
    ionian: 'major',
    maj: 'major',
    minor: 'minor',
    natural_minor: 'minor',
    naturalminor: 'minor',
    aeolian: 'minor',
    min: 'minor',
    harmonic_minor: 'harmonic_minor',
    harmonicminor: 'harmonic_minor',
    melodic_minor: 'melodic_minor',
    melodicminor: 'melodic_minor',
    major_pentatonic: 'major_pentatonic',
    majorpentatonic: 'major_pentatonic',
    pentatonic_major: 'major_pentatonic',
    maj_pentatonic: 'major_pentatonic',
    minor_pentatonic: 'minor_pentatonic',
    minorpentatonic: 'minor_pentatonic',
    pentatonic_minor: 'minor_pentatonic',
    min_pentatonic: 'minor_pentatonic',
    pentatonic: 'minor_pentatonic',
    blues: 'blues',
    minor_blues: 'blues',
    blues_minor: 'blues',
    dorian: 'dorian',
    mixolydian: 'mixolydian',
    lydian: 'lydian',
    phrygian: 'phrygian'
  };

  const TUNING_ALIASES = {
    standard: 'standard',
    std: 'standard',
    eadgbe: 'standard',
    dropd: 'dropD',
    drop_d: 'dropD',
    'drop-d': 'dropD',
    dadgad: 'dadgad',
    halfstepdown: 'halfStepDown',
    half_step_down: 'halfStepDown',
    'half-step-down': 'halfStepDown',
    eb: 'halfStepDown',
    flat: 'halfStepDown'
  };

  const ROOT_NOTE_PC_MAP = {
    c: 0, 'b#': 0,
    'c#': 1, db: 1,
    d: 2,
    'd#': 3, eb: 3,
    e: 4, fb: 4,
    f: 5, 'e#': 5,
    'f#': 6, gb: 6,
    g: 7,
    'g#': 8, ab: 8,
    a: 9,
    'a#': 10, bb: 10,
    b: 11, cb: 11
  };

  function normalizeSharpToken(str) {
    return String(str || '')
      .trim()
      .replace(/♯/g, '#')
      .replace(/♭/g, 'b')
      .replace(/sharp/gi, '#');
  }

  function parsePitchClassParam(raw) {
    if (raw === null || raw === undefined || raw === '') return null;
    const trimmed = normalizeSharpToken(raw);
    if (/^\d+$/.test(trimmed)) {
      const n = parseInt(trimmed, 10);
      if (n >= 0 && n <= 11) return { pc: n, preferFlats: false };
    }
    const low = trimmed.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(ROOT_NOTE_PC_MAP, low)) {
      return { pc: ROOT_NOTE_PC_MAP[low], preferFlats: low.includes('b') && low !== 'b' };
    }
    return null;
  }

  function normalizeScaleIdParam(raw) {
    if (!raw) return null;
    const key = String(raw).trim().toLowerCase().replace(/[\s-]+/g, '_');
    return SCALE_ID_ALIASES[key] || null;
  }

  function normalizeTuningParam(raw) {
    if (!raw) return null;
    const key = String(raw).trim().toLowerCase().replace(/\s+/g, '');
    return TUNING_ALIASES[key] || null;
  }

  function plotScaleOnFretboard(rootPc, scaleId, { showToastFeedback = false } = {}) {
    if (!ChordEngine) return null;
    const info = ChordEngine.getScaleInfo(rootPc, scaleId);
    const scaleMarkers = [];
    const startF = fretboard.startFret;
    const endF = fretboard.endFret;

    for (let str = 0; str < 6; str++) {
      for (let f = startF; f <= endF; f++) {
        const noteInfo = fretboard.getNoteInfo(str, f);
        if (!noteInfo) continue;
        const pc = noteInfo.midi % 12;
        const scaleNote = info.pcMap.get(pc);
        if (scaleNote) {
          scaleMarkers.push({
            stringIndex: str,
            fret: f,
            type: scaleNote.isRoot ? 'root' : 'normal',
            customText: '',
            color: null
          });
        }
      }
    }

    voicingBar.hidden = true;
    setInputMode('scale');
    fretboard.setMarkers(scaleMarkers, {
      useFlats: info.preferFlats,
      selectRoot: false
    });

    const title = `${info.fullTitle} (${startF}~${endF}F)`;
    inputTitle.value = title;
    fretboard.title = title;

    updateStatusBar();
    updateChordVerifier(false);
    renderPianoKeyboard();
    if (showToastFeedback) {
      showToast(`🎹 <b>${escapeHtml(info.title)}</b> 구성음을 기타 지판(${startF}~${endF}프렛)에 표시했습니다!`, 'success');
    }
    return info;
  }

  function applyUrlParamsOnLoad() {
    let rawSearch = window.location.search || '';
    const rawHash = window.location.hash || '';
    if (rawSearch && rawHash.startsWith('#') && /[=/?][A-Ga-g]$/.test(rawSearch)) {
      // LLM 등이 '#'을 %23으로 인코딩하지 않고 (?chord=F#m7b5, ?chord=D/F#&voicing=1 등) 넘긴 경우 자동 복구
      rawSearch = rawSearch + '%23' + rawHash.slice(1);
    } else if (!rawSearch && rawHash && rawHash.includes('=')) {
      rawSearch = '?' + rawHash.replace(/^#+\??/, '');
    }
    const params = new URLSearchParams(rawSearch);
    const getParam = (...keys) => {
      for (const k of keys) {
        const v = params.get(k);
        if (v !== null && v.trim() !== '') return v.trim();
      }
      return '';
    };

    const tuningParam = getParam('tuning');
    const startParam = getParam('start', 'from');
    const endParam = getParam('end', 'to');
    const displayParam = getParam('display');
    const flatsParam = getParam('flats');
    const titleParam = getParam('title');

    const chordParam = getParam('chord', 'c');
    const voicingParam = getParam('voicing', 'pos', 'v');
    const fretsParam = getParam('frets', 'tab', 'fingering');
    const notesParam = getParam('notes', 'markers');
    const scaleParam = getParam('scale', 's');
    const rootParam = getParam('root', 'key', 'r');
    const guideParam = getParam('guide');
    const cardParam = getParam('card', 'embed', 'clean', 'minimal');
    const isCardMode = cardParam === '1' || cardParam.toLowerCase() === 'true';

    const hasAnyContentParam = Boolean(chordParam || fretsParam || notesParam || scaleParam);
    const hasAnyViewParam = Boolean(tuningParam || startParam || endParam || displayParam || titleParam || isCardMode);
    if (!hasAnyContentParam && !hasAnyViewParam) {
      return false;
    }

    // 1) 튜닝 / 프렛 범위 / 표시 모드 선적용
    const normTuning = normalizeTuningParam(tuningParam);
    if (normTuning && TUNING_PRESETS[normTuning]) {
      fretboard.currentTuningKey = normTuning;
      selectTuning.value = normTuning;
    }

    if (startParam || endParam) {
      let s = startParam ? parseInt(startParam, 10) : fretboard.startFret;
      let e = endParam ? parseInt(endParam, 10) : fretboard.endFret;
      if (Number.isFinite(s) && Number.isFinite(e)) {
        s = Math.max(0, Math.min(23, s));
        e = Math.max(s + 1, Math.min(24, e));
        fretboard.setFretRange(s, e);
        syncFretRangeUI(s, e);
      }
    }

    if (displayParam) {
      const lowDisp = displayParam.toLowerCase();
      if (lowDisp === 'intervals' || lowDisp === 'interval' || lowDisp === 'degrees' || lowDisp === 'degree') {
        setDisplayMode('intervals');
      } else if (lowDisp === 'notes' || lowDisp === 'note') {
        setDisplayMode('notes');
      }
    }

    const explicitFlats = flatsParam
      ? (flatsParam === '1' || flatsParam.toLowerCase() === 'true')
      : null;

    const parsedRoot = parsePitchClassParam(rootParam);
    const normScaleId = normalizeScaleIdParam(scaleParam);
    let contentApplied = false;

    // 2) 코드 검색 모드 (?chord=Am7&voicing=2)
    if (chordParam && ChordEngine) {
      const cleanChord = normalizeSharpToken(chordParam);
      const parsed = ChordEngine.parseChordQuery(cleanChord);
      if (parsed) {
        const voicings = ChordEngine.findVoicings(parsed, fretboard.tuning, 8);
        if (voicings.length > 0) {
          searchState = { parsedChord: parsed, voicings, currentIndex: 0 };
          inputChordSearch.value = parsed.displayName;
          hideSuggestions();
          const requestedPos = parseInt(voicingParam, 10);
          const idx = Number.isFinite(requestedPos) && requestedPos >= 1
            ? Math.min(voicings.length - 1, requestedPos - 1)
            : 0;
          applySearchVoicing(idx, false);
          contentApplied = true;
        }
      }
    }

    // 3) 6번줄→1번줄 커스텀 운지 모드 (?frets=x,3,2,0,1,0 또는 5/8 다중음)
    if (!contentApplied && fretsParam) {
      const rawTokens = fretsParam.split(/[\s,\-]+/).filter(Boolean);
      if (rawTokens.length === 6) {
        const markers = [];
        const mutedStrings = [];
        let hasMultiPerString = false;

        for (let i = 0; i < 6; i++) {
          const stringIndex = 5 - i; // 0번째 토큰 = 6번줄(index 5)
          const tok = rawTokens[i].trim().toLowerCase();
          if (tok === 'x' || tok === '-1' || tok === 'm' || tok === 'none') {
            mutedStrings.push(stringIndex);
            continue;
          }
          const subFrets = tok.split('/').filter(Boolean);
          if (subFrets.length > 1) hasMultiPerString = true;
          for (const sf of subFrets) {
            const fNum = parseInt(sf, 10);
            if (Number.isFinite(fNum) && fNum >= 0 && fNum <= 24) {
              markers.push({
                stringIndex,
                fret: fNum,
                type: 'normal',
                customText: '',
                color: null
              });
            }
          }
        }

        if (markers.length > 0) {
          voicingBar.hidden = true;
          setInputMode(hasMultiPerString ? 'scale' : 'chord');
          ensureFretsVisible(markers);
          fretboard.setMarkers(markers, {
            useFlats: explicitFlats !== null ? explicitFlats : Boolean(parsedRoot?.preferFlats),
            selectRoot: false,
            mutedStrings
          });

          if (parsedRoot) {
            fretboard.setRootByPitchClass(parsedRoot.pc);
          } else if (ChordEngine) {
            const verifyRes = ChordEngine.verifyChord(Array.from(fretboard.markers.values()));
            if (verifyRes?.primary) {
              fretboard.setRootByPitchClass(verifyRes.primary.rootPc);
              if (!titleParam) {
                const autoTitle = `${verifyRes.primary.symbol} (${verifyRes.primary.krName})`;
                inputTitle.value = autoTitle;
                fretboard.title = autoTitle;
              }
            }
          }

          if (!titleParam && !fretboard.title) {
            const fallbackTitle = `TAB ${rawTokens.join(' ')}`;
            inputTitle.value = fallbackTitle;
            fretboard.title = fallbackTitle;
          }
          contentApplied = true;
        }
      }
    }

    // 4) 임의 줄:프렛 마커 모드 (?notes=6:5:r,6:8,5:5,5:7 — 줄번호 1=1번줄 ~ 6=6번줄)
    if (!contentApplied && notesParam) {
      const tokens = notesParam.split(/[\s,;]+/).filter(Boolean);
      const markers = [];
      for (const tok of tokens) {
        const parts = tok.split(':');
        if (parts.length < 2) continue;
        const strNum = parseInt(parts[0], 10);
        const fretNum = parseInt(parts[1], 10);
        const isRootFlag = parts[2] && parts[2].toLowerCase().startsWith('r');
        if (strNum >= 1 && strNum <= 6 && Number.isFinite(fretNum) && fretNum >= 0 && fretNum <= 24) {
          markers.push({
            stringIndex: strNum - 1,
            fret: fretNum,
            type: isRootFlag ? 'root' : 'normal',
            customText: '',
            color: null
          });
        }
      }

      if (markers.length > 0) {
        voicingBar.hidden = true;
        setInputMode('scale');
        ensureFretsVisible(markers);
        fretboard.setMarkers(markers, {
          useFlats: explicitFlats !== null ? explicitFlats : Boolean(parsedRoot?.preferFlats),
          selectRoot: true
        });
        if (parsedRoot && !markers.some(m => m.type === 'root')) {
          fretboard.setRootByPitchClass(parsedRoot.pc);
        }
        contentApplied = true;
      }
    }

    // 5) 스케일 & 스케일 가이드 적용 (?scale=minor_pentatonic&root=A)
    if (normScaleId && ChordEngine) {
      const targetRootPc = parsedRoot
        ? parsedRoot.pc
        : (searchState.parsedChord ? searchState.parsedChord.rootPc : pianoState.rootPc);

      pianoState.rootPc = targetRootPc;
      pianoState.scaleId = normScaleId;
      if (selectPianoScale) selectPianoScale.value = normScaleId;

      const guideLower = guideParam.toLowerCase();
      if (!contentApplied && guideLower !== 'only') {
        plotScaleOnFretboard(targetRootPc, normScaleId, { showToastFeedback: false });
        pianoState.showScaleGuide = guideLower !== '0' && guideLower !== 'false';
        contentApplied = true;
      } else {
        // 코드/운지 위에 배경 스케일 가이드 오버레이 동시 표시
        pianoState.showScaleGuide = guideLower !== '0' && guideLower !== 'false';
      }
      renderPianoKeyboard();
      syncScaleGuideOverlay();
    } else if (guideParam === '1' || guideParam.toLowerCase() === 'true') {
      if (parsedRoot) pianoState.rootPc = parsedRoot.pc;
      pianoState.showScaleGuide = true;
      renderPianoKeyboard();
      syncScaleGuideOverlay();
    }

    if (!contentApplied) {
      fretboard.loadPreset('c_major_chord');
    }

    if (explicitFlats !== null) {
      fretboard.useFlats = explicitFlats;
      fretboard.render();
    }

    if (titleParam) {
      inputTitle.value = titleParam;
      fretboard.title = titleParam;
    }

    updateStatusBar();
    updateChordVerifier(false);

    if (isCardMode) {
      document.body.classList.add('card-mode');
      if (cardModeHeader) cardModeHeader.hidden = false;
      if (cardModeTitle) cardModeTitle.textContent = inputTitle.value || fretboard.title || '기타 지판 다이어그램';
      if (cardModeTab && ChordEngine) {
        const tabStr = ChordEngine.getTabFromMarkers(Array.from(fretboard.markers.values()));
        cardModeTab.textContent = `TAB: ${tabStr}`;
      }
      if (cardModeExtra) {
        const extraParts = [];
        if (fretboard.currentTuningKey !== 'standard' && TUNING_PRESETS[fretboard.currentTuningKey]) {
          extraParts.push(TUNING_PRESETS[fretboard.currentTuningKey].name);
        }
        if (fretboard.displayMode === 'intervals') extraParts.push('도수(Interval)');
        if (pianoState.showScaleGuide && ChordEngine) {
          const scInfo = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
          extraParts.push(`가이드: ${scInfo.title}`);
        }
        if (extraParts.length > 0) {
          cardModeExtra.textContent = extraParts.join(' · ');
          cardModeExtra.hidden = false;
        } else {
          cardModeExtra.hidden = true;
        }
      }
      fretboard.render();
      return true;
    }

    if (hasAnyContentParam) {
      const label = inputTitle.value || '공유된 지판';
      showToast(`🔗 링크에서 <b>${escapeHtml(label)}</b> 설정을 바로 불러왔습니다!`, 'success');
    }
    return true;
  }

  function buildShareableUrl() {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    const params = url.searchParams;
    const state = fretboard.serializeState();

    if (state.tuningKey && state.tuningKey !== 'standard') {
      params.set('tuning', state.tuningKey);
    }

    const usingSearchedChord = !voicingBar.hidden && searchState.parsedChord && searchState.voicings.length > 0;
    if (usingSearchedChord) {
      params.set('chord', searchState.parsedChord.displayName);
      if (searchState.currentIndex > 0) {
        params.set('voicing', String(searchState.currentIndex + 1));
      }
    } else if (state.markers.length > 0) {
      const byStr = [[], [], [], [], [], []];
      for (const m of state.markers) {
        if (m.stringIndex >= 0 && m.stringIndex <= 5) byStr[m.stringIndex].push(m);
      }
      const isMulti = state.inputMode === 'scale' || byStr.some(arr => arr.length > 1);

      if (isMulti) {
        const noteTokens = state.markers
          .slice()
          .sort((a, b) => b.stringIndex - a.stringIndex || a.fret - b.fret)
          .map(m => `${m.stringIndex + 1}:${m.fret}${m.type === 'root' ? ':r' : ''}`);
        params.set('notes', noteTokens.join(','));
      } else {
        const fretTokens = [];
        for (let s = 5; s >= 0; s--) {
          if (byStr[s].length === 0) fretTokens.push('x');
          else fretTokens.push(String(byStr[s][0].fret));
        }
        params.set('frets', fretTokens.join(','));
        const rootMarker = state.markers.find(m => m.type === 'root');
        if (rootMarker) {
          const rInfo = fretboard.getNoteInfo(rootMarker.stringIndex, rootMarker.fret);
          if (rInfo?.noteName) params.set('root', rInfo.noteName);
        }
      }

      if (state.title) params.set('title', state.title);
    }

    if (state.startFret !== 0 || state.endFret !== 15) {
      params.set('start', String(state.startFret));
      params.set('end', String(state.endFret));
    }

    if (state.displayMode && state.displayMode !== 'notes') {
      params.set('display', state.displayMode);
    }

    if (pianoState.showScaleGuide && ChordEngine) {
      const scInfo = ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId);
      params.set('scale', pianoState.scaleId);
      if (!params.has('root')) params.set('root', scInfo.rootName);
      params.set('guide', '1');
    }

    return url.toString();
  }

  if (btnCopyShareLink) {
    btnCopyShareLink.addEventListener('click', async () => {
      const shareUrl = buildShareableUrl();
      try {
        await navigator.clipboard.writeText(shareUrl);
        showToast('🔗 <b>현재 지판 공유 링크를 복사했습니다!</b><br>Gemini나 카톡·노션에 붙여넣으면 똑같은 지판이 바로 열립니다.', 'success');
      } catch {
        window.prompt('아래 링크를 복사해 공유하세요:', shareUrl);
      }
    });
  }

  // =========================================================================
  // 기능 6: 내장 ✨ AI 기타 코치 (Cloudflare Worker Gemini 프록시 + 지판 자동 제어)
  // =========================================================================
  const AI_COACH_API_URL = 'https://yt-notion-pwa.ifyshine.workers.dev/api/guitar/coach';
  const AI_COACH_PASSCODE_KEY = 'guitar_ai_coach_passcode_v1';

  let aiCoachHistory = [];
  let aiCoachCurrentPresets = [];
  let aiCoachActivePresetIdx = -1;
  let aiProgressionTimers = [];
  let aiCoachBusy = false;

  function getAiPasscode() {
    try {
      return localStorage.getItem(AI_COACH_PASSCODE_KEY) || '';
    } catch {
      return '';
    }
  }

  function saveAiPasscode(val) {
    try {
      localStorage.setItem(AI_COACH_PASSCODE_KEY, val);
    } catch {}
  }

  function stopAiProgressionPlayback() {
    aiProgressionTimers.forEach(t => clearTimeout(t));
    aiProgressionTimers = [];
    if (btnAiPlayProgression) {
      btnAiPlayProgression.classList.remove('is-playing');
      btnAiPlayProgression.innerHTML = '<span>▶</span> 순서대로 들어보기';
    }
  }

  function applyAiCoachPreset(preset, { playAudio = true } = {}) {
    if (!preset) return;

    // 1) 프렛 범위 및 표시 모드
    if (
      Number.isFinite(preset.startFret) &&
      Number.isFinite(preset.endFret) &&
      preset.endFret > preset.startFret
    ) {
      fretboard.setFretRange(preset.startFret, preset.endFret);
      syncFretRangeUI(preset.startFret, preset.endFret);
    }

    if (preset.display === 'intervals' || preset.display === 'notes') {
      setDisplayMode(preset.display);
    }

    const parsedRoot = parsePitchClassParam(preset.root);
    let applied = false;

    // 2) 모드별 지판 그리기
    if (preset.mode === 'chord' && preset.chord && ChordEngine) {
      const parsed = ChordEngine.parseChordQuery(normalizeSharpToken(preset.chord));
      if (parsed) {
        const voicings = ChordEngine.findVoicings(parsed, fretboard.tuning, 8);
        if (voicings.length > 0) {
          searchState = { parsedChord: parsed, voicings, currentIndex: 0 };
          inputChordSearch.value = parsed.displayName;
          hideSuggestions();
          const idx = Math.max(0, Math.min(voicings.length - 1, (preset.voicing || 1) - 1));
          applySearchVoicing(idx, playAudio);
          applied = true;
        }
      }
    } else if (preset.mode === 'frets' && Array.isArray(preset.frets) && preset.frets.length === 6) {
      const markers = [];
      const mutedStrings = [];
      for (let i = 0; i < 6; i++) {
        const stringIndex = 5 - i;
        const tok = String(preset.frets[i] ?? 'x').trim().toLowerCase();
        if (tok === 'x' || tok === '-1' || tok === 'm' || tok === '') {
          mutedStrings.push(stringIndex);
          continue;
        }
        const fNum = parseInt(tok, 10);
        if (Number.isFinite(fNum) && fNum >= 0 && fNum <= 24) {
          markers.push({ stringIndex, fret: fNum, type: 'normal', customText: '', color: null });
        }
      }
      if (markers.length > 0) {
        voicingBar.hidden = true;
        setInputMode('chord');
        ensureFretsVisible(markers);
        fretboard.setMarkers(markers, {
          useFlats: Boolean(parsedRoot?.preferFlats),
          selectRoot: false,
          mutedStrings
        });
        if (parsedRoot) {
          fretboard.setRootByPitchClass(parsedRoot.pc);
        } else if (ChordEngine) {
          const v = ChordEngine.verifyChord(Array.from(fretboard.markers.values()));
          if (v?.primary) fretboard.setRootByPitchClass(v.primary.rootPc);
        }
        if (playAudio) fretboard.strumAll();
        applied = true;
      }
    } else if (preset.mode === 'notes' && Array.isArray(preset.notes) && preset.notes.length > 0) {
      const markers = preset.notes
        .filter(n => n.string >= 1 && n.string <= 6 && n.fret >= 0 && n.fret <= 24)
        .map(n => ({
          stringIndex: n.string - 1,
          fret: n.fret,
          type: n.root ? 'root' : 'normal',
          customText: '',
          color: null
        }));
      if (markers.length > 0) {
        voicingBar.hidden = true;
        setInputMode('scale');
        ensureFretsVisible(markers);
        fretboard.setMarkers(markers, {
          useFlats: Boolean(parsedRoot?.preferFlats),
          selectRoot: true
        });
        if (parsedRoot && !markers.some(m => m.type === 'root')) {
          fretboard.setRootByPitchClass(parsedRoot.pc);
        }
        if (playAudio) fretboard.strumAll();
        applied = true;
      }
    } else if (preset.mode === 'scale' && preset.scale && ChordEngine) {
      const normSc = normalizeScaleIdParam(preset.scale);
      if (normSc) {
        const rootPc = parsedRoot ? parsedRoot.pc : pianoState.rootPc;
        pianoState.rootPc = rootPc;
        pianoState.scaleId = normSc;
        if (selectPianoScale) selectPianoScale.value = normSc;
        plotScaleOnFretboard(rootPc, normSc, { showToastFeedback: false });
        pianoState.showScaleGuide = true;
        syncScaleGuideOverlay();
        applied = true;
      }
    }

    // 3) 코드/운지 위 배경 스케일 가이드 동시 표시
    if (applied && preset.mode !== 'scale') {
      const guideSc = normalizeScaleIdParam(preset.scale);
      if (guideSc && preset.guide && ChordEngine) {
        const guideRoot = parsePitchClassParam(preset.scaleRoot || preset.root);
        if (guideRoot) pianoState.rootPc = guideRoot.pc;
        pianoState.scaleId = guideSc;
        if (selectPianoScale) selectPianoScale.value = guideSc;
        pianoState.showScaleGuide = true;
        renderPianoKeyboard();
        syncScaleGuideOverlay();
      }
    }

    if (preset.title) {
      inputTitle.value = preset.title;
      fretboard.title = preset.title;
    }

    updateStatusBar();
    updateChordVerifier(false);
  }

  function renderAiCoachPresets(presets) {
    if (!aiCoachPresets) return;
    aiCoachPresets.innerHTML = '';

    const modeTagMap = {
      chord: '코드',
      frets: '커스텀 운지',
      scale: '스케일',
      notes: '릭 · 패턴'
    };

    presets.forEach((preset, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ai-preset-btn${idx === aiCoachActivePresetIdx ? ' is-active' : ''}`;

      const top = document.createElement('div');
      top.className = 'ai-preset-top';

      const labelEl = document.createElement('span');
      labelEl.className = 'ai-preset-label';
      labelEl.textContent = preset.label || preset.title;

      const tagEl = document.createElement('span');
      tagEl.className = 'ai-preset-tag';
      tagEl.textContent = modeTagMap[preset.mode] || '지판';

      top.appendChild(labelEl);
      top.appendChild(tagEl);
      btn.appendChild(top);

      if (preset.mode === 'frets' && Array.isArray(preset.frets)) {
        const tabEl = document.createElement('code');
        tabEl.className = 'ai-preset-tab';
        tabEl.textContent = `TAB: ${preset.frets.join(' ')}`;
        btn.appendChild(tabEl);
      } else if (preset.mode === 'chord' && preset.chord) {
        const tabEl = document.createElement('code');
        tabEl.className = 'ai-preset-tab';
        tabEl.textContent = `${preset.chord}${preset.voicing > 1 ? ` (폼 #${preset.voicing})` : ''}`;
        btn.appendChild(tabEl);
      } else if (preset.mode === 'scale' && preset.scale) {
        const tabEl = document.createElement('code');
        tabEl.className = 'ai-preset-tab';
        tabEl.textContent = `${preset.root || ''} ${preset.scale}`;
        btn.appendChild(tabEl);
      }

      if (preset.description) {
        const descEl = document.createElement('div');
        descEl.className = 'ai-preset-desc';
        descEl.textContent = preset.description;
        btn.appendChild(descEl);
      }

      btn.addEventListener('click', () => {
        stopAiProgressionPlayback();
        aiCoachActivePresetIdx = idx;
        applyAiCoachPreset(preset, { playAudio: true });
        aiCoachPresets.querySelectorAll('.ai-preset-btn').forEach((el, i) => {
          el.classList.toggle('is-active', i === idx);
        });
        showToast(`✨ <b>${escapeHtml(preset.label || preset.title)}</b> 지판에 적용했습니다!`, 'success');
      });

      aiCoachPresets.appendChild(btn);
    });

    if (btnAiPlayProgression) {
      btnAiPlayProgression.hidden = presets.length < 2;
    }
  }

  function buildCurrentFretboardContext() {
    const state = fretboard.serializeState();
    const markers = Array.from(fretboard.markers.values());
    const activeNotes = Array.from(new Set(markers.map(m => m.noteName)));
    const currentTab = ChordEngine ? ChordEngine.getTabFromMarkers(state.markers) : '';
    const scaleInfo = ChordEngine ? ChordEngine.getScaleInfo(pianoState.rootPc, pianoState.scaleId) : null;

    return {
      tuningKey: state.tuningKey,
      tuningName: TUNING_PRESETS[state.tuningKey]?.name || '스탠다드 (E A D G B E)',
      startFret: state.startFret,
      endFret: state.endFret,
      currentTitle: inputTitle.value || state.title || '',
      currentTab,
      activeNotes,
      detectedChord: currentVerification?.primary?.symbol || '',
      scaleGuide: scaleInfo ? `${scaleInfo.title} (${pianoState.showScaleGuide ? 'ON' : 'OFF'})` : ''
    };
  }

  async function askAiGuitarCoach(rawPrompt) {
    const prompt = String(rawPrompt || '').trim();
    if (!prompt || aiCoachBusy) return;

    const passcode = getAiPasscode();
    if (!passcode) {
      if (aiPasscodeRow) aiPasscodeRow.hidden = false;
      if (aiCoachError) {
        aiCoachError.textContent = '먼저 노션 클리퍼에서 사용하는 개인 암호(APP_PASSCODE)를 입력해 저장해 주세요. (이 기기에 1회만 저장됩니다)';
        aiCoachError.hidden = false;
      }
      if (inputAiPasscode) inputAiPasscode.focus();
      return;
    }

    stopAiProgressionPlayback();
    aiCoachBusy = true;
    if (aiCoachError) aiCoachError.hidden = true;
    if (btnAiAsk) {
      btnAiAsk.disabled = true;
      btnAiAsk.textContent = '⏳ 분석 중...';
    }
    if (aiCoachStatusPill) aiCoachStatusPill.textContent = 'Gemini 생각 중...';

    try {
      const res = await fetch(AI_COACH_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-App-Passcode': passcode
        },
        body: JSON.stringify({
          prompt,
          context: buildCurrentFretboardContext(),
          history: aiCoachHistory.slice(-6)
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 401) {
        if (aiPasscodeRow) aiPasscodeRow.hidden = false;
        if (inputAiPasscode) inputAiPasscode.focus();
        throw new Error(data.error || '개인 암호가 올바르지 않습니다. 암호를 다시 확인해 주세요.');
      }

      if (!res.ok || !data.ok) {
        throw new Error(data.error || `AI 기타 코치 호출 실패 (HTTP ${res.status})`);
      }

      aiCoachHistory.push({ role: 'user', text: prompt });
      aiCoachHistory.push({ role: 'model', text: data.reply || '' });
      if (aiCoachHistory.length > 10) aiCoachHistory = aiCoachHistory.slice(-10);
      if (btnAiClearHistory) btnAiClearHistory.hidden = false;

      aiCoachCurrentPresets = Array.isArray(data.presets) ? data.presets : [];
      aiCoachActivePresetIdx = aiCoachCurrentPresets.length > 0 ? 0 : -1;

      if (aiCoachReplyText) aiCoachReplyText.textContent = data.reply || '';
      if (aiCoachTip) {
        if (data.practiceTip) {
          aiCoachTip.textContent = `💡 연습 팁: ${data.practiceTip}`;
          aiCoachTip.hidden = false;
        } else {
          aiCoachTip.hidden = true;
        }
      }

      renderAiCoachPresets(aiCoachCurrentPresets);
      if (aiCoachResult) aiCoachResult.hidden = false;

      if (aiCoachCurrentPresets.length > 0) {
        applyAiCoachPreset(aiCoachCurrentPresets[0], { playAudio: true });
        showToast(`✨ AI 코치가 <b>${escapeHtml(aiCoachCurrentPresets[0].label)}</b>을(를) 지판에 바로 찍었습니다!`, 'success');
      }
    } catch (err) {
      if (aiCoachError) {
        aiCoachError.textContent = `⚠️ ${err?.message || 'AI 코치 서버와 통신하지 못했습니다. 잠시 후 다시 시도해 주세요.'}`;
        aiCoachError.hidden = false;
      }
    } finally {
      aiCoachBusy = false;
      if (btnAiAsk) {
        btnAiAsk.disabled = false;
        btnAiAsk.textContent = '✨ 지판에 찍기';
      }
      if (aiCoachStatusPill) aiCoachStatusPill.textContent = '지판 직접 제어';
    }
  }

  if (btnAiPasscodeToggle && aiPasscodeRow) {
    btnAiPasscodeToggle.addEventListener('click', () => {
      aiPasscodeRow.hidden = !aiPasscodeRow.hidden;
      if (!aiPasscodeRow.hidden && inputAiPasscode) {
        inputAiPasscode.value = getAiPasscode();
        inputAiPasscode.focus();
      }
    });
  }

  if (aiPasscodeRow && inputAiPasscode) {
    aiPasscodeRow.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputAiPasscode.value.trim();
      if (!val) return;
      saveAiPasscode(val);
      aiPasscodeRow.hidden = true;
      if (aiCoachError) aiCoachError.hidden = true;
      showToast('🔑 개인 암호를 저장했습니다! 이제 AI 기타 코치를 바로 사용할 수 있어요.', 'success');
    });
  }

  if (aiCoachForm && inputAiPrompt) {
    aiCoachForm.addEventListener('submit', (e) => {
      e.preventDefault();
      askAiGuitarCoach(inputAiPrompt.value);
    });
  }

  aiPromptChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const p = chip.dataset.prompt || '';
      if (!p) return;
      if (inputAiPrompt) inputAiPrompt.value = p;
      askAiGuitarCoach(p);
    });
  });

  if (btnAiClearHistory) {
    btnAiClearHistory.addEventListener('click', () => {
      stopAiProgressionPlayback();
      aiCoachHistory = [];
      aiCoachCurrentPresets = [];
      aiCoachActivePresetIdx = -1;
      if (aiCoachResult) aiCoachResult.hidden = true;
      if (aiCoachError) aiCoachError.hidden = true;
      btnAiClearHistory.hidden = true;
      showToast('🧹 AI 코치 대화 내역을 초기화했습니다.');
    });
  }

  if (btnAiPlayProgression) {
    btnAiPlayProgression.addEventListener('click', () => {
      if (aiProgressionTimers.length > 0) {
        stopAiProgressionPlayback();
        return;
      }
      if (aiCoachCurrentPresets.length < 2) return;

      btnAiPlayProgression.classList.add('is-playing');
      btnAiPlayProgression.innerHTML = '<span>⏹</span> 재생 중지';

      aiCoachCurrentPresets.forEach((preset, idx) => {
        const timer = setTimeout(() => {
          aiCoachActivePresetIdx = idx;
          applyAiCoachPreset(preset, { playAudio: true });
          if (aiCoachPresets) {
            aiCoachPresets.querySelectorAll('.ai-preset-btn').forEach((el, i) => {
              el.classList.toggle('is-active', i === idx);
            });
          }
          if (idx === aiCoachCurrentPresets.length - 1) {
            const endTimer = setTimeout(() => stopAiProgressionPlayback(), 1500);
            aiProgressionTimers.push(endTimer);
          }
        }, idx * 1450);
        aiProgressionTimers.push(timer);
      });
    });
  }

  // 저장된 코드 폼 초기 로드 & Firebase 클라우드 동기화 시작
  savedForms = loadSavedFormsFromStorage();
  renderSavedForms();
  initCloudSync();

  // 피아노 키/스케일 뷰어 초기화
  initPianoScaleControls();

  // URL 딥링크 파라미터가 있으면 자동 적용, 없으면 C 메이저 코드 프리셋으로 시작
  const loadedFromUrl = applyUrlParamsOnLoad();
  if (!loadedFromUrl) {
    fretboard.loadPreset('c_major_chord');
    updateStatusBar();
    updateChordVerifier(false);
  }
});
