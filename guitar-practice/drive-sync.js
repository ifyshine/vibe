// Google Drive API v3 연동 모듈 (drive.file 범위 전용)
// - 내 드라이브 > "vibe" > "🎸 Guitar Practice Studio" > "<곡명>" 폴더를 자동 생성해 깔끔하게 보관
// - MP3/WAV 배킹 트랙, Guitar Pro(.gp), PDF/이미지 파일을 Resumable Upload로 안전하게 업로드/다운로드

(function attachDriveSync(global) {
  const TOP_FOLDER_NAME = 'vibe';
  const APP_FOLDER_NAME = '🎸 Guitar Practice Studio';
  const ROOT_FOLDER_NAME = `${TOP_FOLDER_NAME} / ${APP_FOLDER_NAME}`;
  const DRIVE_API = 'https://www.googleapis.com/drive/v3';
  const DRIVE_UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3';
  const FOLDER_MIME = 'application/vnd.google-apps.folder';

  class DriveApiError extends Error {
    constructor(message, status = 0, code = '') {
      super(message);
      this.name = 'DriveApiError';
      this.status = status;
      this.code = code;
    }
  }

  function sanitizeFolderName(name) {
    const cleaned = String(name || '')
      .replace(/[\\/:*?"<>|]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return cleaned.slice(0, 80) || '새 연습곡';
  }

  function escapeDriveQueryStr(val) {
    return String(val || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  }

  async function driveJsonRequest(token, path, options = {}) {
    if (!token) throw new DriveApiError('Google Drive 연결이 필요합니다.', 401, 'NO_TOKEN');
    const res = await fetch(`${DRIVE_API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { 'Content-Type': 'application/json; charset=utf-8' } : {}),
        ...(options.headers || {})
      }
    });

    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      const apiMsg = data?.error?.message || `Google Drive API 오류 (HTTP ${res.status})`;
      const code = res.status === 401
        ? 'AUTH_EXPIRED'
        : (res.status === 403 && apiMsg.toLowerCase().includes('not been used in project')
          ? 'API_NOT_ENABLED'
          : 'DRIVE_ERROR');
      throw new DriveApiError(apiMsg, res.status, code);
    }

    return data;
  }

  async function verifyFolderExists(token, folderId, expectedParentId = '') {
    if (!folderId) return null;
    try {
      const meta = await driveJsonRequest(token, `/files/${encodeURIComponent(folderId)}?fields=id,name,trashed,parents`);
      if (!meta || !meta.id || meta.trashed) return null;
      if (expectedParentId && Array.isArray(meta.parents) && !meta.parents.includes(expectedParentId)) {
        return null;
      }
      return meta.id;
    } catch (err) {
      if (err.status === 404) return null;
      throw err;
    }
  }

  async function findOrCreateFolder(token, name, parentId = 'root', cachedId = '') {
    const verified = await verifyFolderExists(token, cachedId, parentId !== 'root' ? parentId : '');
    if (verified) return verified;

    const safeName = escapeDriveQueryStr(name);
    const parentClause = parentId === 'root' ? `'root' in parents` : `'${escapeDriveQueryStr(parentId)}' in parents`;
    const q = `name='${safeName}' and mimeType='${FOLDER_MIME}' and ${parentClause} and trashed=false`;

    const list = await driveJsonRequest(
      token,
      `/files?q=${encodeURIComponent(q)}&fields=files(id,name)&pageSize=5`
    );

    if (Array.isArray(list?.files) && list.files.length > 0) {
      return list.files[0].id;
    }

    const body = {
      name,
      mimeType: FOLDER_MIME,
      ...(parentId && parentId !== 'root' ? { parents: [parentId] } : {})
    };

    const created = await driveJsonRequest(token, '/files?fields=id,name', {
      method: 'POST',
      body: JSON.stringify(body)
    });

    return created.id;
  }

  async function ensureRootFolder(token, cachedAppFolderId = '') {
    const vibeFolderId = await findOrCreateFolder(token, TOP_FOLDER_NAME, 'root', '');
    return findOrCreateFolder(token, APP_FOLDER_NAME, vibeFolderId, cachedAppFolderId);
  }

  async function ensureSongFolder(token, rootFolderId, songTitle, cachedSongFolderId = '') {
    const folderName = sanitizeFolderName(songTitle);
    return findOrCreateFolder(token, folderName, rootFolderId, cachedSongFolderId);
  }

  /**
   * Resumable Upload (XMLHttpRequest 사용 — 브라우저 Location 헤더 접근 보장 및 실시간 진행률 제공)
   */
  function uploadFileResumable(token, { folderId, existingFileId = '', fileName, blob, onProgress = () => {} }) {
    return new Promise((resolve, reject) => {
      if (!token) {
        reject(new DriveApiError('Google Drive 연결이 필요합니다.', 401, 'NO_TOKEN'));
        return;
      }

      const mimeType = blob.type || 'application/octet-stream';
      const isUpdate = Boolean(existingFileId);
      const initUrl = isUpdate
        ? `${DRIVE_UPLOAD_API}/files/${encodeURIComponent(existingFileId)}?uploadType=resumable&fields=id,name,mimeType,size`
        : `${DRIVE_UPLOAD_API}/files?uploadType=resumable&fields=id,name,mimeType,size`;

      const metadata = isUpdate
        ? { name: fileName }
        : { name: fileName, parents: [folderId] };

      const initXhr = new XMLHttpRequest();
      initXhr.open(isUpdate ? 'PATCH' : 'POST', initUrl);
      initXhr.setRequestHeader('Authorization', `Bearer ${token}`);
      initXhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8');
      initXhr.setRequestHeader('X-Upload-Content-Type', mimeType);
      initXhr.setRequestHeader('X-Upload-Content-Length', String(blob.size));

      initXhr.onload = () => {
        if (initXhr.status === 404 && isUpdate) {
          // 기존 파일이 삭제됐다면 신규 생성으로 자동 폴백
          uploadFileResumable(token, {
            folderId,
            existingFileId: '',
            fileName,
            blob,
            onProgress
          }).then(resolve, reject);
          return;
        }

        if (initXhr.status !== 200 && initXhr.status !== 201) {
          let msg = `업로드 초기화 실패 (HTTP ${initXhr.status})`;
          try {
            const errJson = JSON.parse(initXhr.responseText || '{}');
            if (errJson?.error?.message) msg = errJson.error.message;
          } catch {}
          const code = initXhr.status === 401
            ? 'AUTH_EXPIRED'
            : (initXhr.status === 403 && msg.toLowerCase().includes('not been used in project')
              ? 'API_NOT_ENABLED'
              : 'UPLOAD_INIT_ERROR');
          reject(new DriveApiError(msg, initXhr.status, code));
          return;
        }

        const sessionUri = initXhr.getResponseHeader('Location');
        if (!sessionUri) {
          reject(new DriveApiError('업로드 세션 URL(Location)을 받지 못했습니다.', 0, 'NO_LOCATION'));
          return;
        }

        const putXhr = new XMLHttpRequest();
        putXhr.open('PUT', sessionUri);
        putXhr.setRequestHeader('Content-Type', mimeType);

        putXhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable && ev.total > 0) {
            onProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };

        putXhr.onload = () => {
          if (putXhr.status === 200 || putXhr.status === 201) {
            try {
              const resJson = JSON.parse(putXhr.responseText || '{}');
              onProgress(100);
              resolve({
                fileId: resJson.id,
                name: resJson.name || fileName,
                mimeType: resJson.mimeType || mimeType,
                size: Number(resJson.size || blob.size),
                updatedAt: Date.now()
              });
            } catch {
              reject(new DriveApiError('업로드 응답을 해석하지 못했습니다.', putXhr.status));
            }
          } else {
            reject(new DriveApiError(`파일 전송 실패 (HTTP ${putXhr.status})`, putXhr.status));
          }
        };

        putXhr.onerror = () => {
          reject(new DriveApiError('네트워크 오류로 Google Drive 업로드에 실패했습니다.', 0, 'NETWORK'));
        };

        putXhr.send(blob);
      };

      initXhr.onerror = () => {
        reject(new DriveApiError('Google Drive 연결 중 네트워크 오류가 발생했습니다.', 0, 'NETWORK'));
      };

      initXhr.send(JSON.stringify(metadata));
    });
  }

  async function downloadFileBlob(token, fileId) {
    if (!token) throw new DriveApiError('Google Drive 연결이 필요합니다.', 401, 'NO_TOKEN');
    const res = await fetch(`${DRIVE_API}/files/${encodeURIComponent(fileId)}?alt=media`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      const code = res.status === 401 ? 'AUTH_EXPIRED' : (res.status === 404 ? 'NOT_FOUND' : 'DOWNLOAD_ERROR');
      throw new DriveApiError(`Google Drive 파일 다운로드 실패 (HTTP ${res.status})`, res.status, code);
    }
    return res.blob();
  }

  async function trashItem(token, id) {
    if (!token || !id) return;
    try {
      await driveJsonRequest(token, `/files/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ trashed: true })
      });
    } catch {}
  }

  function getFolderWebUrl(folderId) {
    if (!folderId) return 'https://drive.google.com/drive/my-drive';
    return `https://drive.google.com/drive/folders/${encodeURIComponent(folderId)}`;
  }

  global.DriveSync = {
    ROOT_FOLDER_NAME,
    DriveApiError,
    ensureRootFolder,
    ensureSongFolder,
    uploadFileResumable,
    downloadFileBlob,
    trashItem,
    getFolderWebUrl
  };
})(window);
