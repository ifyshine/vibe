// 기타 코드 이론, 코드 검색/보이싱 생성 및 지판 코드 검증 엔진

(function (global) {
  const SHARP_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const FLAT_NOTES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const FLAT_PREF_ROOTS = new Set([1, 3, 5, 6, 8, 10]); // Db, Eb, F, Gb, Ab, Bb

  const NOTE_TO_PC = {
    C: 0, 'B#': 0,
    'C#': 1, Db: 1,
    D: 2,
    'D#': 3, Eb: 3,
    E: 4, Fb: 4,
    F: 5, 'E#': 5,
    'F#': 6, Gb: 6,
    G: 7,
    'G#': 8, Ab: 8,
    A: 9,
    'A#': 10, Bb: 10,
    B: 11, Cb: 11
  };

  const DEFAULT_INTERVAL_LABELS = {
    0: 'R', 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4',
    6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7'
  };

  const TWO_NOTE_INTERVAL_NAMES = {
    1: { code: 'b2', kr: '단2도 음정' },
    2: { code: '2', kr: '장2도 음정' },
    3: { code: 'b3', kr: '단3도 (마이너 5음 생략)' },
    4: { code: '3', kr: '장3도 (메이저 5음 생략)' },
    5: { code: '4', kr: '완전4도 음정' },
    6: { code: 'b5', kr: '증4도 / 감5도 (트라이톤)' },
    7: { code: '5', kr: '완전5도 (파워 코드)' },
    8: { code: 'b6', kr: '단6도 음정' },
    9: { code: '6', kr: '장6도 음정' },
    10: { code: 'b7', kr: '단7도 음정' },
    11: { code: '7', kr: '장7도 음정' }
  };

  // 코드 성질(Quality) 사전
  const CHORD_QUALITIES = [
    {
      id: 'major', symbol: '', krName: '메이저 (장3화음)',
      intervals: [0, 4, 7], optional: [], priority: 1,
      aliases: ['', 'maj', 'major', 'M', '메이저'],
      labels: { 0: 'R', 4: '3', 7: '5' }
    },
    {
      id: 'minor', symbol: 'm', krName: '마이너 (단3화음)',
      intervals: [0, 3, 7], optional: [], priority: 2,
      aliases: ['m', 'min', 'minor', '-', '마이너'],
      labels: { 0: 'R', 3: 'b3', 7: '5' }
    },
    {
      id: '7', symbol: '7', krName: '도미넌트 7th',
      intervals: [0, 4, 7, 10], optional: [7], priority: 3,
      aliases: ['7', 'dom7', 'dominant7'],
      labels: { 0: 'R', 4: '3', 7: '5', 10: 'b7' }
    },
    {
      id: 'maj7', symbol: 'maj7', krName: '메이저 7th',
      intervals: [0, 4, 7, 11], optional: [7], priority: 4,
      aliases: ['maj7', 'M7', 'ma7', 'major7', 'Δ7', 'Δ'],
      labels: { 0: 'R', 4: '3', 7: '5', 11: '7' }
    },
    {
      id: 'm7', symbol: 'm7', krName: '마이너 7th',
      intervals: [0, 3, 7, 10], optional: [7], priority: 5,
      aliases: ['m7', 'min7', 'minor7', '-7'],
      labels: { 0: 'R', 3: 'b3', 7: '5', 10: 'b7' }
    },
    {
      id: 'sus4', symbol: 'sus4', krName: '서스포 (sus4)',
      intervals: [0, 5, 7], optional: [], priority: 6,
      aliases: ['sus4', 'sus'],
      labels: { 0: 'R', 5: '4', 7: '5' }
    },
    {
      id: 'sus2', symbol: 'sus2', krName: '서스투 (sus2)',
      intervals: [0, 2, 7], optional: [], priority: 7,
      aliases: ['sus2'],
      labels: { 0: 'R', 2: '2', 7: '5' }
    },
    {
      id: '5', symbol: '5', krName: '파워 코드 (5도 화음)',
      intervals: [0, 7], optional: [], priority: 8,
      aliases: ['5', 'power'],
      labels: { 0: 'R', 7: '5' }
    },
    {
      id: 'dim', symbol: 'dim', krName: '디미니쉬 (감3화음)',
      intervals: [0, 3, 6], optional: [], priority: 9,
      aliases: ['dim', '°', 'o', 'mb5'],
      labels: { 0: 'R', 3: 'b3', 6: 'b5' }
    },
    {
      id: 'aug', symbol: 'aug', krName: '어그먼티드 (증3화음)',
      intervals: [0, 4, 8], optional: [], priority: 10,
      aliases: ['aug', '+', '#5', '+5'],
      labels: { 0: 'R', 4: '3', 8: '#5' }
    },
    {
      id: 'm7b5', symbol: 'm7b5', krName: '하프 디미니쉬 (m7b5)',
      intervals: [0, 3, 6, 10], optional: [], priority: 11,
      aliases: ['m7b5', 'min7b5', '-7b5', 'm7-5', 'ø', 'ø7', 'halfdim', 'halfdim7'],
      labels: { 0: 'R', 3: 'b3', 6: 'b5', 10: 'b7' }
    },
    {
      id: 'dim7', symbol: 'dim7', krName: '디미니쉬 7th',
      intervals: [0, 3, 6, 9], optional: [], priority: 12,
      aliases: ['dim7', '°7', 'o7'],
      labels: { 0: 'R', 3: 'b3', 6: 'b5', 9: 'bb7' }
    },
    {
      id: '6', symbol: '6', krName: '메이저 6th',
      intervals: [0, 4, 7, 9], optional: [7], priority: 13,
      aliases: ['6', 'maj6', 'M6'],
      labels: { 0: 'R', 4: '3', 7: '5', 9: '6' }
    },
    {
      id: 'm6', symbol: 'm6', krName: '마이너 6th',
      intervals: [0, 3, 7, 9], optional: [7], priority: 14,
      aliases: ['m6', 'min6', '-6'],
      labels: { 0: 'R', 3: 'b3', 7: '5', 9: '6' }
    },
    {
      id: 'add9', symbol: 'add9', krName: '애드나인 (add9)',
      intervals: [0, 4, 7, 2], optional: [7], priority: 15,
      aliases: ['add9', 'add2', '2'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5' }
    },
    {
      id: 'madd9', symbol: 'm(add9)', krName: '마이너 애드나인',
      intervals: [0, 3, 7, 2], optional: [7], priority: 16,
      aliases: ['madd9', 'm(add9)', 'minadd9', 'madd2'],
      labels: { 0: 'R', 2: '9', 3: 'b3', 7: '5' }
    },
    {
      id: '7sus4', symbol: '7sus4', krName: '세븐 서스포 (7sus4)',
      intervals: [0, 5, 7, 10], optional: [7], priority: 17,
      aliases: ['7sus4', '7sus'],
      labels: { 0: 'R', 5: '4', 7: '5', 10: 'b7' }
    },
    {
      id: '9', symbol: '9', krName: '도미넌트 9th',
      intervals: [0, 4, 7, 10, 2], optional: [7], priority: 18,
      aliases: ['9', 'dom9', '7(9)'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5', 10: 'b7' }
    },
    {
      id: 'maj9', symbol: 'maj9', krName: '메이저 9th',
      intervals: [0, 4, 7, 11, 2], optional: [7], priority: 19,
      aliases: ['maj9', 'M9', 'Δ9'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5', 11: '7' }
    },
    {
      id: 'm9', symbol: 'm9', krName: '마이너 9th',
      intervals: [0, 3, 7, 10, 2], optional: [7], priority: 20,
      aliases: ['m9', 'min9', '-9'],
      labels: { 0: 'R', 2: '9', 3: 'b3', 7: '5', 10: 'b7' }
    },
    {
      id: 'mmaj7', symbol: 'm(maj7)', krName: '마이너 메이저 7th',
      intervals: [0, 3, 7, 11], optional: [7], priority: 21,
      aliases: ['mmaj7', 'm(maj7)', 'mM7', 'minmaj7', '-maj7', 'mΔ7'],
      labels: { 0: 'R', 3: 'b3', 7: '5', 11: '7' }
    },
    {
      id: '69', symbol: '6/9', krName: '식스 나인 (6/9)',
      intervals: [0, 4, 7, 9, 2], optional: [7], priority: 22,
      aliases: ['6/9', '69', '6add9'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5', 9: '6' }
    },
    {
      id: 'add11', symbol: 'add11', krName: '애드일레븐 (add11)',
      intervals: [0, 4, 7, 5], optional: [7], priority: 23,
      aliases: ['add11', 'add4'],
      labels: { 0: 'R', 4: '3', 5: '11', 7: '5' }
    },
    {
      id: 'aug7', symbol: '7#5', krName: '어그먼티드 7th (7#5)',
      intervals: [0, 4, 8, 10], optional: [], priority: 24,
      aliases: ['aug7', '+7', '7#5', '7+5', '7aug'],
      labels: { 0: 'R', 4: '3', 8: '#5', 10: 'b7' }
    },
    {
      id: 'maj7s5', symbol: 'maj7#5', krName: '메이저 7th #5',
      intervals: [0, 4, 8, 11], optional: [], priority: 25,
      aliases: ['maj7#5', 'M7#5', 'maj7+5', '+maj7', 'augmaj7'],
      labels: { 0: 'R', 4: '3', 8: '#5', 11: '7' }
    },
    {
      id: '7b5', symbol: '7b5', krName: '도미넌트 7th b5',
      intervals: [0, 4, 6, 10], optional: [], priority: 26,
      aliases: ['7b5', '7-5'],
      labels: { 0: 'R', 4: '3', 6: 'b5', 10: 'b7' }
    },
    {
      id: '7b9', symbol: '7b9', krName: '도미넌트 7th b9',
      intervals: [0, 4, 7, 10, 1], optional: [7], priority: 27,
      aliases: ['7b9', '7-9', '7(b9)'],
      labels: { 0: 'R', 1: 'b9', 4: '3', 7: '5', 10: 'b7' }
    },
    {
      id: '7s9', symbol: '7#9', krName: '도미넌트 7th #9 (지미 헨드릭스 코드)',
      intervals: [0, 4, 7, 10, 3], optional: [7], priority: 28,
      aliases: ['7#9', '7+9', '7(#9)'],
      labels: { 0: 'R', 3: '#9', 4: '3', 7: '5', 10: 'b7' }
    },
    {
      id: '9sus4', symbol: '9sus4', krName: '나인 서스포 (9sus4)',
      intervals: [0, 5, 7, 10, 2], optional: [7], priority: 29,
      aliases: ['9sus4', '9sus'],
      labels: { 0: 'R', 2: '9', 5: '4', 7: '5', 10: 'b7' }
    },
    {
      id: 'm11', symbol: 'm11', krName: '마이너 11th',
      intervals: [0, 3, 7, 10, 2, 5], optional: [7, 2], priority: 30,
      aliases: ['m11', 'min11', '-11'],
      labels: { 0: 'R', 2: '9', 3: 'b3', 5: '11', 7: '5', 10: 'b7' }
    },
    {
      id: '11', symbol: '11', krName: '도미넌트 11th',
      intervals: [0, 4, 7, 10, 2, 5], optional: [7, 2, 4], priority: 31,
      aliases: ['11', 'dom11'],
      labels: { 0: 'R', 2: '9', 4: '3', 5: '11', 7: '5', 10: 'b7' }
    },
    {
      id: '13', symbol: '13', krName: '도미넌트 13th',
      intervals: [0, 4, 7, 10, 2, 9], optional: [7, 2], priority: 32,
      aliases: ['13', 'dom13', '7(13)'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5', 9: '13', 10: 'b7' }
    },
    {
      id: 'maj13', symbol: 'maj13', krName: '메이저 13th',
      intervals: [0, 4, 7, 11, 2, 9], optional: [7, 2], priority: 33,
      aliases: ['maj13', 'M13', 'Δ13'],
      labels: { 0: 'R', 2: '9', 4: '3', 7: '5', 9: '13', 11: '7' }
    },
    {
      id: 'm13', symbol: 'm13', krName: '마이너 13th',
      intervals: [0, 3, 7, 10, 2, 9], optional: [7, 2], priority: 34,
      aliases: ['m13', 'min13', '-13'],
      labels: { 0: 'R', 2: '9', 3: 'b3', 7: '5', 9: '13', 10: 'b7' }
    },
    {
      id: '7s11', symbol: '7#11', krName: '도미넌트 7th #11',
      intervals: [0, 4, 7, 10, 6], optional: [7], priority: 35,
      aliases: ['7#11', '7+11', '7(#11)'],
      labels: { 0: 'R', 4: '3', 6: '#11', 7: '5', 10: 'b7' }
    },
    {
      id: 'maj7s11', symbol: 'maj7#11', krName: '리디안 메이저 7th (maj7#11)',
      intervals: [0, 4, 7, 11, 6], optional: [7], priority: 36,
      aliases: ['maj7#11', 'M7#11', 'Δ7#11'],
      labels: { 0: 'R', 4: '3', 6: '#11', 7: '5', 11: '7' }
    },
    {
      id: '7b13', symbol: '7b13', krName: '도미넌트 7th b13',
      intervals: [0, 4, 7, 10, 8], optional: [7], priority: 37,
      aliases: ['7b13', '7-13', '7(b13)'],
      labels: { 0: 'R', 4: '3', 7: '5', 8: 'b13', 10: 'b7' }
    },
    {
      id: '13b9', symbol: '13b9', krName: '도미넌트 13th b9',
      intervals: [0, 4, 7, 10, 1, 9], optional: [7], priority: 38,
      aliases: ['13b9', '13-9', '13(b9)', '7(b9,13)', '7(13,b9)'],
      labels: { 0: 'R', 1: 'b9', 4: '3', 7: '5', 9: '13', 10: 'b7' }
    },
    {
      id: '9s11', symbol: '9#11', krName: '도미넌트 9th #11',
      intervals: [0, 4, 7, 10, 2, 6], optional: [7], priority: 39,
      aliases: ['9#11', '9+11', '9(#11)', '7(9,#11)', '7(#11,9)'],
      labels: { 0: 'R', 2: '9', 4: '3', 6: '#11', 7: '5', 10: 'b7' }
    },
    {
      id: '13s11', symbol: '13#11', krName: '도미넌트 13th #11 (리디안 도미넌트)',
      intervals: [0, 4, 7, 10, 2, 6, 9], optional: [7, 2], priority: 40,
      aliases: ['13#11', '13+11', '13(#11)', '7(9,#11,13)', '7(13,#11)'],
      labels: { 0: 'R', 2: '9', 4: '3', 6: '#11', 7: '5', 9: '13', 10: 'b7' }
    }
  ];

  // 스탠다드 튜닝 대표 오픈/클래식 보이싱 사전 ([6번줄, 5번줄, 4번줄, 3번줄, 2번줄, 1번줄])
  const CURATED_STANDARD_VOICINGS = {
    '0_major': [[-1, 3, 2, 0, 1, 0], [-1, 3, 5, 5, 5, 3], [8, 10, 10, 9, 8, 8]],
    '0_minor': [[-1, 3, 5, 5, 4, 3], [8, 10, 10, 8, 8, 8]],
    '0_7': [[-1, 3, 2, 3, 1, 0], [-1, 3, 5, 3, 5, 3], [8, 10, 8, 9, 8, 8]],
    '0_maj7': [[-1, 3, 2, 0, 0, 0], [-1, 3, 5, 4, 5, 3], [8, -1, 9, 9, 8, -1]],
    '0_m7': [[-1, 3, 5, 3, 4, 3], [8, 10, 8, 8, 8, 8], [8, -1, 8, 8, 8, -1]],
    '0_add9': [[-1, 3, 2, 0, 3, 0], [-1, 3, 2, 0, 3, 3]],
    '0_sus4': [[-1, 3, 3, 0, 1, 1], [-1, 3, 5, 5, 6, 3]],
    '0_sus2': [[-1, 3, 0, 0, 1, 3], [-1, 3, 5, 5, 3, 3]],
    '0_9': [[-1, 3, 2, 3, 3, 3]],
    '0_maj9': [[-1, 3, 2, 4, 3, -1]],
    '0_major/4': [[0, 3, 2, 0, 1, 0]],
    '0_major/7': [[3, 3, 2, 0, 1, 0]],

    '2_major': [[-1, -1, 0, 2, 3, 2], [-1, 5, 7, 7, 7, 5]],
    '2_minor': [[-1, -1, 0, 2, 3, 1], [-1, 5, 7, 7, 6, 5]],
    '2_7': [[-1, -1, 0, 2, 1, 2], [-1, 5, 7, 5, 7, 5]],
    '2_maj7': [[-1, -1, 0, 2, 2, 2], [-1, 5, 7, 6, 7, 5]],
    '2_m7': [[-1, -1, 0, 2, 1, 1], [-1, 5, 7, 5, 6, 5]],
    '2_sus4': [[-1, -1, 0, 2, 3, 3]],
    '2_sus2': [[-1, -1, 0, 2, 3, 0]],
    '2_add9': [[-1, 5, 4, 2, 3, 0]],
    '2_m9': [[-1, 5, 3, 5, 5, -1]],
    '2_major/6': [[2, -1, 0, 2, 3, 2]],

    '4_major': [[0, 2, 2, 1, 0, 0], [-1, 7, 9, 9, 9, 7]],
    '4_minor': [[0, 2, 2, 0, 0, 0], [-1, 7, 9, 9, 8, 7]],
    '4_7': [[0, 2, 0, 1, 0, 0], [0, 2, 2, 1, 3, 0]],
    '4_maj7': [[0, 2, 1, 1, 0, 0]],
    '4_m7': [[0, 2, 0, 0, 0, 0], [0, 2, 2, 0, 3, 0]],
    '4_sus4': [[0, 2, 2, 2, 0, 0]],
    '4_m9': [[0, 2, 0, 0, 0, 2], [0, 2, 4, 0, 3, 0]],
    '4_7s9': [[-1, 7, 6, 7, 8, -1]],

    '5_major': [[1, 3, 3, 2, 1, 1], [-1, -1, 3, 2, 1, 1]],
    '5_minor': [[1, 3, 3, 1, 1, 1]],
    '5_7': [[1, 3, 1, 2, 1, 1]],
    '5_maj7': [[-1, -1, 3, 2, 1, 0], [1, -1, 2, 2, 1, 0]],
    '5_m7': [[1, 3, 1, 1, 1, 1]],
    '5_major/0': [[-1, 3, 3, 2, 1, 1]],

    '6_m7b5': [[2, -1, 2, 2, 1, -1], [-1, -1, 4, 5, 5, 5]],

    '7_major': [[3, 2, 0, 0, 0, 3], [3, 2, 0, 0, 3, 3], [3, 5, 5, 4, 3, 3]],
    '7_minor': [[3, 5, 5, 3, 3, 3]],
    '7_7': [[3, 2, 0, 0, 0, 1], [3, 5, 3, 4, 3, 3]],
    '7_maj7': [[3, 2, 0, 0, 0, 2], [3, -1, 4, 4, 3, -1]],
    '7_m7': [[3, 5, 3, 3, 3, 3], [3, -1, 3, 3, 3, -1]],
    '7_sus4': [[3, 3, 0, 0, 1, 3]],
    '7_add9': [[3, 2, 0, 2, 0, 3]],
    '7_6': [[3, 2, 0, 0, 0, 0]],
    '7_major/11': [[-1, 2, 0, 0, 0, 3], [-1, 2, 0, 0, 3, 3]],

    '9_major': [[-1, 0, 2, 2, 2, 0], [5, 7, 7, 6, 5, 5]],
    '9_minor': [[-1, 0, 2, 2, 1, 0], [5, 7, 7, 5, 5, 5]],
    '9_7': [[-1, 0, 2, 0, 2, 0], [5, 7, 5, 6, 5, 5]],
    '9_maj7': [[-1, 0, 2, 1, 2, 0], [5, -1, 6, 6, 5, -1]],
    '9_m7': [[-1, 0, 2, 0, 1, 0], [5, 7, 5, 5, 5, 5], [5, -1, 5, 5, 5, -1]],
    '9_sus2': [[-1, 0, 2, 2, 0, 0]],
    '9_sus4': [[-1, 0, 2, 2, 3, 0]],
    '9_add9': [[-1, 0, 2, 4, 2, 0]],
    '9_m9': [[-1, 0, 2, 4, 1, 0], [5, -1, 5, 5, 5, 7]],
    '9_minor/7': [[3, 0, 2, 2, 1, 0]],

    '11_major': [[-1, 2, 4, 4, 4, 2], [7, 9, 9, 8, 7, 7]],
    '11_minor': [[-1, 2, 4, 4, 3, 2], [7, 9, 9, 7, 7, 7]],
    '11_7': [[-1, 2, 1, 2, 0, 2], [-1, 2, 4, 2, 4, 2]],
    '11_m7': [[-1, 2, 0, 2, 0, 2], [-1, 2, 4, 2, 3, 2]],
    '11_m7b5': [[-1, 2, 3, 2, 3, -1]]
  };

  // 별칭 -> Quality 매핑 테이블 구축 (긴 별칭부터 매칭)
  const ALIAS_MAP = new Map();
  const ALIAS_MAP_LOWER = new Map();
  for (const q of CHORD_QUALITIES) {
    for (const alias of q.aliases) {
      ALIAS_MAP.set(alias, q);
      if (!ALIAS_MAP_LOWER.has(alias.toLowerCase())) {
        ALIAS_MAP_LOWER.set(alias.toLowerCase(), q);
      }
    }
  }

  function pcToName(pc, preferFlats = false) {
    const norm = ((pc % 12) + 12) % 12;
    return preferFlats ? FLAT_NOTES[norm] : SHARP_NOTES[norm];
  }

  function shouldPreferFlats(rootName, rootPc) {
    if (rootName && rootName.includes('b')) return true;
    if (rootName && rootName.includes('#')) return false;
    return FLAT_PREF_ROOTS.has(((rootPc % 12) + 12) % 12);
  }

  // 사용자 코드 검색 문자열 파싱 (예: "Cmaj7", "f#m7b5", "D/F#", "Bbadd9", "C 메이저")
  function parseChordQuery(rawInput) {
    if (!rawInput || typeof rawInput !== 'string') return null;

    let cleaned = rawInput.trim()
      .replace(/♭/g, 'b')
      .replace(/♯/g, '#')
      .replace(/△/g, 'Δ')
      .replace(/\s+/g, '');

    if (!cleaned) return null;

    // 6/9 예외 처리: 슬래시 베이스 분리 전 보호
    const has69 = /6\/9/i.test(cleaned);
    let mainPart = cleaned;
    let bassPart = null;

    if (cleaned.includes('/')) {
      const idx = has69 ? cleaned.indexOf('/', cleaned.toLowerCase().indexOf('6/9') + 3) : cleaned.indexOf('/');
      if (idx !== -1) {
        mainPart = cleaned.slice(0, idx);
        bassPart = cleaned.slice(idx + 1);
      }
    }

    const rootMatch = mainPart.match(/^([A-Ga-g])([#b]?)(.*)$/);
    if (!rootMatch) return null;

    const rootLetter = rootMatch[1].toUpperCase();
    const rootAcc = rootMatch[2] || '';
    const rawRoot = rootLetter + rootAcc;
    const rootPc = NOTE_TO_PC[rawRoot];
    if (rootPc === undefined) return null;

    const rawQuality = rootMatch[3] || '';
    let quality = ALIAS_MAP.get(rawQuality);
    if (!quality) {
      // M7 / M9 / M6 / M13 등은 대문자 M 유지 우선
      quality = ALIAS_MAP_LOWER.get(rawQuality.toLowerCase());
    }
    if (!quality) return null;

    let bassPc = rootPc;
    let bassName = rawRoot;
    let isSlash = false;

    if (bassPart) {
      const bassMatch = bassPart.match(/^([A-Ga-g])([#b]?)$/);
      if (!bassMatch) return null;
      const rawBass = bassMatch[1].toUpperCase() + (bassMatch[2] || '');
      const parsedBassPc = NOTE_TO_PC[rawBass];
      if (parsedBassPc === undefined) return null;
      bassPc = parsedBassPc;
      bassName = rawBass;
      isSlash = bassPc !== rootPc;
    }

    const preferFlats = shouldPreferFlats(rawRoot, rootPc) || (isSlash && bassName.includes('b'));
    const displayRoot = rawRoot;
    const displayName = `${displayRoot}${quality.symbol}${isSlash ? '/' + bassName : ''}`;
    const chordPcs = quality.intervals.map(iv => (rootPc + iv) % 12);
    const allowedPcs = new Set(chordPcs);
    if (isSlash) allowedPcs.add(bassPc);

    return {
      rootPc,
      rootName: displayRoot,
      quality,
      bassPc,
      bassName,
      isSlash,
      preferFlats,
      displayName,
      krName: `${displayRoot} ${quality.krName}${isSlash ? ` (베이스 ${bassName})` : ''}`,
      chordPcs,
      allowedPcs
    };
  }

  // 검색 자동완성 추천 생성
  function getSuggestions(query) {
    const q = (query || '').trim().replace(/♭/g, 'b').replace(/♯/g, '#');
    const popular = ['C', 'G', 'D', 'Am', 'Em', 'F', 'Cmaj7', 'Am7', 'Dm7', 'G7', 'Fmaj7', 'Cadd9', 'Dsus4', 'F#m7b5', 'D/F#', 'G/B'];

    if (!q) {
      return popular.slice(0, 10).map(s => parseChordQuery(s)).filter(Boolean);
    }

    const rootMatch = q.match(/^([A-Ga-g])([#b]?)(.*)$/);
    if (!rootMatch) return [];

    const rootStr = rootMatch[1].toUpperCase() + (rootMatch[2] || '');
    const rest = (rootMatch[3] || '').trim();
    const results = [];
    const seen = new Set();

    const exact = parseChordQuery(q);
    if (exact) {
      results.push(exact);
      seen.add(exact.displayName);
    }

    const commonSuffixes = ['', 'm', '7', 'maj7', 'm7', 'sus4', 'sus2', 'add9', '6', 'dim', 'dim7', 'aug', 'm7b5', '9', 'maj9', 'm9', '7sus4', '5'];
    for (const suf of commonSuffixes) {
      if (rest && !suf.toLowerCase().startsWith(rest.toLowerCase())) continue;
      const candidate = parseChordQuery(rootStr + suf);
      if (candidate && !seen.has(candidate.displayName)) {
        seen.add(candidate.displayName);
        results.push(candidate);
      }
      if (results.length >= 10) break;
    }

    return results;
  }

  // [6번줄..1번줄] 프렛 배열 -> FretboardEngine 마커 배열 변환 (stringIndex 0=1번줄, 5=6번줄)
  function frets6to1ToMarkers(frets6to1, parsedChord, tuningNotes) {
    const markers = [];
    for (let i = 0; i < 6; i++) {
      const fret = frets6to1[i];
      if (fret < 0) continue;
      const stringIndex = 5 - i; // i=0 -> 6번줄(5), i=5 -> 1번줄(0)
      const openMidi = tuningNotes[stringIndex].midi;
      const midi = openMidi + fret;
      const pc = midi % 12;
      const isRoot = pc === parsedChord.rootPc;
      markers.push({
        stringIndex,
        fret,
        type: isRoot ? 'root' : 'normal',
        customText: '',
        color: null
      });
    }
    return markers;
  }

  function formatTabString(frets6to1) {
    return frets6to1.map(f => (f < 0 ? 'x' : String(f))).join(' ');
  }

  function isStandardTuning(tuningNotes) {
    const std = [64, 59, 55, 50, 45, 40];
    return tuningNotes.length === 6 && tuningNotes.every((n, idx) => n.midi === std[idx]);
  }

  // 손가락 운지 가능 여부 평가 (현실적인 기타 보이싱 필터)
  function evaluateVoicingPlayability(frets6to1, parsedChord, tuningNotes) {
    const played = [];
    const fretted = [];
    let openCount = 0;

    for (let i = 0; i < 6; i++) {
      const f = frets6to1[i];
      if (f >= 0) {
        const stringIndex = 5 - i;
        const midi = tuningNotes[stringIndex].midi + f;
        played.push({ str6Idx: i, stringIndex, fret: f, midi, pc: midi % 12 });
        if (f > 0) fretted.push({ str6Idx: i, fret: f });
        else openCount++;
      }
    }

    const minNotesRequired = parsedChord.quality.id === '5' ? 2 : 3;
    if (played.length < minNotesRequired) return null;

    // 최저음(베이스) 확인
    const lowest = played.reduce((a, b) => (a.midi < b.midi ? a : b));
    if (lowest.pc !== parsedChord.bassPc) return null;

    // 구성음 충족 여부 확인
    const presentPcs = new Set(played.map(p => p.pc));
    for (const p of played) {
      if (!parsedChord.allowedPcs.has(p.pc)) return null;
    }

    const optSet = new Set(parsedChord.quality.optional || []);
    let missingOptional = 0;
    for (const iv of parsedChord.quality.intervals) {
      const targetPc = (parsedChord.rootPc + iv) % 12;
      if (!presentPcs.has(targetPc)) {
        if (optSet.has(iv)) {
          missingOptional++;
        } else {
          return null;
        }
      }
    }

    // 프렛 스팬 및 손가락 수 체크
    let minFret = 0;
    let maxFret = 0;
    let span = 0;
    let usesBarre = false;

    if (fretted.length > 0) {
      minFret = Math.min(...fretted.map(x => x.fret));
      maxFret = Math.max(...fretted.map(x => x.fret));
      span = maxFret - minFret;
      if (span > 4) return null;

      const atMinFret = fretted.filter(x => x.fret === minFret);
      const aboveMinFret = fretted.filter(x => x.fret > minFret);

      if (fretted.length <= 4) {
        usesBarre = atMinFret.length >= 2 && openCount === 0;
      } else {
        // 5개 이상 누르려면 반드시 minFret 바레 가능해야 함 (바레 범위 안에 개방현 불가)
        const barreStart = Math.min(...atMinFret.map(x => x.str6Idx));
        const barreEnd = Math.max(...atMinFret.map(x => x.str6Idx));
        const openInsideBarre = played.some(p => p.fret === 0 && p.str6Idx >= barreStart && p.str6Idx <= barreEnd);
        if (openInsideBarre) return null;
        if (aboveMinFret.length > 3) return null;
        usesBarre = true;
      }

      // 4프렛 스팬이면서 4개 손가락 이상이면 하이프렛이 아닌 경우 페널티
      if (span === 4 && minFret <= 4 && fretted.length >= 4 && !usesBarre) {
        return null;
      }
    }

    // 내부 뮤트 줄 계산
    const firstPlayedIdx = played[0].str6Idx;
    const lastPlayedIdx = played[played.length - 1].str6Idx;
    let internalMutes = 0;
    for (let i = firstPlayedIdx + 1; i < lastPlayedIdx; i++) {
      if (frets6to1[i] < 0) internalMutes++;
    }
    if (internalMutes > 1) return null;
    // 내부 뮤트가 허용되는 경우: 주로 6번줄 베이스 + 5번줄 뮤트(재즈 쉘/보이싱)
    if (internalMutes === 1 && frets6to1[1] >= 0) return null;

    // 점수 계산 (높을수록 우선)
    let score = 100;
    score -= missingOptional * 18;
    score += played.length * 6;
    score -= span * 8;
    score -= minFret * 1.4;
    score += openCount * 5;
    score -= internalMutes * 14;
    if (lowest.str6Idx <= 2) score += 10; // 6, 5, 4번줄 베이스 선호
    if (parsedChord.quality.id === '5' && played.length > 3) score -= 12;

    const posLabel = openCount > 0 && maxFret <= 4
      ? '오픈 폼'
      : (usesBarre ? `바레 폼 (${minFret}F)` : `포지션 (${minFret}F)`);

    return {
      frets: frets6to1.slice(),
      tab: formatTabString(frets6to1),
      minFret: openCount > 0 && minFret <= 4 ? 0 : minFret,
      maxFret: Math.max(maxFret, 1),
      lowestFret: minFret,
      span,
      openCount,
      usesBarre,
      missingOptional,
      posLabel,
      score
    };
  }

  // 코드 검색 -> 연주 가능한 기타 보이싱 목록 생성
  function findVoicings(parsedChord, tuningNotes, maxResults = 8) {
    if (!parsedChord || !tuningNotes) return [];

    const resultsMap = new Map();

    // 1) 스탠다드 튜닝일 때 대표 오픈/클래식 폼 우선 추가
    if (isStandardTuning(tuningNotes)) {
      const key = parsedChord.isSlash
        ? `${parsedChord.rootPc}_${parsedChord.quality.id}/${parsedChord.bassPc}`
        : `${parsedChord.rootPc}_${parsedChord.quality.id}`;

      const curated = CURATED_STANDARD_VOICINGS[key] || [];
      curated.forEach((frets, idx) => {
        const evaluated = evaluateVoicingPlayability(frets, parsedChord, tuningNotes);
        if (evaluated) {
          evaluated.score += 120 - idx * 20; // 대표 보이싱 가산점
          evaluated.isCurated = true;
          resultsMap.set(evaluated.tab, evaluated);
        }
      });
    }

    // 2) 알고리즘 기반 전 프렛 구간 보이싱 탐색 (0~14프렛)
    const windows = [{ start: 0, end: 4, includeOpen: true }];
    for (let w = 1; w <= 11; w++) {
      windows.push({ start: w, end: w + 3, includeOpen: false });
    }

    for (const win of windows) {
      // 각 줄(6->1)별 허용 가능한 프렛 후보 수집
      const stringOptions = [];
      for (let i = 0; i < 6; i++) {
        const stringIndex = 5 - i;
        const openMidi = tuningNotes[stringIndex].midi;
        const opts = [-1]; // 뮤트 가능

        if (win.includeOpen && parsedChord.allowedPcs.has(openMidi % 12)) {
          opts.push(0);
        }
        const startF = Math.max(1, win.start);
        for (let f = startF; f <= win.end; f++) {
          if (parsedChord.allowedPcs.has((openMidi + f) % 12)) {
            opts.push(f);
          }
        }
        stringOptions.push(opts);
      }

      // DFS 조합 탐색
      const current = [-1, -1, -1, -1, -1, -1];
      let bestInWindow = null;

      function dfs(strIdx, playedCount) {
        if (strIdx === 6) {
          if (playedCount < 2) return;
          const ev = evaluateVoicingPlayability(current, parsedChord, tuningNotes);
          if (ev) {
            if (!bestInWindow || ev.score > bestInWindow.score) {
              bestInWindow = ev;
            }
            // 오픈 포지션은 상위 후보도 함께 유지
            if (win.includeOpen && ev.score >= 100 && !resultsMap.has(ev.tab)) {
              resultsMap.set(ev.tab, ev);
            }
          }
          return;
        }

        const opts = stringOptions[strIdx];
        for (let k = 0; k < opts.length; k++) {
          current[strIdx] = opts[k];
          dfs(strIdx + 1, playedCount + (opts[k] >= 0 ? 1 : 0));
        }
      }

      dfs(0, 0);
      if (bestInWindow && !resultsMap.has(bestInWindow.tab)) {
        resultsMap.set(bestInWindow.tab, bestInWindow);
      }
    }

    // 점수 기준 정렬 후, 너무 비슷한 위치의 중복 보이싱 필터링하여 다양성 확보
    const all = Array.from(resultsMap.values()).sort((a, b) => b.score - a.score);
    const diverse = [];

    for (const v of all) {
      if (diverse.length >= maxResults) break;
      const tooClose = diverse.some(existing => {
        if (existing.isCurated && v.isCurated) return false;
        let diffStrings = 0;
        for (let i = 0; i < 6; i++) {
          if (existing.frets[i] !== v.frets[i]) diffStrings++;
        }
        return diffStrings <= 1 && Math.abs(existing.lowestFret - v.lowestFret) <= 1;
      });
      if (!tooClose) {
        diverse.push(v);
      }
    }

    // 첫 번째(가장 좋은 대표 폼)는 맨 앞 고정, 나머지는 낮은 프렛 순으로 정리
    if (diverse.length > 1) {
      const first = diverse[0];
      const rest = diverse.slice(1).sort((a, b) => {
        if (a.isCurated !== b.isCurated) return a.isCurated ? -1 : 1;
        return a.minFret - b.minFret || b.score - a.score;
      });
      return [first, ...rest];
    }

    return diverse;
  }

  // =========================================================================
  // 기능 3: 지판에 찍힌 음을 분석하여 코드 성립 여부 및 코드명 검증
  // =========================================================================
  function verifyChord(markersInput) {
    const markers = Array.isArray(markersInput)
      ? markersInput
      : Array.from(markersInput || []);

    if (markers.length === 0) {
      return {
        status: 'empty',
        isValidChord: false,
        verdictTitle: '음을 선택해 주세요',
        verdictSubtitle: '지판에 서로 다른 음을 2개 이상 찍으면 코드 성립 여부를 실시간으로 검증합니다.',
        uniqueNotes: [],
        bassMarker: null,
        explicitRootMarker: null,
        sameStringConflict: false,
        primary: null,
        alternatives: [],
        nearMatches: []
      };
    }

    // 줄 중복 검사 (기타 스트럼 가능 여부)
    const stringCounts = new Map();
    for (const m of markers) {
      stringCounts.set(m.stringIndex, (stringCounts.get(m.stringIndex) || 0) + 1);
    }
    const sameStringConflict = Array.from(stringCounts.values()).some(c => c > 1);

    // 최저음(베이스) 및 사용자 지정 루트음
    const sortedByMidi = [...markers].sort((a, b) => a.midi - b.midi);
    const bassMarker = sortedByMidi[0];
    const bassPc = bassMarker.midi % 12;

    const explicitRootMarker = markers.find(m => m.type === 'root') || null;
    const explicitRootPc = explicitRootMarker ? (explicitRootMarker.midi % 12) : null;

    // 고유 피치 클래스 수집
    const pcToNoteMap = new Map();
    for (const m of sortedByMidi) {
      const pc = m.midi % 12;
      if (!pcToNoteMap.has(pc)) {
        pcToNoteMap.set(pc, m.noteName);
      }
    }
    const uniquePcs = Array.from(pcToNoteMap.keys());
    const uniqueNotes = uniquePcs.map(pc => pcToNoteMap.get(pc));

    // 케이스 1: 고유 음 1개 (단음 / 옥타브 유니즌)
    if (uniquePcs.length === 1) {
      return {
        status: 'single_note',
        isValidChord: false,
        verdictTitle: `단음 (${uniqueNotes[0]}) — 코드 아님`,
        verdictSubtitle: '같은 음(또는 옥타브)만 선택되었습니다. 코드를 만들려면 서로 다른 음이 최소 2~3개 필요합니다.',
        uniqueNotes,
        bassMarker,
        explicitRootMarker,
        sameStringConflict,
        primary: null,
        alternatives: [],
        nearMatches: []
      };
    }

    // 케이스 2: 고유 음 2개 (파워 코드 또는 2음 음정 / 5음 생략 3화음)
    if (uniquePcs.length === 2) {
      const rootPc = explicitRootPc !== null ? explicitRootPc : bassPc;
      const otherPc = uniquePcs.find(pc => pc !== rootPc);
      const diff = ((otherPc - rootPc) % 12 + 12) % 12;
      const rootName = pcToNoteMap.get(rootPc);
      const otherName = pcToNoteMap.get(otherPc);

      // 완전 5도 -> 파워 코드 성립!
      if (diff === 7) {
        const isSlash = bassPc !== rootPc;
        const bassName = pcToNoteMap.get(bassPc);
        const symbol = `${rootName}5${isSlash ? '/' + bassName : ''}`;
        const primary = {
          symbol,
          rootPc,
          rootName,
          bassPc,
          bassName,
          isSlash,
          quality: CHORD_QUALITIES.find(q => q.id === '5'),
          krName: `${rootName} 파워 코드 (5도 화음)`,
          omittedIntervals: [],
          matchType: 'exact',
          breakdown: [
            { pc: rootPc, note: rootName, interval: 'R', isRoot: true, isBass: rootPc === bassPc },
            { pc: otherPc, note: otherName, interval: '5', isRoot: false, isBass: otherPc === bassPc }
          ]
        };

        return {
          status: 'valid',
          isValidChord: true,
          verdictTitle: `${symbol} 코드로 표현 가능`,
          verdictSubtitle: '완전 5도 구성의 파워 코드입니다. 록/어쿠스틱에서 널리 쓰이는 2음 화음입니다.',
          uniqueNotes,
          bassMarker,
          explicitRootMarker,
          sameStringConflict,
          primary,
          alternatives: [],
          nearMatches: []
        };
      }

      // 장3도 또는 단3도 -> 5음 생략 불완전 3화음
      if (diff === 4 || diff === 3) {
        const isMajor = diff === 4;
        const missingFifth = pcToName((rootPc + 7) % 12, rootName.includes('b'));
        const symbol = `${rootName}${isMajor ? '' : 'm'} (no5)`;
        const primary = {
          symbol,
          rootPc,
          rootName,
          bassPc,
          bassName: pcToNoteMap.get(bassPc),
          isSlash: bassPc !== rootPc,
          quality: CHORD_QUALITIES.find(q => q.id === (isMajor ? 'major' : 'minor')),
          krName: `${rootName} ${isMajor ? '메이저' : '마이너'} (5음 생략)`,
          omittedIntervals: ['5'],
          matchType: 'partial_dyad',
          breakdown: [
            { pc: rootPc, note: rootName, interval: 'R', isRoot: true, isBass: rootPc === bassPc },
            { pc: otherPc, note: otherName, interval: isMajor ? '3' : 'b3', isRoot: false, isBass: otherPc === bassPc }
          ]
        };
        return {
          status: 'dyad',
          isValidChord: false,
          verdictTitle: `불완전 화음 (${symbol})`,
          verdictSubtitle: `2개의 음(${rootName}, ${otherName})만으로는 완전한 3화음이 아닙니다. 5음(${missingFifth})을 추가하면 완전한 ${rootName}${isMajor ? '' : 'm'} 코드가 됩니다.`,
          uniqueNotes,
          bassMarker,
          explicitRootMarker,
          sameStringConflict,
          primary,
          alternatives: [],
          nearMatches: []
        };
      }

      // 완전 4도 (예: G-C -> C5/G 가능성)
      if (diff === 5) {
        const altRootName = otherName;
        const symbol = `${altRootName}5/${rootName}`;
        const primary = {
          symbol,
          rootPc: otherPc,
          rootName: altRootName,
          bassPc: rootPc,
          bassName: rootName,
          isSlash: true,
          quality: CHORD_QUALITIES.find(q => q.id === '5'),
          krName: `${altRootName} 파워 코드 (5음 베이스 전위)`,
          omittedIntervals: [],
          matchType: 'exact',
          breakdown: [
            { pc: otherPc, note: altRootName, interval: 'R', isRoot: true, isBass: false },
            { pc: rootPc, note: rootName, interval: '5', isRoot: false, isBass: true }
          ]
        };
        return {
          status: 'valid',
          isValidChord: true,
          verdictTitle: `${symbol} (4도 파워 코드)로 표현 가능`,
          verdictSubtitle: `완전 4도 음정이며, ${altRootName}를 루트로 볼 때 5음 베이스 파워 코드(${symbol})로 표현할 수 있습니다.`,
          uniqueNotes,
          bassMarker,
          explicitRootMarker,
          sameStringConflict,
          primary,
          alternatives: [],
          nearMatches: []
        };
      }

      const ivInfo = TWO_NOTE_INTERVAL_NAMES[diff] || { code: '?', kr: '2음 음정' };
      return {
        status: 'dyad',
        isValidChord: false,
        verdictTitle: `${ivInfo.kr} (${rootName} - ${otherName})`,
        verdictSubtitle: '2개의 음만으로는 표준 코드가 성립하지 않습니다. 3도 또는 5도 구성음을 추가해 보세요.',
        uniqueNotes,
        bassMarker,
        explicitRootMarker,
        sameStringConflict,
        primary: null,
        alternatives: [],
        nearMatches: []
      };
    }

    // 케이스 3: 고유 음 3개 이상 -> 모든 가능한 루트 & 코드 공식 대조
    const exactMatches = [];
    const omittedMatches = [];
    const nearMatches = [];

    const candidateRoots = [...uniquePcs];
    const uniquePcSet = new Set(uniquePcs);

    for (const rootPc of candidateRoots) {
      const rootName = pcToNoteMap.get(rootPc);
      const isSlash = bassPc !== rootPc;
      const bassName = pcToNoteMap.get(bassPc);
      const presentIntervals = new Set(uniquePcs.map(pc => ((pc - rootPc) % 12 + 12) % 12));

      for (const quality of CHORD_QUALITIES) {
        if (quality.id === '5') continue; // 3음 이상에서는 파워 코드 제외

        const reqSet = new Set(quality.intervals);
        const optSet = new Set(quality.optional || []);

        const extraIntervals = [];
        for (const iv of presentIntervals) {
          if (!reqSet.has(iv)) extraIntervals.push(iv);
        }

        const missingRequired = [];
        const missingOptional = [];
        for (const iv of quality.intervals) {
          if (!presentIntervals.has(iv)) {
            if (optSet.has(iv)) missingOptional.push(iv);
            else missingRequired.push(iv);
          }
        }

        const labels = quality.labels || DEFAULT_INTERVAL_LABELS;
        const breakdown = uniquePcs
          .map(pc => {
            const iv = ((pc - rootPc) % 12 + 12) % 12;
            return {
              pc,
              note: pcToNoteMap.get(pc),
              interval: labels[iv] || DEFAULT_INTERVAL_LABELS[iv],
              iv,
              isRoot: pc === rootPc,
              isBass: pc === bassPc,
              isExtra: !reqSet.has(iv)
            };
          })
          .sort((a, b) => a.iv - b.iv);

        // 1) 완전 일치 (추가음 0, 누락 0)
        if (extraIntervals.length === 0 && missingRequired.length === 0 && missingOptional.length === 0) {
          let score = 200 - quality.priority * 1.5;
          if (!isSlash) score += 35; // 기본위치(루트=베이스) 강력 선호
          if (explicitRootPc !== null && explicitRootPc === rootPc) score += 45; // 사용자 지정 루트 존중
          if (explicitRootPc !== null && explicitRootPc !== rootPc) score -= 10;

          const symbol = `${rootName}${quality.symbol}${isSlash ? '/' + bassName : ''}`;
          exactMatches.push({
            symbol,
            rootPc,
            rootName,
            bassPc,
            bassName,
            isSlash,
            quality,
            krName: `${rootName} ${quality.krName}${isSlash ? ` (${bassName} 베이스 전위)` : ''}`,
            omittedIntervals: [],
            extraNotes: [],
            missingNotes: [],
            matchType: 'exact',
            breakdown,
            score
          });
        }
        // 2) 선택음(5음 등) 생략 일치 (기타에서 흔히 쓰이는 유효 보이싱)
        else if (extraIntervals.length === 0 && missingRequired.length === 0 && missingOptional.length > 0) {
          let score = 155 - quality.priority * 1.5 - missingOptional.length * 14;
          if (!isSlash) score += 30;
          if (explicitRootPc !== null && explicitRootPc === rootPc) score += 40;

          const omittedLabels = missingOptional.map(iv => labels[iv] || DEFAULT_INTERVAL_LABELS[iv]);
          const omitTag = omittedLabels.map(l => `no${l}`).join(',');
          const symbol = `${rootName}${quality.symbol}${isSlash ? '/' + bassName : ''} (${omitTag})`;
          omittedMatches.push({
            symbol,
            cleanSymbol: `${rootName}${quality.symbol}${isSlash ? '/' + bassName : ''}`,
            rootPc,
            rootName,
            bassPc,
            bassName,
            isSlash,
            quality,
            krName: `${rootName} ${quality.krName} (${omittedLabels.join(', ')}음 생략)`,
            omittedIntervals: omittedLabels,
            extraNotes: [],
            missingNotes: missingOptional.map(iv => pcToName((rootPc + iv) % 12, rootName.includes('b'))),
            matchType: 'omitted',
            breakdown,
            score
          });
        }
        // 3) 근사 코드 후보 (추가음/누락음 합쳐서 1~2개 이내)
        else {
          const totalDiff = extraIntervals.length + missingRequired.length;
          if (totalDiff <= 2 && quality.priority <= 22) {
            let score = 90 - totalDiff * 22 - quality.priority * 1.2 - missingOptional.length * 6;
            if (!isSlash) score += 16;
            if (explicitRootPc !== null && explicitRootPc === rootPc) score += 20;

            const preferFlats = rootName.includes('b');
            const extraNotes = extraIntervals.map(iv => pcToNoteMap.get((rootPc + iv) % 12));
            const missingNotes = missingRequired.map(iv => pcToName((rootPc + iv) % 12, preferFlats));
            const symbol = `${rootName}${quality.symbol}${isSlash ? '/' + bassName : ''}`;

            nearMatches.push({
              symbol,
              rootPc,
              rootName,
              bassPc,
              bassName,
              isSlash,
              quality,
              krName: `${rootName} ${quality.krName}`,
              omittedIntervals: [],
              extraNotes,
              missingNotes,
              matchType: 'near',
              breakdown,
              score
            });
          }
        }
      }
    }

    // 중복 심볼 제거 헬퍼
    const dedupeBySymbol = (list) => {
      const seen = new Set();
      return list.filter(item => {
        if (seen.has(item.symbol)) return false;
        seen.add(item.symbol);
        return true;
      });
    };

    exactMatches.sort((a, b) => b.score - a.score);
    omittedMatches.sort((a, b) => b.score - a.score);
    nearMatches.sort((a, b) => b.score - a.score);

    const validList = dedupeBySymbol([...exactMatches, ...omittedMatches]);
    const matchedScales = detectMatchingScales(uniquePcs, explicitRootPc, bassPc);

    // 같은 줄에 여러 음이 찍혀 있고(스케일 박스 형태) 정확히 일치하는 스케일이 있으면 스케일로 우선 안내
    if (sameStringConflict && matchedScales.length > 0) {
      const topScale = matchedScales[0];
      return {
        status: 'scale_match',
        isValidChord: false,
        verdictTitle: `🎹 스케일 일치: ${topScale.title}`,
        verdictSubtitle: `같은 줄에 여러 음이 배치된 ${topScale.fullTitle} 구성음(${uniquePcs.length}음)입니다.`,
        uniqueNotes,
        bassMarker,
        explicitRootMarker,
        sameStringConflict,
        primary: null,
        alternatives: [],
        nearMatches: [],
        matchedScales
      };
    }

    if (validList.length > 0) {
      const primary = validList[0];
      const alternatives = validList.slice(1, 6);
      const isOmitted = primary.matchType === 'omitted';

      let subtitle = `${primary.krName}`;
      if (isOmitted) {
        subtitle += ` · 기타 보이싱에서 자주 생략하는 ${primary.omittedIntervals.join(', ')}음이 빠져 있지만 유효한 코드입니다.`;
      } else if (primary.isSlash) {
        subtitle += ` · 최저음이 ${primary.bassName}인 전위(슬래시) 코드입니다.`;
      } else {
        subtitle += ` · 모든 구성음이 정확히 일치합니다.`;
      }

      if (sameStringConflict) {
        subtitle += ' (참고: 같은 줄에 여러 음이 있어 동시 스트럼은 어렵습니다.)';
      }

      return {
        status: isOmitted ? 'valid_omitted' : 'valid',
        isValidChord: true,
        verdictTitle: `${primary.symbol} 코드로 표현 가능`,
        verdictSubtitle: subtitle,
        uniqueNotes,
        bassMarker,
        explicitRootMarker,
        sameStringConflict,
        primary,
        alternatives,
        nearMatches: []
      };
    }

    // 표준 코드에 일치하지 않는 경우 -> 스케일(음계) 일치 여부도 함께 확인
    const topNear = dedupeBySymbol(nearMatches).slice(0, 3);

    if (matchedScales.length > 0) {
      const topScale = matchedScales[0];
      return {
        status: 'scale_match',
        isValidChord: false,
        verdictTitle: `🎹 스케일 일치: ${topScale.title}`,
        verdictSubtitle: `단일 코드보다는 ${topScale.fullTitle} 구성음(${uniquePcs.length}음)과 정확히 일치합니다.`,
        uniqueNotes,
        bassMarker,
        explicitRootMarker,
        sameStringConflict,
        primary: null,
        alternatives: [],
        nearMatches: topNear,
        matchedScales
      };
    }

    const reason = uniquePcs.length >= 6
      ? `선택된 고유 음이 ${uniquePcs.length}개로 너무 많아 단일 코드보다는 스케일(음계)에 가깝습니다.`
      : '선택된 음 조합이 표준 코드 공식과 정확히 일치하지 않습니다 (비화성음/불협화음 포함).';

    return {
      status: 'not_chord',
      isValidChord: false,
      verdictTitle: '표준 코드로 표현하기 어렵습니다',
      verdictSubtitle: reason,
      uniqueNotes,
      bassMarker,
      explicitRootMarker,
      sameStringConflict,
      primary: null,
      alternatives: [],
      nearMatches: topNear,
      matchedScales: []
    };
  }

  function detectMatchingScales(uniquePcs, explicitRootPc, bassPc) {
    if (!uniquePcs || uniquePcs.length < 5) return [];
    const pcSet = new Set(uniquePcs);
    const matches = [];

    for (const rootPc of uniquePcs) {
      for (let sIdx = 0; sIdx < SCALE_DEFINITIONS.length; sIdx++) {
        const scale = SCALE_DEFINITIONS[sIdx];
        if (scale.intervals.length !== pcSet.size) continue;
        const allMatch = scale.intervals.every(iv => pcSet.has((rootPc + iv) % 12));
        if (!allMatch) continue;

        let score = 100 - sIdx * 3;
        if (explicitRootPc !== null && explicitRootPc === rootPc) score += 50;
        if (bassPc !== null && bassPc === rootPc) score += 20;

        const info = getScaleInfo(rootPc, scale.id);
        matches.push({ ...info, score });
      }
    }

    matches.sort((a, b) => b.score - a.score);
    return matches.slice(0, 4);
  }

  // =========================================================================
  // 기능 4: 키(Key) & 스케일(Scale) 구성음 및 다이아토닉 코드 이론 엔진
  // =========================================================================
  const KEY_OPTIONS = [
    { pc: 0, label: 'C', preferFlats: false },
    { pc: 1, label: 'Db', altLabel: 'C#', preferFlats: true },
    { pc: 2, label: 'D', preferFlats: false },
    { pc: 3, label: 'Eb', altLabel: 'D#', preferFlats: true },
    { pc: 4, label: 'E', preferFlats: false },
    { pc: 5, label: 'F', preferFlats: true },
    { pc: 6, label: 'F#', altLabel: 'Gb', preferFlats: false },
    { pc: 7, label: 'G', preferFlats: false },
    { pc: 8, label: 'Ab', altLabel: 'G#', preferFlats: true },
    { pc: 9, label: 'A', preferFlats: false },
    { pc: 10, label: 'Bb', altLabel: 'A#', preferFlats: true },
    { pc: 11, label: 'B', preferFlats: false }
  ];

  // 메이저 키 조표 정보 (pc 기준)
  const MAJOR_KEY_SIGNATURES = {
    0: '조표 없음',
    7: '♯ 1개 (F#)',
    2: '♯ 2개 (F#, C#)',
    9: '♯ 3개 (F#, C#, G#)',
    4: '♯ 4개 (F#, C#, G#, D#)',
    11: '♯ 5개 (F#, C#, G#, D#, A#)',
    6: '♯ 6개 (F#, C#, G#, D#, A#, E#)',
    5: '♭ 1개 (Bb)',
    10: '♭ 2개 (Bb, Eb)',
    3: '♭ 3개 (Bb, Eb, Ab)',
    8: '♭ 4개 (Bb, Eb, Ab, Db)',
    1: '♭ 5개 (Bb, Eb, Ab, Db, Gb)'
  };

  const SCALE_DEFINITIONS = [
    {
      id: 'major',
      name: '메이저 (Major / Ionian)',
      shortName: 'Major',
      intervals: [0, 2, 4, 5, 7, 9, 11],
      degrees: ['R', '2', '3', '4', '5', '6', '7'],
      diatonicQualities: ['', 'm', 'm', '', '', 'm', 'dim'],
      diatonicRomans: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
    },
    {
      id: 'minor',
      name: '내추럴 마이너 (Natural Minor)',
      shortName: 'Minor',
      intervals: [0, 2, 3, 5, 7, 8, 10],
      degrees: ['R', '2', 'b3', '4', '5', 'b6', 'b7'],
      diatonicQualities: ['m', 'dim', '', 'm', 'm', '', ''],
      diatonicRomans: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII']
    },
    {
      id: 'harmonic_minor',
      name: '하모닉 마이너 (Harmonic Minor)',
      shortName: 'Harmonic Minor',
      intervals: [0, 2, 3, 5, 7, 8, 11],
      degrees: ['R', '2', 'b3', '4', '5', 'b6', '7'],
      diatonicQualities: ['m', 'dim', 'aug', 'm', '', '', 'dim'],
      diatonicRomans: ['i', 'ii°', 'III+', 'iv', 'V', 'VI', 'vii°']
    },
    {
      id: 'melodic_minor',
      name: '멜로딕 마이너 (Melodic Minor)',
      shortName: 'Melodic Minor',
      intervals: [0, 2, 3, 5, 7, 9, 11],
      degrees: ['R', '2', 'b3', '4', '5', '6', '7'],
      diatonicQualities: ['m', 'm', 'aug', '', '', 'dim', 'dim'],
      diatonicRomans: ['i', 'ii', 'III+', 'IV', 'V', 'vi°', 'vii°']
    },
    {
      id: 'major_pentatonic',
      name: '메이저 펜타토닉 (Major Pentatonic)',
      shortName: 'Major Pentatonic',
      intervals: [0, 2, 4, 7, 9],
      degrees: ['R', '2', '3', '5', '6'],
      diatonicQualities: null,
      diatonicRomans: null
    },
    {
      id: 'minor_pentatonic',
      name: '마이너 펜타토닉 (Minor Pentatonic)',
      shortName: 'Minor Pentatonic',
      intervals: [0, 3, 5, 7, 10],
      degrees: ['R', 'b3', '4', '5', 'b7'],
      diatonicQualities: null,
      diatonicRomans: null
    },
    {
      id: 'blues',
      name: '블루스 스케일 (Minor Blues)',
      shortName: 'Blues',
      intervals: [0, 3, 5, 6, 7, 10],
      degrees: ['R', 'b3', '4', 'b5', '5', 'b7'],
      diatonicQualities: null,
      diatonicRomans: null
    },
    {
      id: 'dorian',
      name: '도리안 (Dorian Mode)',
      shortName: 'Dorian',
      intervals: [0, 2, 3, 5, 7, 9, 10],
      degrees: ['R', '2', 'b3', '4', '5', '6', 'b7'],
      diatonicQualities: ['m', 'm', '', '', 'm', 'dim', ''],
      diatonicRomans: ['i', 'ii', 'III', 'IV', 'v', 'vi°', 'VII']
    },
    {
      id: 'mixolydian',
      name: '믹솔리디안 (Mixolydian Mode)',
      shortName: 'Mixolydian',
      intervals: [0, 2, 4, 5, 7, 9, 10],
      degrees: ['R', '2', '3', '4', '5', '6', 'b7'],
      diatonicQualities: ['', 'm', 'dim', '', 'm', 'm', ''],
      diatonicRomans: ['I', 'ii', 'iii°', 'IV', 'v', 'vi', 'VII']
    },
    {
      id: 'lydian',
      name: '리디안 (Lydian Mode)',
      shortName: 'Lydian',
      intervals: [0, 2, 4, 6, 7, 9, 11],
      degrees: ['R', '2', '3', '#4', '5', '6', '7'],
      diatonicQualities: ['', '', 'm', 'dim', '', 'm', 'm'],
      diatonicRomans: ['I', 'II', 'iii', '#iv°', 'V', 'vi', 'vii']
    },
    {
      id: 'phrygian',
      name: '프리지안 (Phrygian Mode)',
      shortName: 'Phrygian',
      intervals: [0, 1, 3, 5, 7, 8, 10],
      degrees: ['R', 'b2', 'b3', '4', '5', 'b6', 'b7'],
      diatonicQualities: ['m', '', '', 'm', 'dim', '', 'm'],
      diatonicRomans: ['i', 'II', 'III', 'iv', 'v°', 'VI', 'vii']
    }
  ];

  function getScaleInfo(rootPc, scaleId = 'major') {
    const normRoot = ((rootPc % 12) + 12) % 12;
    const scale = SCALE_DEFINITIONS.find(s => s.id === scaleId) || SCALE_DEFINITIONS[0];
    const keyOpt = KEY_OPTIONS.find(k => k.pc === normRoot) || KEY_OPTIONS[0];

    // 마이너/블루스 계열은 표준 조표 기준(Dm, Gm, Cm, Fm, Bbm, Ebm -> 플랫 / Am, Em, Bm, F#m, C#m, G#m -> 샤프)
    let preferFlats = keyOpt.preferFlats;
    if (scaleId === 'minor' || scaleId === 'harmonic_minor' || scaleId === 'melodic_minor' || scaleId === 'minor_pentatonic' || scaleId === 'blues' || scaleId === 'phrygian') {
      const MINOR_FLAT_ROOTS = new Set([0, 2, 3, 5, 7, 10]); // Cm, Dm, Ebm, Fm, Gm, Bbm
      preferFlats = MINOR_FLAT_ROOTS.has(normRoot);
    }

    const rootName = pcToName(normRoot, preferFlats);
    const notes = scale.intervals.map((iv, idx) => {
      const pc = (normRoot + iv) % 12;
      return {
        pc,
        interval: iv,
        degree: scale.degrees[idx],
        name: pcToName(pc, preferFlats),
        isRoot: iv === 0
      };
    });

    const pcMap = new Map();
    notes.forEach(n => pcMap.set(n.pc, n));

    let keySignatureText = '';
    if (scale.id === 'major') {
      keySignatureText = MAJOR_KEY_SIGNATURES[normRoot] || '';
    } else if (scale.id === 'minor') {
      const relMajorPc = (normRoot + 3) % 12;
      const relMajorName = pcToName(relMajorPc, FLAT_PREF_ROOTS.has(relMajorPc));
      keySignatureText = `${MAJOR_KEY_SIGNATURES[relMajorPc] || ''} · 나란한조 ${relMajorName} Major`;
    }

    const diatonicChords = (scale.diatonicQualities && scale.diatonicRomans)
      ? notes.map((n, idx) => ({
          roman: scale.diatonicRomans[idx],
          symbol: `${n.name}${scale.diatonicQualities[idx]}`,
          rootPc: n.pc,
          rootName: n.name
        }))
      : [];

    return {
      rootPc: normRoot,
      rootName,
      preferFlats,
      scale,
      title: `${rootName} ${scale.shortName}`,
      fullTitle: `${rootName} ${scale.name}`,
      keySignatureText,
      notes,
      pcMap,
      diatonicChords
    };
  }

  // 현재 지판 마커들을 기타 TAB 문자열(6번줄 -> 1번줄)로 요약
  function getTabFromMarkers(markersInput) {
    const markers = Array.isArray(markersInput) ? markersInput : Array.from(markersInput || []);
    const byString = [[], [], [], [], [], []];
    for (const m of markers) {
      if (m.stringIndex >= 0 && m.stringIndex <= 5) {
        byString[m.stringIndex].push(m.fret);
      }
    }
    // 6번줄(index 5) -> 1번줄(index 0) 순서
    const parts = [];
    for (let s = 5; s >= 0; s--) {
      const frets = byString[s].sort((a, b) => a - b);
      if (frets.length === 0) parts.push('x');
      else if (frets.length === 1) parts.push(String(frets[0]));
      else parts.push(frets.join('/'));
    }
    return parts.join(' ');
  }

  global.ChordEngine = {
    CHORD_QUALITIES,
    KEY_OPTIONS,
    SCALE_DEFINITIONS,
    getScaleInfo,
    parseChordQuery,
    getSuggestions,
    findVoicings,
    frets6to1ToMarkers,
    formatTabString,
    getTabFromMarkers,
    verifyChord,
    pcToName
  };
})(window);
