const scenario = document.getElementById('scenario');
const startScenario = document.getElementById('start-scenario');
const courseInputs = document.querySelectorAll('input[name="sim-course"]');
const simulate = document.getElementById('simulate');
const screenNotice = document.getElementById('screen-notice');
const courseStatus = document.getElementById('screen-course-status');
const actionStatus = document.getElementById('screen-action-status');
const instruction = document.getElementById('scenario-instruction');
const outcome = document.getElementById('outcome');
const debrief = document.getElementById('debrief');
const designWorkspace = document.getElementById('design-workspace');
const designForm = document.getElementById('design-form');
const observationNote = document.getElementById('design-observation');
const designIdea = document.getElementById('design-idea');
const prototypeForm = document.getElementById('prototype-form');
const locationSelect = document.getElementById('prototype-location');
const analysis = document.getElementById('analysis-workspace');
const feedbackLocations = { top: screenNotice, course: courseStatus, action: actionStatus };
let observation = '';
let prototypeLocation = '';
let testedLocation = '';

function resetSimulation() {
  for (const input of courseInputs) {
    input.checked = false;
    input.disabled = false;
  }
  simulate.disabled = true;
  screenNotice.textContent = '选课开放';
  screenNotice.classList.remove('revealed');
  courseStatus.hidden = true;
  courseStatus.textContent = '';
  actionStatus.textContent = '';
  outcome.hidden = true;
}

function startFirstRun() {
  observation = '';
  prototypeLocation = '';
  testedLocation = '';
  resetSimulation();
  instruction.textContent = '请选择「工程心理学」并提交。';
  debrief.hidden = true;
  designWorkspace.hidden = true;
  prototypeForm.hidden = true;
  scenario.hidden = false;
  document.getElementById('case-title').focus();
}

startScenario.addEventListener('click', startFirstRun);
document.getElementById('restart-scenario').addEventListener('click', startFirstRun);

for (const input of courseInputs) {
  input.addEventListener('change', () => {
    simulate.disabled = false;
    actionStatus.textContent = '';
  });
}

simulate.addEventListener('click', () => {
  if (simulate.disabled) return;
  const selected = document.querySelector('input[name="sim-course"]:checked');
  if (selected?.value !== 'engineering') {
    actionStatus.textContent = '请选择「工程心理学」。';
    return;
  }
  actionStatus.textContent = '';
  simulate.disabled = true;
  for (const input of courseInputs) input.disabled = true;
  if (prototypeLocation) {
    const feedback = feedbackLocations[prototypeLocation];
    feedback.hidden = false;
    feedback.textContent = '名额已满';
    testedLocation = Array.from(locationSelect.options).find(option => option.value === prototypeLocation).textContent;
    instruction.textContent = '记录这一次你是否看到了提示。把观察告诉 AI，再决定要不要继续改。';
    return;
  }
  screenNotice.textContent = '名额已满';
  outcome.hidden = false;
  instruction.textContent = '';
});

for (const choice of outcome.querySelectorAll('button')) {
  choice.addEventListener('click', () => {
    observation = choice.value;
    outcome.hidden = true;
    screenNotice.classList.add('revealed');
    debrief.hidden = false;
    designWorkspace.hidden = false;
    debrief.focus();
  });
}

designIdea.addEventListener('input', () => designIdea.setCustomValidity(''));

designForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (analyzeCase.disabled) return;
  if (!designIdea.value.trim()) {
    designIdea.setCustomValidity('请先写下一个你想尝试的改动。');
    designIdea.reportValidity();
    return;
  }
  analysis.hidden = false;
  prototypeForm.hidden = false;
  const note = observationNote.value.trim() || '没有记录首次看向哪里';
  const prototype = testedLocation ? '我已试过把提示放在「' + testedLocation + '」。' : '';
  setQuestion('我在模拟中提交「工程心理学」后' + observation + '，实际提示出现在页顶。我的观察：'
    + note + '。我的改法和理由：' + designIdea.value.trim() + '。' + prototype
    + '请先评价我的想法，然后问我一个问题，引导我选择或验证改动。把决定留给我。');
});

prototypeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  prototypeLocation = locationSelect.value;
  if (!prototypeLocation) return;
  resetSimulation();
  debrief.hidden = true;
  instruction.textContent = '请用你刚才的设置重新提交「工程心理学」。';
  document.getElementById('case-title').focus();
});
