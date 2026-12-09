const log = document.getElementById('log');
const welcome = document.getElementById('welcome');
const form = document.getElementById('compose');
const question = document.getElementById('question');
const send = document.getElementById('send');
const reset = document.getElementById('reset');
const analyzeCase = document.getElementById('analyze-case');

function setQuestion(content) {
  question.value = content;
  question.focus();
}
let messages = [];
let session = newSession();

function appendMessage(kind, speaker, content) {
  const article = document.createElement('article');
  article.className = 'message ' + kind;
  const name = document.createElement('strong');
  name.className = 'speaker';
  name.textContent = speaker;
  const body = document.createElement('div');
  body.className = 'message-body';
  body.innerHTML = renderReply(content);
  article.append(name, body);
  log.append(article);
  log.scrollTop = log.scrollHeight;
  return body;
}


reset.addEventListener('click', () => {
  if (send.disabled) return;
  messages = [];
  session = newSession();
  log.replaceChildren(welcome);
  question.value = '';
  question.focus();
});

question.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
  event.preventDefault();
  form.requestSubmit();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const content = question.value.trim();
  if (!content || send.disabled) return;

  const turn = { role: 'user', content };
  send.disabled = true;
  reset.disabled = true;
  const discussionButtons = document.querySelectorAll('#analyze-case, .activity-review button[type=submit], [data-discussion-submit]');
  for (const button of discussionButtons) button.disabled = true;
  question.readOnly = true;
  send.textContent = '等待中';
  welcome.remove();
  question.value = '';
  appendMessage('user', '你', content);
  const answer = appendMessage('assistant', '课程助手', '正在回答…');
  try {
    const result = await askAgent([...messages, turn], { session });
    if (typeof result.reply !== 'string' || !result.reply.trim()) {
      throw new Error('服务器未返回可显示的回答');
    }
    messages.push(turn, { role: 'assistant', content: result.reply });
    const sourceStart = result.reply.search(/^\s*(?:\*\*)?【出处】/m);
    answer.innerHTML = renderReply(sourceStart === -1 ? result.reply : result.reply.slice(0, sourceStart).trimEnd());
    if (sourceStart !== -1) {
      const source = document.createElement('div');
      source.className = 'source';
      source.innerHTML = renderReply(result.reply.slice(sourceStart).trim());
      answer.append(source);
    }
  } catch (error) {
    answer.parentElement.classList.add('error');
    answer.textContent = '发送失败。' + error.message + '。问题已恢复，可再次发送。';
    if (!question.value) question.value = content;
  } finally {
    send.disabled = false;
    reset.disabled = false;
    for (const button of discussionButtons) button.disabled = false;
    question.readOnly = false;
    send.textContent = '发送';
    log.scrollTop = log.scrollHeight;
    question.focus();
  }
});
