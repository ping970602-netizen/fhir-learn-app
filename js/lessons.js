const LESSON_CODE_SYSTEM = 'http://fhir-learn-app/lesson-codes';

redirectToEntryIfNoSession();
const session = getSession();

let allLessons = [];
let completedMap = {}; // lessonId -> { score, effectiveDateTime }

function isPlaceholderLesson(lesson) {
  return lesson.content === '即將推出' && (!lesson.questions || lesson.questions.length === 0);
}

async function loadLessons() {
  const res = await fetch('data/lessons.json');
  return res.json();
}

async function loadCompletedLessons(patientId) {
  const bundle = await fhirGet(`Observation?subject=Patient/${patientId}`);
  const map = {};
  (bundle.entry || []).forEach(({ resource }) => {
    const coding = resource.code && resource.code.coding && resource.code.coding[0];
    if (!coding || coding.system !== LESSON_CODE_SYSTEM) return;
    const lessonId = coding.code;
    const time = resource.effectiveDateTime || '';
    const score = resource.valueQuantity ? resource.valueQuantity.value : null;
    if (!map[lessonId] || time > map[lessonId].effectiveDateTime) {
      map[lessonId] = { score, effectiveDateTime: time };
    }
  });
  return mergeLocalCompletions(map);
}

function lessonState(lesson) {
  if (completedMap[lesson.lessonId]) return 'completed';
  if (isPlaceholderLesson(lesson)) return 'coming-soon';
  if (lesson.prerequisiteLessonId === null || completedMap[lesson.prerequisiteLessonId]) {
    return 'unlocked';
  }
  return 'locked';
}

const LOCK_ICON_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="1.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
const DOOR_ICON_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="12" height="18" rx="1"/><circle cx="14.5" cy="12" r="1" fill="currentColor" stroke="none"/></svg>';

function stateIconHTML(state) {
  if (state === 'locked') return LOCK_ICON_SVG;
  return { completed: '✓', unlocked: '▸', 'coming-soon': '⋯' }[state];
}

const ZONE_COLORS = ['--zone-1', '--zone-2', '--zone-3', '--zone-4', '--zone-5', '--zone-6', '--zone-7'];

function findCurrentLessonId() {
  const lesson = allLessons.find((l) => lessonState(l) === 'unlocked');
  return lesson ? lesson.lessonId : null;
}

function renderMap() {
  document.getElementById('welcome-msg').textContent =
    `${session.userName}，繼續你的 FHIR 學習之旅吧！`;

  const groups = new Map();
  allLessons.forEach((lesson) => {
    const key = `${lesson.week}__${lesson.moduleTitle}`;
    if (!groups.has(key)) groups.set(key, { week: lesson.week, moduleTitle: lesson.moduleTitle, lessons: [] });
    groups.get(key).lessons.push(lesson);
  });

  const sortedGroups = Array.from(groups.values()).sort((a, b) => a.week - b.week);
  const currentLessonId = findCurrentLessonId();

  const container = document.getElementById('lesson-groups');
  container.innerHTML = '';

  sortedGroups.forEach((group, groupIndex) => {
    if (groupIndex > 0) {
      const turn = document.createElement('div');
      turn.className = 'route-turn';
      turn.style.marginLeft = 'auto';
      turn.style.marginRight = 'auto';
      container.appendChild(turn);
    }

    const groupEl = document.createElement('div');
    groupEl.className = 'module-group';
    groupEl.style.setProperty('--zone', `var(${ZONE_COLORS[groupIndex % ZONE_COLORS.length]})`);

    const realLessons = group.lessons.filter((l) => !isPlaceholderLesson(l));
    const completedCount = realLessons.filter((l) => completedMap[l.lessonId]).length;

    const band = document.createElement('div');
    band.className = 'zone-band';
    band.innerHTML = `
      <div>
        <div class="zone-eyebrow">第 ${group.week} 週</div>
        <div class="zone-title"></div>
      </div>
      <div class="zone-progress"></div>
    `;
    band.querySelector('.zone-title').textContent = group.moduleTitle;
    band.querySelector('.zone-progress').textContent =
      realLessons.length ? `${completedCount} / ${realLessons.length}` : '即將推出';
    groupEl.appendChild(band);

    const route = document.createElement('div');
    route.className = 'route';

    group.lessons.forEach((lesson) => {
      const state = lessonState(lesson);

      const row = document.createElement('div');
      row.className = 'checkpoint-row';

      const wrap = document.createElement('div');
      wrap.className = 'checkpoint-wrap';

      if (lesson.lessonId === currentLessonId) {
        row.classList.add('has-here-tag');
        const tag = document.createElement('div');
        tag.className = 'here-tag';
        tag.textContent = '你在這裡';
        wrap.appendChild(tag);
      }

      const node = document.createElement('div');
      node.className = `checkpoint ${state}`;
      node.innerHTML = stateIconHTML(state);

      const label = document.createElement('div');
      label.className = `checkpoint-label ${state}`;
      label.textContent = lesson.title;

      if (state === 'unlocked' || state === 'completed') {
        node.addEventListener('click', () => {
          window.location.href = `lessons.html?lesson=${encodeURIComponent(lesson.lessonId)}`;
        });
      }

      wrap.appendChild(node);
      wrap.appendChild(label);
      row.appendChild(wrap);
      route.appendChild(row);
    });

    groupEl.appendChild(route);

    if (realLessons.length) {
      const exitRow = document.createElement('div');
      exitRow.className = 'zone-exit-row';
      const moduleComplete = completedCount === realLessons.length;
      exitRow.innerHTML = `<div class="zone-exit ${moduleComplete ? 'unlocked' : ''}">${moduleComplete ? DOOR_ICON_SVG : LOCK_ICON_SVG}</div>`;
      groupEl.appendChild(exitRow);
    }

    container.appendChild(groupEl);
  });
}

