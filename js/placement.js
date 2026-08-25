const LESSON_CODE_SYSTEM = 'http://fhir-learn-app/lesson-codes';
const PLACEMENT_METHOD_SYSTEM = 'http://fhir-learn-app/placement-method';

let placementBlocks = [];
let currentBlockIndex = 0;
let currentQuestionIndex = 0;
let blockFirstAttemptResult = [];
let skippedLessons = []; // { lessonId, title }

async function loadPlacementQuiz() {
  const res = await fetch('data/placement-quiz.json');
  return res.json();
}

function startPlacement() {
  document.getElementById('placement-view').style.display = 'block';
  document.getElementById('placement-intro').style.display = 'block';
  document.getElementById('placement-quiz').style.display = 'none';
  document.getElementById('placement-block-result').style.display = 'none';
  document.getElementById('placement-result').style.display = 'none';
  window.scrollTo(0, 0);
}

async function beginPlacementQuiz() {
  if (placementBlocks.length === 0) {
    placementBlocks = await loadPlacementQuiz();
  }
  currentBlockIndex = 0;
  skippedLessons = [];
  document.getElementById('placement-intro').style.display = 'none';
  document.getElementById('placement-quiz').style.display = 'block';
  renderPlacementBlockStart(0);
}

function renderPlacementBlockStart(blockIndex) {
  const block = placementBlocks[blockIndex];
  blockFirstAttemptResult = new Array(block.questions.length).fill(null);
  currentQuestionIndex = 0;
  document.getElementById('placement-block-eyebrow').textContent = `前測 · ${block.moduleTitle}`;
  renderPlacementQuestion(0);
}

function renderPlacementCodeSnippet(snippet) {
  const pre = document.createElement('div');
  pre.className = 'code-block';
  pre.textContent = snippet;
  return pre;
}

function renderPlacementQuestion(index) {
  currentQuestionIndex = index;
  const block = placementBlocks[currentBlockIndex];
  const q = block.questions[index];
  const total = block.questions.length;

  window.scrollTo(0, 0);
  document.getElementById('placement-question-progress').textContent = `第 ${index + 1} / ${total} 題`;

  const container = document.getElementById('placement-question-container');
  container.innerHTML = '';

  const qBlock = document.createElement('div');
  qBlock.className = 'question-block';

  const qText = document.createElement('div');
  qText.className = 'question-text';
  qText.textContent = q.question;
  qBlock.appendChild(qText);

  if (q.type === 'find-the-error' && q.codeSnippet) {
    qBlock.appendChild(renderPlacementCodeSnippet(q.codeSnippet));
  }

  const optList = document.createElement('div');
  optList.className = 'option-list';

  q.options.forEach((optText, optIndex) => {
    const opt = document.createElement('div');
    opt.className = 'option-item';
    opt.textContent = optText;
    opt.addEventListener('click', () => handlePlacementAnswer(optIndex, optList, qBlock));
    optList.appendChild(opt);
  });

  qBlock.appendChild(optList);
  container.appendChild(qBlock);
}

function handlePlacementAnswer(optIndex, optList, qBlock) {
  const block = placementBlocks[currentBlockIndex];
  const q = block.questions[currentQuestionIndex];
  const isCorrect = optIndex === q.correctAnswerIndex;

  if (blockFirstAttemptResult[currentQuestionIndex] === null) {
    blockFirstAttemptResult[currentQuestionIndex] = isCorrect;
  }

  optList.querySelectorAll('.option-item').forEach((el) => el.classList.add('disabled'));
  const selectedEl = optList.children[optIndex];
  selectedEl.classList.add(isCorrect ? 'correct' : 'wrong');

  const isLastQuestion = currentQuestionIndex === block.questions.length - 1;

  const banner = document.createElement('div');
  banner.className = `feedback-banner ${isCorrect ? 'correct' : 'wrong'}`;

  const text = document.createElement('div');
  text.className = 'feedback-text';
  text.textContent = isCorrect ? '答對了！' : '答錯了，再試一次';
  banner.appendChild(text);

  const btn = document.createElement('button');
  btn.className = 'primary-btn';

  if (isCorrect) {
    btn.textContent = isLastQuestion ? '完成本區塊' : '下一題';
    btn.addEventListener('click', () => {
      if (isLastQuestion) finishPlacementBlock();
      else renderPlacementQuestion(currentQuestionIndex + 1);
    });
  } else {
    btn.textContent = '重新作答';
    btn.addEventListener('click', () => renderPlacementQuestion(currentQuestionIndex));
  }

  banner.appendChild(btn);
  qBlock.appendChild(banner);
}

