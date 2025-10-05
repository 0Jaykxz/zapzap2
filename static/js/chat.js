const messagesEl = document.getElementById('messages');
const userEl = document.getElementById('user');
const textEl = document.getElementById('text');
const sendBtn = document.getElementById('sendBtn');
let lastTs = 0;

// salvar/recuperar nome do usuário
userEl.value = localStorage.getItem('chatUser') || '';
userEl.addEventListener('change', () => {
  localStorage.setItem('chatUser', userEl.value);
});

function escapeHtml(s) {
  return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

// gerar cor baseada no nome
function userColor(name) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 70%, 40%)`;
}

function renderMessage(m) {
  const div = document.createElement('div');
  div.classList.add('d-flex','flex-column');
  const isMe = (m.user === userEl.value);
  const msgBox = document.createElement('div');
  msgBox.classList.add('message');
  msgBox.classList.add(isMe ? 'me' : 'other');
  msgBox.innerHTML = `<span class="username" style="color:${userColor(m.user)}">${escapeHtml(m.user)}</span>: ${escapeHtml(m.text)}`;
  const meta = document.createElement('div');
  meta.className = 'meta';
  const date = new Date(m.ts * 1000);
  meta.textContent = date.toLocaleString();
  div.appendChild(msgBox);
  div.appendChild(meta);
  return div;
}

async function fetchMessages() {
  try {
    const res = await fetch(`/messages?since=${lastTs}`);
    if (!res.ok) return;
    const data = await res.json();
    if (data.length) {
      data.forEach(m => {
        messagesEl.appendChild(renderMessage(m));
        lastTs = Math.max(lastTs, m.ts);
      });
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }
  } catch (err) {
    console.error('Erro fetching messages', err);
  }
}

async function sendMessage() {
  const text = textEl.value.trim();
  const user = userEl.value.trim() || 'Anon';
  if (!text) return;
  const payload = { user, text };
  try {
    const res = await fetch('/messages', {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
    });
    if (res.ok) {
      textEl.value = '';
      await fetchMessages();
    } else {
      const err = await res.json();
      alert('Erro: ' + (err.error || 'desconhecido'));
    }
  } catch (err) {
    console.error('Erro enviando', err);
  }
}

sendBtn.addEventListener('click', sendMessage);
textEl.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

setInterval(fetchMessages, 1200);
fetchMessages();