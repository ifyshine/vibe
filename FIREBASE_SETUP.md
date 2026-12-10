# ☁️ Firebase 클라우드 동기화 설정 가이드 (3분 완료)

`menu-picker`의 메뉴 목록과 뽑기 기록을 **PC ↔ 모바일(여러 기기)**에서 Google 계정으로 실시간 자동 동기화하기 위한 설정 방법입니다. (Spark 무료 플랜 사용, 비활성 일시정지 없음)

---

## 1단계: Firebase 프로젝트 & 웹 앱 생성
1. [Firebase 콘솔](https://console.firebase.google.com/)에 접속해 **프로젝트 추가**를 클릭합니다. (Google 애널리틱스는 꺼도 됩니다.)
2. 프로젝트 홈에서 **`</>` (웹 앱 추가)** 아이콘을 클릭하고 앱 닉네임(예: `focus-life-portal`)을 입력해 등록합니다.
3. 화면에 표시되는 `firebaseConfig` 객체 값을 복사해 둡니다.

---

## 2단계: Google 로그인 활성화 + GitHub Pages 도메인 승인
1. 좌측 메뉴 **빌드 → Authentication → 시작하기**를 클릭합니다.
2. **Sign-in method(로그인 방법)** 탭에서 **Google**을 선택하고 **사용 설정**을 켠 뒤 저장합니다.
3. **Settings(설정) → 승인된 도메인(Authorized domains)** 탭에서 **도메인 추가**를 눌러 GitHub Pages 도메인을 추가합니다:
   - 예: `ifyshine.github.io`
   - *(로컬 테스트용 `localhost`는 기본 등록되어 있습니다.)*

---

## 3단계: Firestore 데이터베이스 생성 & 보안 규칙 적용
1. 좌측 메뉴 **빌드 → Firestore Database → 데이터베이스 만들기**를 클릭합니다.
   - 위치: `asia-northeast3 (서울)` 추천
   - 시작 모드: **프로덕션 모드**로 시작
2. 생성 완료 후 상단 **규칙(Rules)** 탭으로 이동해 아래 보안 규칙을 그대로 붙여넣고 **게시**를 클릭합니다:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 로그인한 본인(UID)의 데이터만 읽고 쓸 수 있도록 잠금
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 4단계: 안전한 API 키 관리 (GitHub Secrets & 로컬 `.env`)

> ⚠️ **절대 `firebase-config.js`에 실제 `apiKey`를 직접 입력해 커밋하지 마세요.**

### A. Google Cloud Console 키 제한 설정 (권장)
1. [Google Cloud Console → 사용자 인증 정보](https://console.cloud.google.com/apis/credentials)에서 재발급한 브라우저 키를 클릭합니다.
2. **애플리케이션 제한사항 → 웹사이트** 선택 후 허용 도메인 추가:
   - `https://ifyshine.github.io/*`
   - `http://localhost:*`
3. **API 제한사항 → 키 제한** 선택 후 Firebase Auth(Identity Toolkit API), Cloud Firestore API 등 필요한 API만 허용하고 저장합니다.

### B. GitHub Pages 배포용 시크릿 등록
1. GitHub 저장소 → **Settings → Secrets and variables → Actions → New repository secret**
   - Name: `FIREBASE_API_KEY`
   - Secret: 재발급한 Firebase Web API 키 입력 후 저장
2. GitHub 저장소 → **Settings → Pages → Build and deployment → Source**를 **`GitHub Actions`**로 변경합니다.
3. 이후 `main` 브랜치에 푸시하면 [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml)이 빌드 시점에만 키를 `dist/firebase-config.js`에 주입해 배포합니다.

### C. 로컬 테스트 (`.env` 사용)
1. `.env.example`을 복사해 `.env` 파일을 만들고 `FIREBASE_API_KEY`를 입력합니다. (`.env`는 `.gitignore`에 등록되어 Git에 올라가지 않습니다.)
2. `node scripts/inject-firebase-config.mjs`를 실행한 뒤 `dist/` 폴더를 로컬 서버로 열어 테스트합니다.
