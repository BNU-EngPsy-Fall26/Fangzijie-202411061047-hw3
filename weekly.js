const $ = id => document.getElementById(id);
const tasks = window.WEEKLY_TASKS;
const referenceMap = window.WEEKLY_REFERENCES;
const stateByWeek = new Map();
const navLinks = new Map();
let current;
const progressKey = 'engpsy-hw3-weekly-progress';
const completedWeeks = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
  if (Array.isArray(saved)) {
    for (const task of tasks) if (saved.includes(task.week)) completedWeeks.add(task.week);
  }
} catch {
  // Some browsers restrict storage for local files. In-page progress still works.
}
const taskOptions = $('scene-options');
const chatLog = $('weekly-log');
const questionBox = $('weekly-question');
const feedbackDialog = $('feedback-dialog');

function makeState(task) {
  return {
    task, started: false, option: null, judged: false,
    session: newSession(), history: [], draft: '', pending: false, ended: false,
    status: '', feedback: '', feedbackError: '', feedbackPending: false,
  };
}

for (const task of tasks) {
  stateByWeek.set(task.week, makeState(task));
  const link = document.createElement('a');
  link.href = '#' + task.week;
  const week = document.createElement('strong');
  week.textContent = task.week;
  const topic = document.createElement('span');
  topic.textContent = task.topic;
  link.append(week, topic);
  $('week-nav').append(link);
  navLinks.set(task.week, link);
}

function renderMenu() {
  $('chapter-progress').textContent = completedWeeks.size + ' / ' + tasks.length + ' 已练习';
  for (const [week, link] of navLinks) {
    link.toggleAttribute('data-answered', completedWeeks.has(week));
    if (current.task.week === week) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

function renderTask() {
  const { task, started, option, judged } = current;
  const scene = sceneRecords[task.week];
  $('scene-week').textContent = task.week + ' · ' + task.topic;
  $('scene-title').textContent = task.title;
  $('scene-intro').textContent = scene.intro;
  $('scene-stage').innerHTML = started ? scene.after : scene.before;
  const action = $('scene-action');
  action.textContent = scene.action;
  action.hidden = started;
  $('scene-judge').hidden = !started || judged;
  taskOptions.replaceChildren($('scene-prompt'));
  taskOptions.querySelector('legend').textContent = task.prompt;
  const visualSearch = task.week === 'W06';
  taskOptions.classList.toggle('search-deck', visualSearch);
  task.options.forEach((choice, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'chapter-option';
    input.value = String(index);
    input.checked = index === option;
    label.append(input);
    if (visualSearch) {
      label.classList.add('search-target', choice.startsWith('红') ? 'target-red' : 'target-blue');
      const symbol = document.createElement('span');
      symbol.textContent = choice.slice(-1);
      symbol.setAttribute('aria-hidden', 'true');
      input.setAttribute('aria-label', choice);
      label.append(symbol);
    } else {
      label.append(document.createTextNode(choice));
    }
    taskOptions.append(label);
  });
  $('scene-submit').disabled = option === null;
  $('scene-result').hidden = !judged;
  $('scene-verdict').textContent = option === task.correct ? '判断正确。'
    : '你的选择是「' + task.options[option] + '」。参考答案是「' + task.options[task.correct] + '」。';
  $('scene-explanation').textContent = task.explanation;
}

function renderKnowledge() {
  const task = current.task;
  $('card-week').textContent = task.week + ' · ' + task.topic;
  $('card-points').replaceChildren(...task.points.map(point => {
    const li = document.createElement('li');
    li.textContent = point;
    return li;
  }));
  $('card-source').textContent = '课件出处：' + task.source;
  const study = window.WEEKLY_STUDY[task.week];
  const sectionNodes = study.sections.map(entry => {
    const item = document.createElement('section');
    const heading = document.createElement('h3');
    const body = document.createElement('p');
    const source = document.createElement('p');
    heading.textContent = entry.title;
    body.textContent = entry.body;
    source.className = 'card-source';
    source.textContent = study.document + ' 第 ' + entry.pages + ' 页';
    item.append(heading, body, source);
    return item;
  });
  $('card-sections').replaceChildren(...sectionNodes);
  $('card-study').open = false;
  const reference = referenceMap[task.week];
  $('reference-link').href = reference.url;
  $('reference-link').textContent = reference.title;
  $('reference-note').textContent = reference.note;
}

function appendMessage(role, text) {
  const item = document.createElement('article');
  item.className = 'message ' + role;
  const name = document.createElement('strong');
  name.className = 'speaker';
  name.textContent = role === 'user' ? '你' : '课程助手';
  const body = document.createElement('div');
  body.className = 'message-body';
  const sourceAt = role === 'assistant' ? text.search(/^\s*(?:\*\*)?【出处】/m) : -1;
  body.innerHTML = renderReply(sourceAt < 0 ? text : text.slice(0, sourceAt).trimEnd());
  if (sourceAt >= 0) {
    const source = document.createElement('div');
    source.className = 'source';
    source.innerHTML = renderReply(text.slice(sourceAt).trim());
    body.append(source);
  }
  item.append(name, body);
  chatLog.append(item);
}

function renderDiscussion() {
  const state = current;
  const turns = state.history.length / 2;
  $('chat-progress').textContent = state.ended ? '对话已结束 · ' + turns + ' 轮'
    : '已完成 ' + turns + ' 轮 · 完成 3 轮后可查看学习反馈';
  $('finish-discussion').disabled = turns < 3 || state.pending;
  $('finish-discussion').textContent = state.ended ? '查看学习反馈' : '结束对话并看反馈';
  $('restart-discussion').hidden = !state.ended;
  $('restart-discussion').disabled = state.feedbackPending;
  $('discuss-choice').disabled = state.pending || state.ended;
  questionBox.disabled = !state.judged || state.ended;
  questionBox.readOnly = state.pending;
  questionBox.value = state.draft;
  $('weekly-send').disabled = questionBox.disabled || state.pending;
  $('weekly-send').textContent = state.pending ? '等待中' : '发送';
  $('weekly-status').textContent = state.status;
  chatLog.replaceChildren();
  if (!turns) {
    const hint = document.createElement('p');
    hint.className = 'welcome';
    hint.textContent = state.judged ? '从你刚才的判断开始，也可以说说你想怎么验证这个改法。' : '先完成上方情境判断，再来讨论你的理由。';
    chatLog.append(hint);
  }
  for (const message of state.history) appendMessage(message.role, message.content);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function selectChapter() {
  current = stateByWeek.get(location.hash.slice(1)) || stateByWeek.get(tasks[0].week);
  if (feedbackDialog.open) feedbackDialog.close();
  renderMenu();
  renderTask();
  renderKnowledge();
  renderDiscussion();
}
window.addEventListener('hashchange', selectChapter);
$('scene-action').onclick = () => {
  current.started = true;
  renderTask();
  taskOptions.querySelector('input').focus();
};
taskOptions.addEventListener('change', event => {
  current.option = Number(event.target.value);
  $('scene-submit').disabled = false;
});
$('scene-judge').onsubmit = event => {
  event.preventDefault();
  if (!current.started || current.option === null || current.judged) return;
  current.judged = true;
  completedWeeks.add(current.task.week);
  try {
    localStorage.setItem(progressKey, JSON.stringify([...completedWeeks]));
  } catch {
    // Continue in this tab if local persistence is unavailable.
  }
  renderTask();
  renderMenu();
  renderDiscussion();
  $('discuss-choice').focus();
};
$('scene-retry').onclick = () => {
  current.started = false;
  current.judged = false;
  current.option = null;
  renderMenu();
  renderTask();
  renderDiscussion();
  $('scene-action').focus();
};
$('discuss-choice').onclick = () => {
  if (!current.draft) current.draft = '我选了「' + current.task.options[current.option] + '」，想讨论这个判断。';
  renderDiscussion();
  questionBox.focus();
};
questionBox.addEventListener('input', () => { current.draft = questionBox.value; });
questionBox.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
    event.preventDefault();
    $('weekly-compose').requestSubmit();
  }
});

