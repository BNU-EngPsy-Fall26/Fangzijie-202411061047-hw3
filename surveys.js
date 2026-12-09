const SUS_ITEMS = [
  '我想经常使用这个网站。',
  '我觉得这个网站有些地方过于复杂。',
  '我觉得这个网站容易使用。',
  '我需要熟悉技术的人协助，才能使用这个网站。',
  '这个网站的各项功能配合得很好。',
  '我觉得这个网站各处的操作不够一致。',
  '我想大多数人能很快学会使用这个网站。',
  '我觉得操作这个网站很费劲。',
  '使用这个网站时，我很有把握。',
  '在能顺畅使用这个网站之前，我需要先学很多东西。',
];
const TRUST_ITEMS = [
  '我认为课程助手对这次任务的解释总体可信。',
  '我能根据回复里的课件出处核查它的说法。',
  '我愿意把这个助手的回复作为复习时的参考。',
];
const TASKS = ['W05', 'W06', 'W08'];
const STORAGE = 'engpsy-hw3-survey-v1';
const $ = id => document.getElementById(id);
const form = $('survey-form');

function readLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE)) || {};
  } catch {
    return {};
  }
}

function makeId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, '0')).join('');
}

function scores(row) {
  return {
    sus: 2.5 * row.sus.reduce((total, n, i) => total + (i % 2 === 0 ? n - 1 : 5 - n), 0),
    trust: row.trust.reduce((total, n) => total + n, 0) / TRUST_ITEMS.length,
  };
}

function validAnswers(list, length) {
  return Array.isArray(list) && list.length === length && list.every(n => Number.isInteger(n) && n >= 1 && n <= 5);
}

function normalize(row) {
  if (!row || row.schema !== 'engpsy-hw3-survey-v1' || typeof row.id !== 'string'
      || !/^[a-f0-9]{24}$/.test(row.id) || typeof row.savedAt !== 'string' || !Number.isFinite(Date.parse(row.savedAt))
      || !validAnswers(row.sus, SUS_ITEMS.length) || !validAnswers(row.trust, TRUST_ITEMS.length)
      || !Array.isArray(row.tasks) || !TASKS.every(week => row.tasks.includes(week))
      || typeof row.issue !== 'string' || row.issue.length > 500) return null;
  return { schema: STORAGE, id: row.id, savedAt: row.savedAt, tasks: TASKS, sus: row.sus, trust: row.trust, issue: row.issue };
}

function renderItems(container, questions, prefix) {
  questions.forEach((label, index) => {
    const group = document.createElement('fieldset');
    group.className = 'survey-item';
    const legend = document.createElement('legend');
    legend.textContent = (index + 1) + '．' + label;
    group.append(legend);
    const options = document.createElement('div');
    options.className = 'survey-options';
    for (let choice = 1; choice <= 5; choice++) {
      const option = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = prefix + index;
      radio.value = String(choice);
      radio.required = true;
      option.append(radio, document.createTextNode(String(choice)));
      options.append(option);
    }
    group.append(options);
    container.append(group);
  });
}

renderItems($('sus-items'), SUS_ITEMS, 'sus');
renderItems($('trust-items'), TRUST_ITEMS, 'trust');

const initial = readLocal();
const records = new Map();
function addRecord(row) {
  const previous = records.get(row.id);
  if (!previous || Date.parse(row.savedAt) > Date.parse(previous.savedAt)) {
    records.set(row.id, row);
    return true;
  }
  return false;
}
if (Array.isArray(initial.records)) {
  for (const row of initial.records) {
    const checked = normalize(row);
    if (checked) addRecord(checked);
  }
}
let id = typeof initial.draft?.id === 'string' && /^[a-f0-9]{24}$/.test(initial.draft.id) ? initial.draft.id : makeId();

function collect() {
  const data = new FormData(form);
  return {
    id, tasks: data.getAll('complete'),
    sus: SUS_ITEMS.map((_, i) => Number(data.get('sus' + i))),
    trust: TRUST_ITEMS.map((_, i) => Number(data.get('trust' + i))),
    issue: String(data.get('issue') || '').trim(),
  };
}

function persist() {
  try {
    localStorage.setItem(STORAGE, JSON.stringify({ draft: collect(), records: [...records.values()] }));
    return true;
  } catch {
    return false;
  }
}

function restore(draft) {
  if (!draft) return;
  for (const control of form.elements) {
    if (control.type === 'checkbox') control.checked = Array.isArray(draft.tasks) && draft.tasks.includes(control.value);
    if (control.type === 'radio') {
      const [, prefix, index] = control.name.match(/^(sus|trust)(\d+)$/);
      control.checked = draft[prefix]?.[Number(index)] === Number(control.value);
    }
    if (control.name === 'issue' && typeof draft.issue === 'string') control.value = draft.issue.slice(0, 500);
  }
}
restore(initial.draft);

