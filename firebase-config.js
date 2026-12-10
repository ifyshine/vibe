// =============================================================================
// Firebase 공유 설정 파일 (Focus & Life Portal 전체 앱 공용)
// =============================================================================
// 보안 원칙:
// - 실제 API 키는 이 파일에 하드코딩하거나 Git에 커밋하지 않습니다.
// - 운영(GitHub Pages): GitHub Actions 배포 시 Repository Secret(FIREBASE_API_KEY)을
//   빌드 산출물에만 주입합니다 (.github/workflows/deploy-pages.yml).
// - 로컬 개발: .env 파일을 생성한 뒤 `node scripts/inject-firebase-config.mjs`로
//   dist/ 폴더에 빌드해 테스트하세요 (.env, dist/는 .gitignore 대상).
// =============================================================================

window.APP_FIREBASE_CONFIG = {
  apiKey: '__FIREBASE_API_KEY__',
  authDomain: 'web-app-ifyshine.firebaseapp.com',
  projectId: 'web-app-ifyshine',
  storageBucket: 'web-app-ifyshine.firebasestorage.app',
  messagingSenderId: '546766668101',
  appId: '1:546766668101:web:d35a56f173156ded013e2c',
  measurementId: 'G-TTMZNGW3NN'
};

window.isFirebaseConfigured = function isFirebaseConfigured() {
  const cfg = window.APP_FIREBASE_CONFIG;
  if (!cfg) return false;
  return Boolean(
    cfg.apiKey &&
    cfg.authDomain &&
    cfg.projectId &&
    !cfg.apiKey.includes('YOUR_') &&
    !cfg.apiKey.includes('__FIREBASE_') &&
    !cfg.projectId.includes('YOUR_')
  );
};
