const LESSON_CODE_SYSTEM = 'http://fhir-learn-app/lesson-codes';
const GLOSSARY_QUERY_SYSTEM = 'http://fhir-learn-app/glossary-query-codes';

redirectToEntryIfNoSession();
const session = getSession();

let allTerms = [];
let allLessons = [];
let completedLessonIds = new Set();
const openState = {};

const ZONE_COLORS = ['--zone-1', '--zone-2', '--zone-3', '--zone-4', '--zone-5', '--zone-6', '--zone-7'];

function lessonTitleById(lessonId) {
  const lesson = allLessons.find((l) => l.lessonId === lessonId);
  return lesson ? lesson.title : lessonId;
}

function zoneColorForLessonId(lessonId) {
  const weeks = [...new Set(allLessons.map((l) => l.week))].sort((a, b) => a - b);
  const lesson = allLessons.find((l) => l.lessonId === lessonId);
  if (!lesson) return null;
  const index = weeks.indexOf(lesson.week);
  return `var(${ZONE_COLORS[index % ZONE_COLORS.length]})`;
}

async function loadCompletedLessonIds(patientId) {
  const bundle = await fhirGet(`Observation?subject=Patient/${patientId}`);
  const ids = new Set();
  (bundle.entry || []).forEach(({ resource }) => {
    const coding = resource.code && resource.code.coding && resource.code.coding[0];
    if (coding && coding.system === LESSON_CODE_SYSTEM) ids.add(coding.code);
  });
  Object.keys(getLocalCompletions()).forEach((lessonId) => ids.add(lessonId));
  return ids;
}

function isTermUnlocked(term) {
  return term.unlockedByLessonId.some((id) => completedLessonIds.has(id));
}

async function logGlossaryQuery(term) {
  try {
    await fhirPost('Observation', {
      resourceType: 'Observation',
      status: 'final',
      code: {
        coding: [{
          system: GLOSSARY_QUERY_SYSTEM,
          code: term.termId,
          display: term.term
        }]
      },
      subject: { reference: `Patient/${session.patientId}` },
      encounter: { reference: `Encounter/${session.encounterId}` },
      effectiveDateTime: new Date().toISOString()
    });
  } catch (err) {
    console.error('辭典查詢紀錄上傳失敗', err);
  }
}

function renderList(filterText) {
  const container = document.getElementById('glossary-list');
  container.innerHTML = '';

  const keyword = (filterText || '').trim().toLowerCase();
  const visibleTerms = allTerms.filter((t) => t.term.toLowerCase().includes(keyword));

  if (visibleTerms.length === 0) {
    container.innerHTML = '<div class="empty-state">沒有符合的詞彙</div>';
    return;
  }

  visibleTerms.forEach((term) => {
    const unlocked = isTermUnlocked(term);
    const item = document.createElement('div');
    item.className = `glossary-item ${unlocked ? '' : 'locked'}`;
    if (unlocked) {
      const zoneColor = zoneColorForLessonId(term.unlockedByLessonId[0]);
      if (zoneColor) item.style.borderLeftColor = zoneColor;
    }

    const titleEl = document.createElement('div');
    titleEl.className = 'term';
    titleEl.textContent = term.term;
    item.appendChild(titleEl);

    if (unlocked) {
      const defEl = document.createElement('div');
      defEl.className = 'definition';
      defEl.textContent = openState[term.termId] ? term.definition : '點擊查看定義';
      item.appendChild(defEl);

      if (openState[term.termId]) {
        const exEl = document.createElement('div');
        exEl.className = 'example';
        exEl.textContent = term.example;
        item.appendChild(exEl);
      }

      item.style.cursor = 'pointer';
      item.addEventListener('click', () => {
        const wasOpen = Boolean(openState[term.termId]);
        openState[term.termId] = !wasOpen;
        if (!wasOpen) logGlossaryQuery(term);
        renderList(document.getElementById('search-box').value);
      });
    } else {
      const defEl = document.createElement('div');
      defEl.className = 'definition';
      defEl.textContent = term.definition;
      item.appendChild(defEl);

      const hintEl = document.createElement('div');
      hintEl.className = 'unlock-hint';
      const lessonNames = term.unlockedByLessonId.map(lessonTitleById).join(' 或 ');
      hintEl.textContent = `完成「${lessonNames}」關卡後解鎖`;
      item.appendChild(hintEl);
    }

    container.appendChild(item);
  });
}

async function init() {
  try {
    const [termsRes, lessonsRes] = await Promise.all([
      fetch('data/glossary.json'),
      fetch('data/lessons.json')
    ]);
    allTerms = await termsRes.json();
    allLessons = await lessonsRes.json();
    completedLessonIds = await loadCompletedLessonIds(session.patientId);

    renderList('');
    document.getElementById('search-box').addEventListener('input', (e) => {
      renderList(e.target.value);
    });
  } catch (err) {
    console.error(err);
    document.getElementById('status-msg').textContent = `載入失敗：${err.message}`;
  }
}

init();
