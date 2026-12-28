# 🚀 Focus & Life Web Applications Portal

생산성과 매일의 라이프스타일을 높여주는 모던 웹 애플리케이션 모음 저장소입니다.

## 📂 저장소 구조

```text
git_vibe/
├── index.html            # 프로젝트 통합 메인 대시보드 포털
├── firebase-config.js    # ☁️ Firebase 공유 설정 파일
├── firebase-sync.js      # ☁️ Firebase 공용 실시간 동기화 헬퍼
├── FIREBASE_SETUP.md     # ☁️ Firebase 클라우드 동기화 설정 가이드
├── pomodoro/             # 🍅 뽀모도로 타이머 & 투두 앱
│   ├── index.html
│   └── README.md
├── menu-picker/          # 🍱 오늘 뭐 먹지? 랜덤 메뉴 추천기 앱
│   ├── index.html
│   └── README.md
├── guitar-fretboard/     # 🎸 기타 지판 다이어그램 스튜디오
│   ├── index.html
│   ├── style.css
│   ├── audio.js
│   ├── fretboard.js
│   ├── chords.js
│   └── app.js
└── guitar-practice/      # 🎧 기타 연습 스튜디오
    ├── index.html
    ├── style.css
    ├── app.js
    ├── audio-backing.js
    ├── drive-sync.js
    ├── metronome.js
    ├── storage.js
    └── youtube-player.js
```

---

## 🛠️ 제공 서비스 소개

### 1. 🍅 FocusPulse (뽀모도로 타이머 & 할 일 관리)
- **위치**: [`pomodoro/index.html`](pomodoro/index.html)
- **주요 기능**:
  - 25분 집중, 5분/15분 휴식 몰입 타이머 (원형 SVG 애니메이션)
  - 웹 오디오 API 알림음 및 브라우저 팝업 알림
  - 할 일(Todo) 목록 작성, 뽀모도로 목표 🎯 지정 및 예상/완료 카운터
  - Firebase(Google 로그인 + Firestore) 기반 할 일·설정·통계 실시간 기기 동기화

### 2. 🍱 MenuPicker (오늘 뭐 먹지? 랜덤 메뉴 추천기)
- **위치**: [`menu-picker/index.html`](menu-picker/index.html)
- **주요 기능**:
  - 슬롯머신 룰렛 애니메이션 & 팡파레 효과음
  - 카테고리별(한식/중식/일식/양식/분식/디저트) 메뉴 필터링
  - 당첨 메뉴 네이버 지도 및 배달 앱 연결 검색
  - Firebase(Google 로그인 + Firestore) 기반 여러 기기 실시간 메뉴 동기화 ([설정 가이드](FIREBASE_SETUP.md))

### 3. 🎸 기타 지판 스튜디오 (Guitar Fretboard Studio)
- **위치**: [`guitar-fretboard/index.html`](guitar-fretboard/index.html)
- **주요 기능**:
  - 코드 검색(`C`, `Am7`, `Fmaj7`, `D/F#`, `F#m7b5` 등) 및 여러 프렛 포지션 보이싱 전환
  - **키(Key) & 스케일 2옥타브 피아노 건반 뷰어** (12키 × 11스케일/모드, 조표, 피아노 사운드 연주, 다이아토닉 코드 클릭 연동, 기타 지판 음 동시 오버레이)
  - 지판에 찍은 음의 코드 성립 여부·코드명·전위·구성음 도수 실시간 검증
  - 사용자 커스텀 코드 폼 저장·불러오기·미리듣기 (`localStorage` + Firebase 실시간 기기 동기화)
  - 클릭으로 음 생성, 루트음 지정, Web Audio API 기타 사운드 & 전체 스트럼 연주
  - 고화질 PNG 이미지 저장 및 클립보드 복사 지원

### 4. 🎧 기타 연습 스튜디오 (Guitar Practice Studio)
- **위치**: [`guitar-practice/index.html`](guitar-practice/index.html)
- **주요 기능**:
  - Guitar Pro·PDF·이미지·텍스트 타브 악보와 유튜브/MP3 배킹 트랙을 한 화면에서 함께 보기
  - 음정 유지 속도 조절과 A-B 구간 반복으로 어려운 구간 집중 연습
  - 정밀 메트로놈과 트랙 음소거
  - Google Drive 동기화로 배킹 트랙(MP3)과 타브(GP/PDF) 파일 관리

---

## 🚀 실행 방법

웹 브라우저에서 `index.html` 또는 각 앱 폴더의 `index.html`을 열어 즉시 실행할 수 있습니다.

```bash
# 통합 포털 바로 열기 (macOS 예시)
open index.html

# 뽀모도로 타이머 앱 바로 열기
open pomodoro/index.html
```

---
© 2026 Focus & Life Suite. All rights reserved.

## 🎨 Tailwind CSS 빌드

Tailwind는 CDN 스크립트 대신 빌드된 `tailwind.css`를 사용합니다. HTML에 새 클래스를 추가했다면 로컬 확인 전에 다시 빌드하세요. (GitHub Pages 배포 시에는 자동으로 빌드됩니다.)

```bash
npm ci --ignore-scripts
npm run build:css
```