function renderCodeSnippet(snippet) {
  const pre = document.createElement('div');
  pre.className = 'code-block';
  pre.textContent = snippet;
  return pre;
}

let currentLesson = null;
let currentQuestionIndex = 0;
let firstAttemptResult = []; // 每題「第一次作答」是否答對，null 代表尚未作答過

function renderLessonView(lesson) {
  currentLesson = lesson;
  currentQuestionIndex = 0;
  firstAttemptResult = new Array(lesson.questions.length).fill(null);

  document.getElementById('map-view').style.display = 'none';
  document.getElementById('lesson-view').style.display = 'block';

  document.getElementById('lesson-module-title').textContent = `第 ${lesson.week} 週 · ${lesson.moduleTitle}`;
  document.getElementById('lesson-title').textContent = lesson.title;
  document.getElementById('lesson-content').textContent = lesson.content;

  document.getElementById('celebration-container').style.display = 'none';
  document.getElementById('lesson-intro').style.display = 'block';
  document.getElementById('quiz-container').style.display = 'none';

  const startBtn = document.getElementById('start-quiz-btn');
  if (lesson.questions.length === 0) {
    startBtn.style.display = 'none';
  } else {
    startBtn.style.display = 'inline-block';
    startBtn.onclick = () => {
      document.getElementById('lesson-intro').style.display = 'none';
      document.getElementById('quiz-container').style.display = 'block';
      window.scrollTo(0, 0);
      renderQuestion(0);
    };
  }
}

function renderQuestion(index) {
  currentQuestionIndex = index;
  const q = currentLesson.questions[index];
  const total = currentLesson.questions.length;

  window.scrollTo(0, 0);
  document.getElementById('question-progress').textContent = `第 ${index + 1} / ${total} 題`;

  const container = document.getElementById('question-container');
  container.innerHTML = '';

  const block = document.createElement('div');
  block.className = 'question-block';

  const qText = document.createElement('div');
  qText.className = 'question-text';
  qText.textContent = q.question;
  block.appendChild(qText);

  if (q.type === 'find-the-error' && q.codeSnippet) {
    block.appendChild(renderCodeSnippet(q.codeSnippet));
  }

  const optList = document.createElement('div');
  optList.className = 'option-list';

  q.options.forEach((optText, optIndex) => {
    const opt = document.createElement('div');
    opt.className = 'option-item';
    opt.textContent = optText;
    opt.addEventListener('click', () => handleAnswer(optIndex, optList, block));
    optList.appendChild(opt);
  });

  block.appendChild(optList);
  container.appendChild(block);
}