function taskContext(state) {
  const { task } = state;
  const answer = state.option === null ? '本轮正在重做' : task.options[state.option];
  return task.week + '「' + task.title + '」。题目：' + task.prompt + ' 学生选择：' + answer + '。';
}

$('weekly-compose').onsubmit = async event => {
  event.preventDefault();
  const state = current;
  const draft = state.draft.trim();
  if (!draft || state.pending || !state.judged || state.ended) return;
  state.pending = true;
  state.status = '课程助手正在回复…';
  renderDiscussion();
  try {
    const reply = await askAgent([...state.history, { role: 'user', content: taskContext(state) + ' 学生接着说：' + draft }], {
      session: state.session, week: state.task.week,
    });
    if (typeof reply.reply !== 'string' || !reply.reply.trim()) throw new Error('课程接口没有返回可显示的回复');
    state.history.push({ role: 'user', content: draft }, { role: 'assistant', content: reply.reply });
    state.status = '';
    state.draft = '';
  } catch (error) {
    state.status = '发送失败，原问题已保留。' + error.message;
  } finally {
    state.pending = false;
    if (current === state) {
      renderDiscussion();
      questionBox.focus();
    }
  }
};

function showFeedback(state) {
  $('feedback-week').textContent = state.task.week + ' · ' + state.task.topic;
  $('feedback-content').innerHTML = state.feedback ? renderReply(state.feedback) : '';
  if (!state.feedback) {
    $('feedback-content').textContent = state.feedbackPending ? '正在生成反馈…' : state.feedbackError;
  }
  $('retry-feedback').hidden = state.feedbackPending || !state.feedbackError;
}

async function generateFeedback(state) {
  state.feedbackPending = true;
  state.feedbackError = '';
  showFeedback(state);
  renderDiscussion();
  try {
    const reply = await askAgent([...state.history, {
      role: 'user',
      content: taskContext(state) + ' 现在结束讨论。请基于上面的真实对话给学生一份简短学习反馈，分三点写：理解正确的地方、还要澄清的地方、一个可实践的下一步。不要再开启下一轮提问，也不要编造学生没有说过的观点。',
    }], { session: state.session, week: state.task.week });
    if (typeof reply.reply !== 'string' || !reply.reply.trim()) throw new Error('课程接口没有返回反馈');
    state.feedback = reply.reply;
  } catch (error) {
    state.feedbackError = '反馈生成失败。' + error.message;
  } finally {
    state.feedbackPending = false;
    if (current === state) {
      showFeedback(state);
      renderDiscussion();
    }
  }
}

$('finish-discussion').onclick = () => {
  if (current.history.length < 6 || current.pending) return;
  current.ended = true;
  if (!feedbackDialog.open) feedbackDialog.showModal();
  if (current.feedback || current.feedbackPending || current.feedbackError) showFeedback(current);
  else generateFeedback(current);
  renderDiscussion();
};
$('retry-feedback').onclick = () => {
  if (!current.feedbackPending) generateFeedback(current);
};
$('restart-discussion').onclick = () => {
  current.session = newSession();
  current.history = [];
  current.draft = '';
  current.ended = false;
  current.status = '';
  current.feedback = '';
  current.feedbackError = '';
  renderDiscussion();
  if (current.judged) questionBox.focus();
};
selectChapter();
