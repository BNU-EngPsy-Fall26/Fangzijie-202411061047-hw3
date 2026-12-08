const activityCases = {
  attention: {
    title: '区分注意现象',
    intro: '你正在核对课程状态。先看当前状态，再点击继续，判断发生了什么。',
    question: '如果同学没发现状态变了，最符合哪种注意现象？',
    choices: ['注意捕获', '变化盲', '非注意盲'],
    correct: '变化盲',
    reveal: '「有余量」变成了「已满」。漏掉的是同一条状态的变化，因此更符合变化盲。',
    variants: [['text', '只更新文字'], ['border', '用边框强调变化']],
    picture(mode, changed) {
      const highlight = mode === 'border' && changed ? ' emphasized' : '';
      return '<div class="activity-display' + highlight + '"><strong>工程心理学</strong><span>'
        + (changed ? '已满' : '有余量') + '</span></div>';
    },
  },
  map: {
    title: '校园地图与方向',
    intro: '你站在校园入口，面朝东，想走向图书馆。看地图，判断应往自己身体的哪个方向走。',
    question: '图书馆在你的哪边？',
    choices: ['左边', '右边', '正前方'],
    correct: '左边',
    reveal: '图书馆在入口正北方。你面朝东，身体左侧就是北。比较不同地图时，注意图上的上方指向哪里。',
    variants: [['north', '北向上'], ['heading', '前进方向向上']],
    picture(mode) {
      const heading = mode === 'heading';
      return '<div class="activity-map' + (heading ? ' heading-up' : '') + '"><span class="map-up">上方：'
        + (heading ? '东' : '北') + '</span><span class="map-library">图书馆</span>'
        + '<span class="map-entry">我在入口 · 面朝东</span></div>';
    },
  },
};

const activityPanels = document.getElementById('extra-activities');
const template = document.getElementById('activity-template');
for (const [key, activity] of Object.entries(activityCases)) {
  const panel = template.content.firstElementChild.cloneNode(true);
  const get = selector => panel.querySelector(selector);
  const title = get('h2');
  const scene = get('.activity-scene');
  const next = get('.activity-continue');
  const answers = get('.activity-answers');
  const explanation = get('.activity-explanation');
  const review = get('.activity-review');
  const prototype = get('.activity-prototype');
  const idea = review.elements.idea;
  let mode = activity.variants[0][0];
  let lastAnswer = '';
  let attemptedMode = '';
  title.id = key + '-activity-title';
  title.textContent = activity.title;
  panel.setAttribute('aria-labelledby', title.id);
  get('.activity-intro').textContent = activity.intro;
  get('legend').textContent = activity.question;

  function showTrial() {
    scene.innerHTML = activity.picture(mode, false);
    next.hidden = key !== 'attention';
    answers.hidden = key === 'attention';
    explanation.hidden = true;
  }
  next.addEventListener('click', () => {
    scene.innerHTML = activity.picture(mode, true);
    next.hidden = true;
    answers.hidden = false;
    answers.querySelector('button').focus();
  });
  for (const choice of activity.choices) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'secondary';
    button.textContent = choice;
    button.onclick = () => {
      lastAnswer = choice;
      attemptedMode = mode;
      answers.hidden = true;
      explanation.textContent = (choice === activity.correct ? '判断正确。' : '你的判断是「' + choice + '」。') + activity.reveal;
      explanation.hidden = false;
      review.hidden = false;
      explanation.focus();
    };
    answers.append(button);
  }
  for (const [value, label] of activity.variants) prototype.elements.mode.add(new Option(label, value));
  idea.addEventListener('input', () => idea.setCustomValidity(''));
  review.onsubmit = event => {
    event.preventDefault();
    if (document.getElementById('send').disabled) return;
    if (!idea.value.trim()) {
      idea.setCustomValidity('请先写下自己的改法。');
      idea.reportValidity();
      return;
    }
    document.getElementById('analysis-workspace').hidden = false;
    prototype.hidden = false;
    const variant = activity.variants.find(([value]) => value === attemptedMode)[1];
    setQuestion('我在「' + activity.title + '」活动中用了「' + variant + '」，选了「' + lastAnswer
      + '」。我的观察：' + (review.elements.observation.value.trim() || '暂未填写')
      + '。我的改法和理由：' + idea.value.trim()
      + '。请用课程概念评价我的想法，再问我一个问题，帮助我验证自己的改动。');
  };
  prototype.onsubmit = event => {
    event.preventDefault();
    mode = prototype.elements.mode.value;
    if (!mode) return;
    showTrial();
    title.focus();
  };
  showTrial();
  document.querySelector('[data-activity="' + key + '"]').onclick = () => {
    for (const other of activityPanels.children) other.hidden = other !== panel;
    title.focus();
  };
  activityPanels.append(panel);
}
