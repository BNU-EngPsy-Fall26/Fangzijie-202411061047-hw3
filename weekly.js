const weekNav = document.getElementById('week-nav');
const weekGrid = document.getElementById('weekly-grid');
const weekTemplate = document.getElementById('week-template');
for (const task of window.WEEKLY_TASKS) {
  const link = document.createElement('a');
  link.href = '#' + task.week;
  link.textContent = task.week;
  weekNav.append(link);
  const card = weekTemplate.content.firstElementChild.cloneNode(true);
  const find = selector => card.querySelector(selector);
  const choices = find('.week-options');
  const submit = find('.week-submit');
  const retry = find('.week-retry');
  const feedback = find('.week-feedback');
  const knowledge = find('.week-knowledge');
  card.id = task.week;
  find('.week-topic').textContent = task.week + ' · ' + task.topic;
  find('h2').textContent = task.title;
  find('.week-prompt').textContent = task.prompt;
  for (const point of task.points) {
    const item = document.createElement('li');
    item.textContent = point;
    find('.week-points').append(item);
  }
  find('.week-explanation').textContent = task.explanation;
  find('.week-source').textContent = '来源：' + task.source;
  const discussion = find('.week-discussion');
  discussion.addEventListener('submit', event => {
    event.preventDefault();
    if (send.disabled) return;
    const option = choices.querySelector('input:checked');
    if (!option) return;
    document.getElementById('analysis-workspace').hidden = false;
    setQuestion('我在做 ' + task.week + '「' + task.title + '」。情境是：' + task.prompt
      + ' 我的选择是「' + task.options[Number(option.value)] + '」。'
      + (discussion.elements.reason.value.trim() ? '我的想法：' + discussion.elements.reason.value.trim() + '。' : '')
      + '请用本周知识回应，再问我一个问题，帮我检查自己的理由或改法。');
  });

  if (task.week === 'W06') choices.classList.add('search-deck');
  task.options.forEach((option, index) => {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = task.week + '-option';
    input.value = String(index);
    input.addEventListener('change', () => { submit.disabled = false; });
    label.append(input);
    if (task.week === 'W06') {
      label.classList.add('search-target', option.startsWith('红') ? 'target-red' : 'target-blue');
      const symbol = document.createElement('span');
      symbol.setAttribute('aria-hidden', 'true');
      symbol.textContent = option.slice(-1);
      input.setAttribute('aria-label', option);
      label.append(symbol);
    } else {
      label.append(document.createTextNode(option));
    }
    choices.append(label);
  });

  submit.onclick = () => {
    const selected = choices.querySelector('input:checked');
    if (!selected) return;
    feedback.textContent = Number(selected.value) === task.correct
      ? '判断正确。可以核对下面的依据。'
      : '参考答案是「' + task.options[task.correct] + '」。下面是依据。';
    choices.disabled = true;
    submit.disabled = true;
    retry.hidden = false;
    knowledge.open = true;
    discussion.hidden = false;
    retry.focus();
  };
  retry.onclick = () => {
    choices.disabled = false;
    for (const input of choices.querySelectorAll('input')) input.checked = false;
    submit.disabled = true;
    feedback.textContent = '';
    knowledge.open = false;
    discussion.hidden = true;
    choices.querySelector('input').focus();
    retry.hidden = true;
  };
  weekGrid.append(card);
}
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
