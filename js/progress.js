const USER_CODE_SYSTEM = 'http://fhir-learn-app/user-code';
const LESSON_CODE_SYSTEM = 'http://fhir-learn-app/lesson-codes';

function setStatus(msg, isError = false) {
  const el = document.getElementById('status-msg');
  el.textContent = msg;
  el.classList.toggle('error', isError);
}

async function queryProgress() {
  const codeInput = document.getElementById('code-input');
  const code = codeInput.value.trim().toUpperCase();
  document.getElementById('result').style.display = 'none';

  if (!code) {
    setStatus('請輸入學習代碼。', true);
    return;
  }

  setStatus('查詢中...');

  try {
    const patientBundle = await fhirGet(
      `Patient?identifier=${encodeURIComponent(USER_CODE_SYSTEM)}|${code}`
    );

    if (!patientBundle.total) {
      setStatus('代碼不存在，請確認輸入是否正確。', true);
      return;
    }

    const patient = patientBundle.entry[0].resource;
    const patientId = patient.id;
    const userName = (patient.name && patient.name[0] && patient.name[0].text) || '（未命名）';

    const encounterBundle = await fhirGet(`Encounter?subject=Patient/${patientId}`);
    const encounters = (encounterBundle.entry || []).map((e) => e.resource);
    const startTimes = encounters
      .map((e) => e.period && e.period.start)
      .filter(Boolean)
      .sort();
    const firstStart = startTimes[0] ? new Date(startTimes[0]).toLocaleString('zh-TW') : '無紀錄';

    const observationBundle = await fhirGet(`Observation?subject=Patient/${patientId}`);
    const completedMap = {};
    (observationBundle.entry || []).forEach(({ resource }) => {
      const coding = resource.code && resource.code.coding && resource.code.coding[0];
      if (!coding || coding.system !== LESSON_CODE_SYSTEM) return;
      const lessonId = coding.code;
      const time = resource.effectiveDateTime || '';
      if (!completedMap[lessonId] || time > completedMap[lessonId].time) {
        completedMap[lessonId] = {
          title: coding.display || lessonId,
          score: resource.valueQuantity ? resource.valueQuantity.value : null,
          time
        };
      }
    });

    const lessonsRes = await fetch('data/lessons.json');
    const allLessons = await lessonsRes.json();
    const totalLessons = allLessons.filter(
      (l) => !(l.content === '即將推出' && (!l.questions || l.questions.length === 0))
    ).length;

    document.getElementById('result-name').textContent = `${userName}（代碼：${code}）`;
    document.getElementById('result-start').textContent = `開始學習時間：${firstStart}`;
    document.getElementById('stat-completed').textContent = Object.keys(completedMap).length;
    document.getElementById('stat-total').textContent = totalLessons;

    const list = document.getElementById('completed-list');
    list.innerHTML = '';
    const entries = Object.values(completedMap).sort((a, b) => (a.time > b.time ? 1 : -1));

    if (entries.length === 0) {
      list.innerHTML = '<li>尚未完成任何關卡</li>';
    } else {
      entries.forEach((item) => {
        const li = document.createElement('li');
        const titleSpan = document.createElement('span');
        titleSpan.textContent = item.title;
        const scoreSpan = document.createElement('span');
        scoreSpan.textContent = item.score !== null ? `${item.score}%` : '';
        li.appendChild(titleSpan);
        li.appendChild(scoreSpan);
        list.appendChild(li);
      });
    }

    document.getElementById('result').style.display = 'block';
    setStatus('');
  } catch (err) {
    console.error(err);
    setStatus(`查詢失敗：${err.message}`, true);
  }
}

document.getElementById('query-btn').addEventListener('click', queryProgress);
document.getElementById('code-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') queryProgress();
});