function handleAnswer(optIndex, optList, block) {
  const q = currentLesson.questions[currentQuestionIndex];
  const isCorrect = optIndex === q.correctAnswerIndex;

  if (firstAttemptResult[currentQuestionIndex] === null) {
    firstAttemptResult[currentQuestionIndex] = isCorrect;
  }

  optList.querySelectorAll('.option-item').forEach((el) => el.classList.add('disabled'));
  const selectedEl = optList.children[optIndex];
  selectedEl.classList.add(isCorrect ? 'correct' : 'wrong');

  const isLastQuestion = currentQuestionIndex === currentLesson.questions.length - 1;

  const banner = document.createElement('div');
  banner.className = `feedback-banner ${isCorrect ? 'correct' : 'wrong'}`;

  const text = document.createElement('div');
  text.className = 'feedback-text';
  text.textContent = isCorrect ? '答對了！' : '答錯了，再試一次';
  banner.appendChild(text);

  const btn = document.createElement('button');
  btn.className = 'primary-btn';

  if (isCorrect) {
    btn.textContent = isLastQuestion ? '完成本關' : '下一題';
    btn.addEventListener('click', () => {
      if (isLastQuestion) showCelebration();
      else renderQuestion(currentQuestionIndex + 1);
    });
  } else {
    btn.textContent = '重新作答';
    btn.addEventListener('click', () => renderQuestion(currentQuestionIndex));
  }

  banner.appendChild(btn);
  block.appendChild(banner);
}

function showCelebration() {
  document.getElementById('quiz-container').style.display = 'none';
  const el = document.getElementById('celebration-container');
  el.style.display = 'block';

  const total = firstAttemptResult.length;
  const firstTryCorrect = firstAttemptResult.filter(Boolean).length;
  const score = Math.round((firstTryCorrect / total) * 100);

  el.innerHTML = `
    <div class="celebration-box">
      <div class="cleared-stamp">CLEARED</div>
      <div class="celebration-title">檢查點通過</div>
      <div class="celebration-subtitle">一次就答對 ${firstTryCorrect} / ${total} 題（${score}%）</div>
      <button class="primary-btn" id="celebration-ok-btn">OK</button>
    </div>
  `;

  document.getElementById('celebration-ok-btn').addEventListener('click', () => finishLesson(score));
}

async function finishLesson(score) {
  const btn = document.getElementById('celebration-ok-btn');
  btn.disabled = true;
  btn.textContent = '上傳中...';

  try {
    await fhirPost('Observation', {
      resourceType: 'Observation',
      status: 'final',
      code: {
        coding: [{
          system: LESSON_CODE_SYSTEM,
          code: currentLesson.lessonId,
          display: currentLesson.title
        }]
      },
      subject: { reference: `Patient/${session.patientId}` },
      encounter: { reference: `Encounter/${session.encounterId}` },
      effectiveDateTime: new Date().toISOString(),
      valueQuantity: { value: score, unit: '%' }
    });
    saveLocalCompletion(currentLesson.lessonId, score);
    window.location.href = 'lessons.html';
  } catch (err) {
    console.error(err);
    btn.disabled = false;
    btn.textContent = 'OK';
    document.getElementById('status-msg').textContent = `分數上傳失敗：${err.message}，請再按一次 OK 重試。`;
    document.getElementById('status-msg').classList.add('error');
  }
}

async function endSession() {
  if (!confirm('確定要結束本次學習嗎？下次進入會產生新的學習 session。')) return;
  try {
    const encounter = await fhirGet(`Encounter/${session.encounterId}`);
    encounter.status = 'finished';
    encounter.period = encounter.period || {};
    encounter.period.end = new Date().toISOString();
    await fhirPut('Encounter', session.encounterId, encounter);
    sessionStorage.clear();
    alert(`本次學習已結束。請記得你的學習代碼：${session.userCode}`);
    window.location.href = 'index.html';
  } catch (err) {
    console.error(err);
    document.getElementById('status-msg').textContent = `結束 session 失敗：${err.message}`;
  }
}

function setupCodeChip() {
  const chip = document.getElementById('header-code-chip');
  if (!chip) return;
  chip.textContent = session.userCode;
  chip.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(session.userCode);
      chip.classList.add('copied');
      setTimeout(() => chip.classList.remove('copied'), 1500);
    } catch {
      /* clipboard unavailable — the code is already visible in the chip */
    }
  });
}

async function init() {
  try {
    setupCodeChip();
    allLessons = await loadLessons();
    completedMap = await loadCompletedLessons(session.patientId);

    const params = new URLSearchParams(window.location.search);
    const lessonId = params.get('lesson');

    if (lessonId) {
      const lesson = allLessons.find((l) => l.lessonId === lessonId);
      const state = lesson ? lessonState(lesson) : null;
      if (!lesson || (state !== 'unlocked' && state !== 'completed')) {
        window.location.href = 'lessons.html';
        return;
      }
      renderLessonView(lesson);
    } else {
      renderMap();
      document.getElementById('end-session-btn').addEventListener('click', endSession);
    }
  } catch (err) {
    console.error(err);
    document.getElementById('status-msg').textContent = `載入失敗：${err.message}`;
  }
}

init();
