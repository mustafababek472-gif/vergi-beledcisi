'use strict';

const AI = (() => {
  let isOpen = false;
  let isLoading = false;
  let messages = [];

  function init() {
    injectHTML();
    bindEvents();
  }

  function injectHTML() {
    const el = document.createElement('div');
    el.id = 'ai-widget';
    el.innerHTML = `
      <button class="ai-fab" id="ai-fab" title="AI Vergi Köməkçisi">
        <span class="ai-fab-icon">✨</span>
        <span class="ai-fab-label">AI Köməkçi</span>
      </button>

      <div class="ai-panel" id="ai-panel">
        <div class="ai-panel-header">
          <div class="ai-panel-title">
            <span class="ai-panel-icon">✨</span>
            <div>
              <div class="ai-panel-name">Vergi AI Köməkçisi</div>
              <div class="ai-panel-sub">Claude · 2026 Vergi Məcəlləsi</div>
            </div>
          </div>
          <div class="ai-panel-actions">
            <button class="ai-clear-btn" id="ai-clear" title="Söhbəti sıfırla">↺</button>
            <button class="ai-close-btn" id="ai-close">✕</button>
          </div>
        </div>

        <div class="ai-messages" id="ai-messages">
          <div class="ai-welcome">
            <p>Salam! Vergi suallarınızı soruşun.</p>
            <div class="ai-chips">
              <button class="ai-chip" data-q="Maaşımdan nə qədər vergi tutulur?">💰 Maaş vergisi</button>
              <button class="ai-chip" data-q="Fərdi sahibkar üçün hansı vergi rejimləri var?">🏪 Sahibkar vergisi</button>
              <button class="ai-chip" data-q="Ev satarkən vergi ödəyirəmmi?">🏠 Əmlak satışı</button>
              <button class="ai-chip" data-q="İcarə gəlirimə görə vergi necə hesablanır?">🔑 İcarə vergisi</button>
            </div>
          </div>
        </div>

        <div class="ai-input-area">
          <textarea
            id="ai-input"
            class="ai-input"
            placeholder="Vergi sualınızı yazın..."
            rows="1"
          ></textarea>
          <button class="ai-send-btn" id="ai-send">
            <span id="ai-send-icon">➤</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(el);
  }

  function bindEvents() {
    document.getElementById('ai-fab').addEventListener('click', toggle);
    document.getElementById('ai-close').addEventListener('click', close);
    document.getElementById('ai-clear').addEventListener('click', clearChat);
    document.getElementById('ai-send').addEventListener('click', send);

    const input = document.getElementById('ai-input');
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        send();
      }
    });
    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });

    document.getElementById('ai-messages').addEventListener('click', e => {
      const chip = e.target.closest('.ai-chip');
      if (chip) {
        document.getElementById('ai-input').value = chip.dataset.q;
        send();
      }
    });
  }

  function toggle() {
    isOpen ? close() : open();
  }

  function open() {
    isOpen = true;
    document.getElementById('ai-panel').classList.add('open');
    document.getElementById('ai-fab').classList.add('active');
    setTimeout(() => document.getElementById('ai-input').focus(), 300);
  }

  function close() {
    isOpen = false;
    document.getElementById('ai-panel').classList.remove('open');
    document.getElementById('ai-fab').classList.remove('active');
  }

  function clearChat() {
    messages = [];
    const msgEl = document.getElementById('ai-messages');
    msgEl.innerHTML = `
      <div class="ai-welcome">
        <p>Söhbət sıfırlandı. Yeni sual soruşun.</p>
        <div class="ai-chips">
          <button class="ai-chip" data-q="Maaşımdan nə qədər vergi tutulur?">💰 Maaş vergisi</button>
          <button class="ai-chip" data-q="Fərdi sahibkar üçün hansı vergi rejimləri var?">🏪 Sahibkar vergisi</button>
          <button class="ai-chip" data-q="Ev satarkən vergi ödəyirəmmi?">🏠 Əmlak satışı</button>
          <button class="ai-chip" data-q="İcarə gəlirimə görə vergi necə hesablanır?">🔑 İcarə vergisi</button>
        </div>
      </div>`;
  }

  function getCurrentTaxId() {
    if (typeof App === 'undefined') return null;
    return App.getCurrentId ? App.getCurrentId() : null;
  }

  async function send() {
    if (isLoading) return;
    const input = document.getElementById('ai-input');
    const text = input.value.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';

    appendMessage('user', text);
    messages.push({ role: 'user', content: text });

    const welcome = document.querySelector('.ai-welcome');
    if (welcome) welcome.remove();

    isLoading = true;
    const thinkingId = appendThinking();

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, taxId: getCurrentTaxId() })
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Bilinməyən xəta' }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      const data = await res.json();
      const reply = data.content?.[0]?.text || 'Cavab alınmadı.';

      removeThinking(thinkingId);
      appendMessage('assistant', reply);
      messages.push({ role: 'assistant', content: reply });

    } catch (err) {
      removeThinking(thinkingId);
      appendMessage('error', `⚠️ Xəta: ${err.message}`);
    } finally {
      isLoading = false;
    }
  }

  function appendMessage(role, text) {
    const msgEl = document.getElementById('ai-messages');
    const div = document.createElement('div');
    div.className = `ai-msg ai-msg-${role}`;

    if (role === 'assistant') {
      div.innerHTML = renderMarkdown(text);
    } else if (role === 'error') {
      div.textContent = text;
      div.className += ' ai-msg-error-box';
    } else {
      div.textContent = text;
    }

    msgEl.appendChild(div);
    msgEl.scrollTop = msgEl.scrollHeight;
    return div;
  }

  function appendThinking() {
    const id = 'thinking-' + Date.now();
    const msgEl = document.getElementById('ai-messages');
    const div = document.createElement('div');
    div.className = 'ai-msg ai-msg-assistant ai-thinking';
    div.id = id;
    div.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
    msgEl.appendChild(div);
    msgEl.scrollTop = msgEl.scrollHeight;
    return id;
  }

  function removeThinking(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
  }

  function renderMarkdown(text) {
    return text
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code>$1</code>')
      .replace(/^#{1,3}\s(.+)$/gm, '<strong>$1</strong>')
      .replace(/^[-•]\s(.+)$/gm, '<li>$1</li>')
      .replace(/((<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>')
      .replace(/\n/g, '<br>');
  }

  return { init };
})();

document.addEventListener('DOMContentLoaded', AI.init);