function finishPlacementBlock() {
  const block = placementBlocks[currentBlockIndex];
  const aced = blockFirstAttemptResult.every(Boolean);

  document.getElementById('placement-quiz').style.display = 'none';
  const resultEl = document.getElementById('placement-block-result');
  resultEl.style.display = 'block';

  const isLastBlock = currentBlockIndex === placementBlocks.length - 1;

  if (aced) {
    skippedLessons = skippedLessons.concat(block.skipsLessonIds);
  }

  const banner = document.createElement('div');
  banner.className = `feedback-banner ${aced ? 'correct' : 'wrong'}`;

  const text = document.createElement('div');
  text.className = 'feedback-text';
  text.textContent = aced
    ? `${block.moduleTitle} 前測全對，這個模組可以跳過！`
    : `${block.moduleTitle} 前測有答錯的題目，前測到此為止，會從這個模組開始正常上課。`;
  banner.appendChild(text);

  const btn = document.createElement('button');
  btn.className = 'primary-btn';
  btn.textContent = aced && !isLastBlock ? '下一個模組前測' : '看結果';
  btn.addEventListener('click', () => {
    if (aced && !isLastBlock) advanceToNextBlock();
    else finishPlacementSequence();
  });
  banner.appendChild(btn);

  resultEl.innerHTML = '';
  resultEl.appendChild(banner);
}

function advanceToNextBlock() {
  currentBlockIndex += 1;
  document.getElementById('placement-block-result').style.display = 'none';
  document.getElementById('placement-quiz').style.display = 'block';
  renderPlacementBlockStart(currentBlockIndex);
}

function finishPlacementSequence() {
  document.getElementById('placement-block-result').style.display = 'none';
  const el = document.getElementById('placement-result');
  el.style.display = 'block';

  const count = skippedLessons.length;
  const moduleNames = [...new Set(
    placementBlocks
      .filter((b) => b.skipsLessonIds.some((l) => skippedLessons.some((s) => s.lessonId === l.lessonId)))
      .map((b) => b.moduleTitle)
  )];

  const subtitle = count > 0
    ? `已跳過 ${count} 堂關卡（${moduleNames.join('、')}）`
    : '這次前測沒有跳過任何關卡，我們從頭開始！';

  el.innerHTML = `
    <div class="celebration-box">
      <div class="cleared-stamp placed-stamp">PLACED</div>
      <div class="celebration-title">前測完成</div>
      <div class="celebration-subtitle">${subtitle}</div>
      <button class="primary-btn" id="placement-continue-btn">進入關卡地圖 →</button>
      <div class="status-msg" id="placement-status-msg"></div>
    </div>
  `;

  document.getElementById('placement-continue-btn').addEventListener('click', commitPlacementSkips);
}

async function commitPlacementSkips() {
  if (skippedLessons.length === 0) {
    window.location.href = 'lessons.html';
    return;
  }

  const btn = document.getElementById('placement-continue-btn');
  btn.disabled = true;
  btn.textContent = '上傳中...';

  const session = getSession();

  try {
    for (const lesson of skippedLessons) {
      await fhirPost('Observation', {
        resourceType: 'Observation',
        status: 'final',
        code: {
          coding: [{ system: LESSON_CODE_SYSTEM, code: lesson.lessonId, display: lesson.title }]
        },
        subject: { reference: `Patient/${session.patientId}` },
        encounter: { reference: `Encounter/${session.encounterId}` },
        effectiveDateTime: new Date().toISOString(),
        method: {
          coding: [{ system: PLACEMENT_METHOD_SYSTEM, code: 'skip', display: '前測跳過' }]
        }
      });
      saveLocalCompletion(lesson.lessonId, null);
    }
    window.location.href = 'lessons.html';
  } catch (err) {
    console.error(err);
    btn.disabled = false;
    btn.textContent = '進入關卡地圖 →';
    const status = document.getElementById('placement-status-msg');
    status.textContent = `跳關紀錄上傳失敗：${err.message}，請再按一次重試。`;
    status.classList.add('error');
  }
}

document.getElementById('begin-placement-btn').addEventListener('click', beginPlacementQuiz);
