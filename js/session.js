const SESSION_KEYS = {
  patientId: 'fhirLearnPatientId',
  encounterId: 'fhirLearnEncounterId',
  userCode: 'fhirLearnUserCode',
  userName: 'fhirLearnUserName'
};

function saveSession({ patientId, encounterId, userCode, userName }) {
  sessionStorage.setItem(SESSION_KEYS.patientId, patientId);
  sessionStorage.setItem(SESSION_KEYS.encounterId, encounterId);
  sessionStorage.setItem(SESSION_KEYS.userCode, userCode);
  sessionStorage.setItem(SESSION_KEYS.userName, userName);
}

function getSession() {
  return {
    patientId: sessionStorage.getItem(SESSION_KEYS.patientId),
    encounterId: sessionStorage.getItem(SESSION_KEYS.encounterId),
    userCode: sessionStorage.getItem(SESSION_KEYS.userCode),
    userName: sessionStorage.getItem(SESSION_KEYS.userName)
  };
}

function hasActiveSession() {
  const s = getSession();
  return Boolean(s.patientId && s.encounterId);
}

function redirectToEntryIfNoSession() {
  if (!hasActiveSession()) {
    window.location.href = 'index.html';
  }
}

// 公開 HAPI 測試伺服器的搜尋索引（GET 查詢用）在寫入後可能有短暫延遲，
// 這裡在本地先記一份「剛完成」的紀錄，跟伺服器資料合併，避免完成關卡後
// 立刻跳轉查詢時因索引還沒跟上而顯示「未完成」。
const LOCAL_COMPLETIONS_KEY = 'fhirLearnLocalCompletions';

function saveLocalCompletion(lessonId, score) {
  const map = getLocalCompletions();
  map[lessonId] = { score, effectiveDateTime: new Date().toISOString() };
  sessionStorage.setItem(LOCAL_COMPLETIONS_KEY, JSON.stringify(map));
}

function getLocalCompletions() {
  try {
    return JSON.parse(sessionStorage.getItem(LOCAL_COMPLETIONS_KEY) || '{}');
  } catch {
    return {};
  }
}

function mergeLocalCompletions(serverMap) {
  const local = getLocalCompletions();
  const merged = { ...serverMap };
  Object.keys(local).forEach((lessonId) => {
    const existing = merged[lessonId];
    if (!existing || local[lessonId].effectiveDateTime > existing.effectiveDateTime) {
      merged[lessonId] = local[lessonId];
    }
  });
  return merged;
}
