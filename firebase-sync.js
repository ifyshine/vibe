// =============================================================================
// Firebase 공용 실시간 클라우드 동기화 헬퍼 (Auth + Firestore + 선택적 Google OAuth 스코프)
// =============================================================================
// 사용법:
//   const sync = await window.createFirebaseAppSync({
//     appId: 'guitar-practice',
//     scopes: ['https://www.googleapis.com/auth/drive.file'], // 선택
//     onStatusChange(state, text) {},
//     onAuthChange(user) {},
//     onAccessTokenChange(token) {},
//     onRemoteData(data) {},
//     getLocalPayload() { return { ... }; }
//   });
//   sync.push(payload);
//   sync.toggleAuth();
//   sync.connectScopes(); // 만료된 OAuth 액세스 토큰 재발급
// =============================================================================

window.createFirebaseAppSync = async function createFirebaseAppSync(options) {
  const {
    appId,
    scopes = [],
    onStatusChange = () => {},
    onAuthChange = () => {},
    onAccessTokenChange = () => {},
    onRemoteData = () => {},
    getLocalPayload = () => ({})
  } = options || {};

  const TOKEN_STORAGE_KEY = `firebase_oauth_token_${appId || 'default'}`;

  function loadStoredToken() {
    try {
      const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token && parsed.expiresAt && Date.now() < parsed.expiresAt) {
        return parsed.token;
      }
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      return '';
    } catch {
      return '';
    }
  }

  function saveStoredToken(token) {
    try {
      if (!token) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      } else {
        // Google OAuth 액세스 토큰 유효기간(60분) 기준 여유 있게 50분 캐시
        sessionStorage.setItem(
          TOKEN_STORAGE_KEY,
          JSON.stringify({ token, expiresAt: Date.now() + 50 * 60 * 1000 })
        );
      }
    } catch {}
    onAccessTokenChange(token || '');
  }

  const noopController = {
    configured: false,
    isSignedIn: () => false,
    getAccessToken: () => '',
    clearAccessToken: () => {},
    connectScopes: async () => '',
    push: () => {},
    toggleAuth: () => {}
  };

  if (typeof window.isFirebaseConfigured !== 'function' || !window.isFirebaseConfigured()) {
    onStatusChange('local', '로컬 저장');
    onAuthChange(null);
    return noopController;
  }

  try {
    onStatusChange('syncing', '연결 중...');
    const [
      { initializeApp, getApps },
      { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut, onAuthStateChanged },
      { getFirestore, doc, setDoc, onSnapshot, serverTimestamp }
    ] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js')
    ]);

    const app = getApps().length > 0 ? getApps()[0] : initializeApp(window.APP_FIREBASE_CONFIG);
    const auth = getAuth(app);
    const db = getFirestore(app);

    function createProvider(forceConsent = false) {
      const p = new GoogleAuthProvider();
      for (const s of scopes) {
        if (s) p.addScope(s);
      }
      if (forceConsent) {
        p.setCustomParameters({ prompt: 'consent' });
      }
      return p;
    }

    let currentUser = null;
    let unsubscribeSnapshot = null;
    let isApplyingRemote = false;

    // 모바일 리다이렉트 로그인 결과에서 OAuth 액세스 토큰 회수
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const cred = GoogleAuthProvider.credentialFromResult(result);
          if (cred?.accessToken) {
            saveStoredToken(cred.accessToken);
          }
        }
      })
      .catch((err) => {
        console.warn('Redirect sign-in warning:', err);
      });

    async function push(payload) {
      if (!currentUser || isApplyingRemote) return;
      try {
        onStatusChange('syncing', '저장 중...');
        const ref = doc(db, 'users', currentUser.uid, 'apps', appId);
        await setDoc(ref, {
          ...payload,
          updatedAt: serverTimestamp()
        }, { merge: true });
        onStatusChange('synced', '실시간 동기화');
      } catch (err) {
        console.error(`[${appId}] Firestore 저장 오류:`, err);
        onStatusChange('error', '동기화 오류');
      }
    }

    onAuthStateChanged(auth, (user) => {
      currentUser = user;
      onAuthChange(user);

      if (unsubscribeSnapshot) {
        unsubscribeSnapshot();
        unsubscribeSnapshot = null;
      }

      if (!user) {
        saveStoredToken('');
        onStatusChange('local', '로컬 저장');
        return;
      }

      const cachedToken = loadStoredToken();
      if (cachedToken) {
        onAccessTokenChange(cachedToken);
      }

      onStatusChange('syncing', '동기화 중...');
      const docRef = doc(db, 'users', user.uid, 'apps', appId);

      unsubscribeSnapshot = onSnapshot(docRef, (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          isApplyingRemote = true;
          try {
            onRemoteData(data);
          } finally {
            isApplyingRemote = false;
          }
          onStatusChange('synced', '실시간 동기화');
        } else {
          push(getLocalPayload());
        }
      }, (err) => {
        console.error(`[${appId}] Firestore 구독 오류:`, err);
        onStatusChange('error', '권한/네트워크 오류');
      });
    });

    async function signInWithScopes(forceConsent = false) {
      const provider = createProvider(forceConsent);
      try {
        onStatusChange('syncing', '로그인 중...');
        const result = await signInWithPopup(auth, provider);
        const cred = GoogleAuthProvider.credentialFromResult(result);
        const token = cred?.accessToken || '';
        if (token) saveStoredToken(token);
        onStatusChange('synced', '실시간 동기화');
        return token;
      } catch (err) {
        if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request')) {
          await signInWithRedirect(auth, provider);
          return '';
        }
        console.error(`[${appId}] Google 로그인 오류:`, err);
        onStatusChange('error', '로그인 실패');
        if (err?.code !== 'auth/popup-closed-by-user') {
          alert('Google 로그인에 실패했습니다. 네트워크 또는 브라우저 팝업 차단을 확인해 주세요.');
        }
        return '';
      }
    }

    async function toggleAuth() {
      if (currentUser) {
        if (confirm('로그아웃하고 로컬 저장 모드로 전환할까요?')) {
          saveStoredToken('');
          await signOut(auth);
        }
        return;
      }
      await signInWithScopes(false);
    }

    async function connectScopes() {
      const existing = loadStoredToken();
      if (existing) return existing;
      return signInWithScopes(false);
    }

    return {
      configured: true,
      isSignedIn: () => Boolean(currentUser),
      getAccessToken: () => loadStoredToken(),
      clearAccessToken: () => saveStoredToken(''),
      connectScopes,
      push,
      toggleAuth
    };
  } catch (err) {
    console.error(`[${appId}] Firebase 초기화 실패:`, err);
    onStatusChange('error', '연결 실패');
    return noopController;
  }
};
