const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 排除 0/O/1/I
const USER_CODE_SYSTEM = 'http://fhir-learn-app/user-code';

function generateUserCode() {
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  }
  return code;
}

async function isCodeAvailable(code) {
  const bundle = await fhirGet(
    `Patient?identifier=${encodeURIComponent(USER_CODE_SYSTEM)}|${code}`
  );
  return (bundle.total || 0) === 0;
}

async function generateAvailableCode() {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateUserCode();
    if (await isCodeAvailable(code)) return code;
  }
  throw new Error('多次嘗試都無法產生可用代碼，請重新整理頁面再試一次。');
}

async function createPatient(code, nickname) {
  const patient = await fhirPost('Patient', {
    resourceType: 'Patient',
    identifier: [{ system: USER_CODE_SYSTEM, value: code }],
    name: [{ text: nickname }]
  });
  return patient.id;
}

async function createEncounter(patientId) {
  const encounter = await fhirPost('Encounter', {
    resourceType: 'Encounter',
    status: 'in-progress',
    class: { code: 'AMB' },
    subject: { reference: `Patient/${patientId}` },
    period: { start: new Date().toISOString() }
  });
  return encounter.id;
}

function setStatus(msg, isError = false) {
  const el = document.getElementById('status-msg');
  el.textContent = msg;
  el.classList.toggle('error', isError);
}

async function handleStart() {
  const nicknameInput = document.getElementById('nickname');
  const nickname = nicknameInput.value.trim() || '匿名學習者';
  const startBtn = document.getElementById('start-btn');

  startBtn.disabled = true;
  setStatus('產生學習代碼中...');

  try {
    const code = await generateAvailableCode();

    setStatus('建立學習者資料中...');
    const patientId = await createPatient(code, nickname);

    setStatus('開始這次學習 session...');
    const encounterId = await createEncounter(patientId);

    saveSession({ patientId, encounterId, userCode: code, userName: nickname });

    document.getElementById('entry-form').style.display = 'none';
    const display = document.getElementById('code-display');
    display.style.display = 'block';
    document.getElementById('user-code-text').textContent = code;
  } catch (err) {
    console.error(err);
    setStatus(`發生錯誤：${err.message}`, true);
    startBtn.disabled = false;
  }
}

document.getElementById('start-btn').addEventListener('click', handleStart);

document.getElementById('copy-btn').addEventListener('click', async () => {
  const code = document.getElementById('user-code-text').textContent;
  try {
    await navigator.clipboard.writeText(code);
    setStatus('已複製到剪貼簿！');
  } catch {
    setStatus('複製失敗，請手動選取代碼。', true);
  }
});

document.getElementById('skip-placement-btn').addEventListener('click', () => {
  window.location.href = 'lessons.html';
});

document.getElementById('start-placement-btn').addEventListener('click', () => {
  document.getElementById('entry-card').style.display = 'none';
  startPlacement();
});

function setResumeStatus(msg, isError = false) {
  const el = document.getElementById('resume-status-msg');
  el.textContent = msg;
  el.classList.toggle('error', isError);
}

async function handleResume() {
  const codeInput = document.getElementById('resume-code-input');
  const code = codeInput.value.trim().toUpperCase();
  const resumeBtn = document.getElementById('resume-btn');

  if (!code) {
    setResumeStatus('請輸入學習代碼。', true);
    return;
  }

  resumeBtn.disabled = true;
  setResumeStatus('查詢代碼中...');

  try {
    const bundle = await fhirGet(
      `Patient?identifier=${encodeURIComponent(USER_CODE_SYSTEM)}|${code}`
    );

    if (!bundle.total) {
      setResumeStatus('代碼不存在，請確認輸入是否正確。', true);
      resumeBtn.disabled = false;
      return;
    }

    const patient = bundle.entry[0].resource;
    const patientId = patient.id;
    const userName = (patient.name && patient.name[0] && patient.name[0].text) || '匿名學習者';

    setResumeStatus('開始這次學習 session...');
    const encounterId = await createEncounter(patientId);

    saveSession({ patientId, encounterId, userCode: code, userName });
    window.location.href = 'lessons.html';
  } catch (err) {
    console.error(err);
    setResumeStatus(`發生錯誤：${err.message}`, true);
    resumeBtn.disabled = false;
  }
}

document.getElementById('resume-btn').addEventListener('click', handleResume);
document.getElementById('resume-code-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') handleResume();
});
