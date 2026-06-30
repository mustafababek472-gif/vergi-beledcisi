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
    makeDraggable();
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

  // ── Drag ──────────────────────────────────────────────────────────────────
  function makeDraggable() {
    const widget = document.getElementById('ai-widget');
    const fab    = document.getElementById('ai-fab');

    // Saxlanmış mövqeyi bərpa et
    const saved = JSON.parse(localStorage.getItem('ai-widget-pos') || 'null');
    if (saved) {
      widget.style.bottom = 'auto';
      widget.style.right  = 'auto';
      widget.style.top    = saved.top  + 'px';
      widget.style.left   = saved.left + 'px';
    }

    let dragging = false, startX, startY, startLeft, startTop, moved = false;

    fab.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      dragging = true;
      moved    = false;
      const rect = widget.getBoundingClientRect();
      startX    = e.clientX;
      startY    = e.clientY;
      startLeft = rect.left;
      startTop  = rect.top;
      widget.style.bottom = 'auto';
      widget.style.right  = 'auto';
      widget.style.left   = startLeft + 'px';
      widget.style.top    = startTop  + 'px';
      widget.style.transition = 'none';
      e.preventDefault();
    });

    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
      if (!moved) return;

      const newLeft = Math.max(0, Math.min(window.innerWidth  - widget.offsetWidth,  startLeft + dx));
      const newTop  = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, startTop  + dy));
      widget.style.left = newLeft + 'px';
      widget.style.top  = newTop  + 'px';
    });

    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      widget.style.transition = '';
      if (moved) {
        localStorage.setItem('ai-widget-pos', JSON.stringify({
          left: parseInt(widget.style.left),
          top:  parseInt(widget.style.top)
        }));
        // Drag baş verdi — növbəti click-i bloklа
        fab.addEventListener('click', e => e.stopImmediatePropagation(), { once: true });
      }
    });

    // Touch dəstəyi
    fab.addEventListener('touchstart', e => {
      const t = e.touches[0];
      const rect = widget.getBoundingClientRect();
      dragging = true; moved = false;
      startX = t.clientX; startY = t.clientY;
      startLeft = rect.left; startTop = rect.top;
      widget.style.bottom = 'auto'; widget.style.right = 'auto';
      widget.style.left = startLeft + 'px'; widget.style.top = startTop + 'px';
    }, { passive: true });

    document.addEventListener('touchmove', e => {
      if (!dragging) return;
      const t = e.touches[0];
      const dx = t.clientX - startX, dy = t.clientY - startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;
      if (!moved) return;
      widget.style.left = Math.max(0, Math.min(window.innerWidth  - widget.offsetWidth,  startLeft + dx)) + 'px';
      widget.style.top  = Math.max(0, Math.min(window.innerHeight - widget.offsetHeight, startTop  + dy)) + 'px';
    }, { passive: true });

    document.addEventListener('touchend', () => {
      if (dragging && moved) {
        localStorage.setItem('ai-widget-pos', JSON.stringify({
          left: parseInt(widget.style.left),
          top:  parseInt(widget.style.top)
        }));
      }
      dragging = false;
    });
  }

  function toggle() {
    isOpen ? close() : open();
  }

  function open() {
    isOpen = true;
    const widget = document.getElementById('ai-widget');
    const panel  = document.getElementById('ai-panel');

    // Widget-in viewport mövqeyinə görə panel istiqamətini clamplayır
    const wr = widget.getBoundingClientRect();
    const pw = 380;
    const ph = 560;
    const margin = 8;

    // Üst/alt: default üstdə, üst kənar olduqda altda
    if (wr.top - ph - 12 < margin) {
      panel.style.bottom = 'auto';
      panel.style.top    = '100%';
      panel.style.marginTop = '12px';
      panel.style.marginBottom = '';
    } else {
      panel.style.bottom = 'calc(100% + 12px)';
      panel.style.top    = 'auto';
      panel.style.marginTop = '';
      panel.style.marginBottom = '';
    }

    // Sol/sağ: default sağa bağlı, sağ kənar keçdikdə sola
    if (wr.right < pw + margin) {
      panel.style.right = 'auto';
      panel.style.left  = '0';
    } else {
      panel.style.right = '0';
      panel.style.left  = 'auto';
    }

    panel.classList.add('open');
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
