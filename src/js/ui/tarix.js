'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Hesablama Tarixi — localStorage
// ═══════════════════════════════════════════════════════════════════════════
const Tarix = (() => {

  const KEY     = 'vb3_tarix';
  const MAX     = 50;

  const LABELS = {
    gelir:       '💼 Gəlir Vergisi',
    sv:          '🛒 Sadələşdirilmiş V.',
    aksiz:       '🚗 Aksiz',
    yol:         '🛣 Yol Vergisi',
    'emlak-satis':'🏠 Əmlak Satışı',
    sabit:       '✂️ Sabit Məbləğ',
    torpaq:      '🌱 Torpaq Vergisi',
    'emlak-illik':'🏠 Əmlak (İllik)',
    edv:         '🧾 ƏDV',
    menfeet:     '🏢 Mənfəət Vergisi',
    amortz:      '📉 Amortizasiya',
    muqayise:    '⚖️ Müqayisə',
  };

  function push(taxId, label, amount, detail) {
    const list = getAll();
    list.unshift({
      id:     Date.now(),
      taxId,
      label:  label || LABELS[taxId] || taxId,
      amount,
      detail,
      ts:     new Date().toISOString(),
    });
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
    } catch { /* quota full */ }
  }

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
  }

  function clear() { localStorage.removeItem(KEY); }

  function mount(container) {
    render(container);
  }

  function render(container) {
    const list = getAll();
    if (!list.length) {
      container.innerHTML = `
<div class="th-shell">
  <div class="th-empty">
    <div style="font-size:40px;margin-bottom:12px">🕐</div>
    <div>Hələ heç bir hesablama yoxdur.</div>
    <div style="margin-top:6px;font-size:12px;color:var(--text3)">Hesabla tabında dəyər daxil etdikdə avtomatik saxlanılır.</div>
  </div>
</div>`;
      return;
    }

    const rows = list.map(e => {
      const d    = new Date(e.ts);
      const date = `${d.getDate().toString().padStart(2,'0')}.${(d.getMonth()+1).toString().padStart(2,'0')}.${d.getFullYear()}`;
      const time = `${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
      const amtStr = e.amount != null
        ? (e.amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼'
        : '—';
      return `
<div class="th-row" data-id="${e.taxId}">
  <div class="th-lbl">${e.label}</div>
  <div class="th-detail">${e.detail || ''}</div>
  <div class="th-amt">${amtStr}</div>
  <div class="th-date">${date} ${time}</div>
  <button class="th-goto" data-id="${e.taxId}">→ Aç</button>
</div>`;
    }).join('');

    container.innerHTML = `
<div class="th-shell">
  <div class="th-header">
    <h3 class="th-title">🕐 Hesablama Tarixi</h3>
    <button id="th-clear" class="th-clear-btn">🗑 Hamısını sil</button>
  </div>
  <div class="th-list">${rows}</div>
</div>`;

    container.querySelector('#th-clear').addEventListener('click', () => {
      if (confirm('Bütün tarix silinsin?')) { clear(); render(container); }
    });

    container.querySelectorAll('.th-goto').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        if (window.App && typeof App.selectById === 'function') App.selectById(id);
      });
    });
  }

  return { push, getAll, clear, mount };
})();