function matchesDraft(row, draft) {
  return row && row.issue === draft.issue && TASKS.every(task => draft.tasks.includes(task))
    && row.sus.every((n, i) => n === draft.sus[i]) && row.trust.every((n, i) => n === draft.trust[i]);
}

function updateSummary() {
  $('download-answer').disabled = !matchesDraft(records.get(id), collect());
  $('export-results').disabled = records.size === 0;
  const total = [...records.values()];
  const sum = total.reduce((acc, row) => {
    const result = scores(row);
    return { sus: acc.sus + result.sus, trust: acc.trust + result.trust };
  }, { sus: 0, trust: 0 });
  $('survey-totals').textContent = total.length
    ? total.length + ' 份完成答卷 · 平均 SUS ' + (sum.sus / total.length).toFixed(1)
      + ' / 100 · 平均信任评分 ' + (sum.trust / total.length).toFixed(2) + ' / 5'
    : '当前浏览器还没有完成的答卷。';
  const issues = total.filter(row => row.issue).map(row => {
    const li = document.createElement('li');
    li.textContent = row.issue;
    return li;
  });
  if (!issues.length) {
    const li = document.createElement('li');
    li.textContent = '暂无文字记录。';
    issues.push(li);
  }
  $('survey-issues').replaceChildren(...issues);
}

function down(name, data, type) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

form.addEventListener('input', () => {
  persist();
  const previous = records.get(id);
  $('download-answer').disabled = !matchesDraft(previous, collect());
  if (previous) $('survey-status').textContent = $('download-answer').disabled
    ? '已修改答卷，请重新保存后再下载。' : '';
});
form.onsubmit = event => {
  event.preventDefault();
  const row = normalize({ schema: STORAGE, savedAt: new Date().toISOString(), ...collect() });
  if (!row) return;
  records.set(id, row);
  $('survey-status').textContent = persist()
    ? '答卷已保存在当前浏览器。可下载文件交给测试组织者。'
    : '浏览器未允许本地保存。请现在下载答卷，离开页面后暂存内容可能丢失。';
  updateSummary();
};

$('download-answer').onclick = () => {
  const row = records.get(id);
  if (matchesDraft(row, collect())) down('hw3-answer-' + row.id + '.json', JSON.stringify(row, null, 2), 'application/json');
};

$('new-answer').onclick = () => {
  const draft = collect();
  const prior = records.get(id);
  const hasInput = draft.tasks.length || draft.issue || draft.sus.some(Boolean) || draft.trust.some(Boolean);
  if (hasInput && !matchesDraft(prior, draft) && !window.confirm('开始新答卷会清空当前未提交的填写内容。继续吗？')) return;
  form.reset();
  id = makeId();
  persist();
  updateSummary();
  $('survey-status').textContent = '已开启一份新答卷。';
  form.querySelector('input').focus();
};

$('survey-import').onchange = async event => {
  const files = [...event.target.files];
  let added = 0, repeated = 0, invalid = 0;
  for (const file of files) {
    try {
      if (file.size > 32768) throw new Error('File too large');
      const row = normalize(JSON.parse(await file.text()));
      if (!row) throw new Error('Invalid response');
      if (addRecord(row)) added++;
      else repeated++;
    } catch {
      invalid++;
    }
  }
  $('import-status').textContent = '已加入 ' + added + ' 份，跳过重复 ' + repeated + ' 份，无效文件 ' + invalid + ' 个。'
    + (persist() ? '' : ' 当前浏览器无法保存汇总，请在关闭网页前下载 CSV。');
  event.target.value = '';
  updateSummary();
};

$('export-results').onclick = () => {
  const header = ['答卷 ID', '保存时间', '已完任务', 'SUS 0–100', '信任均分 1–5',
    ...SUS_ITEMS.map((_, i) => 'SUS' + (i + 1)), ...TRUST_ITEMS.map((_, i) => '信任' + (i + 1)), '遇到的问题'];
  const rows = [header, ...[...records.values()].map(row => {
    const result = scores(row);
    return [row.id, row.savedAt, row.tasks.join(' / '), result.sus, result.trust.toFixed(2), ...row.sus, ...row.trust, row.issue];
  })];
  const quote = value => {
    let text = String(value);
    if (typeof value === 'string' && /^[\s]*[=+@-]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  down('hw3-survey-summary.csv', '\uFEFF' + rows.map(row => row.map(quote).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
};

updateSummary();
