// IndexedDB 바이너리 파일 보관(GP / PDF / 이미지 / MP3) + localStorage 곡 메타 관리

(function attachStorage(global) {
  const DB_NAME = 'GuitarPracticeStudioDB_v1';
  const STORE_FILES = 'files';
  const STORAGE_SONGS_KEY = 'guitar_practice_songs_v1';
  const STORAGE_ACTIVE_SONG_KEY = 'guitar_practice_active_song_v1';

  let dbPromise = null;

  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in global)) {
        reject(new Error('IndexedDB를 지원하지 않는 브라우저입니다.'));
        return;
      }
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_FILES)) {
          db.createObjectStore(STORE_FILES, { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbPromise;
  }

  async function saveBlob(songId, kind, fileOrBlob, meta = {}) {
    const db = await openDb();
    const key = `${songId}:${kind}`;
    const record = {
      key,
      songId,
      kind,
      name: meta.name || fileOrBlob?.name || '',
      type: meta.type || fileOrBlob?.type || '',
      blob: fileOrBlob,
      updatedAt: Date.now()
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_FILES, 'readwrite');
      tx.objectStore(STORE_FILES).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getBlob(songId, kind) {
    try {
      const db = await openDb();
      const key = `${songId}:${kind}`;
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FILES, 'readonly');
        const req = tx.objectStore(STORE_FILES).get(key);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      return null;
    }
  }

  async function deleteSongBlobs(songId) {
    try {
      const db = await openDb();
      const kinds = ['gp', 'sheet', 'audio'];
      await new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_FILES, 'readwrite');
        const store = tx.objectStore(STORE_FILES);
        kinds.forEach((k) => store.delete(`${songId}:${k}`));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {}
  }

  function loadSongs() {
    try {
      const raw = localStorage.getItem(STORAGE_SONGS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveSongs(songs) {
    try {
      localStorage.setItem(STORAGE_SONGS_KEY, JSON.stringify(songs));
    } catch {}
  }

  function loadActiveSongId() {
    try {
      return localStorage.getItem(STORAGE_ACTIVE_SONG_KEY) || '';
    } catch {
      return '';
    }
  }

  function saveActiveSongId(id) {
    try {
      localStorage.setItem(STORAGE_ACTIVE_SONG_KEY, id || '');
    } catch {}
  }

  global.PracticeStorage = {
    saveBlob,
    getBlob,
    deleteSongBlobs,
    loadSongs,
    saveSongs,
    loadActiveSongId,
    saveActiveSongId
  };
})(window);
