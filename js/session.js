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
