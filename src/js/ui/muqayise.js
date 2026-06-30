'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Vergi Rejimlər Müqayisəsi — SV vs GV vs Sabit
// ═══════════════════════════════════════════════════════════════════════════
const Muqayise = (() => {

  function mount(container) {
    render(container);
    bindEvents(container);
  }

  function render(container) {
    container.innerHTML = `
<div class="mq-shell">
  <div class="mq-header">
    <h2 class="mq-title">⚖️ Vergi Rejimlər Müqayisəsi</h2>
    <p class="mq-sub">Hansı vergi rejimi sizin üçün daha əlverişlidir?</p>
  </div>

  <div class="mq-inputs">
    <div class="mq-input-card">
      <div class="mq-input-title">📊 Gəlir məlumatları</div>
      <div class="pr-grid">
        <div class="pr-field">
          <label>Aylıq dövriyyə (AZN)</label>
          <input type="number" id="mq-dovriyye" class="bey-input" placeholder="15000" min="0">
          <span class="bey-sub">Satışdan aylıq gəlir</span>
        </div>
        <div class="pr-field">
          <label>Aylıq xərclər (AZN) <span class="am-opt">SV / Sabit üçün daxil deyil</span></label>
          <input type="number" id="mq-xercler" class="bey-input" placeholder="10000" min="0">
          <span class="bey-sub">GV baza hesablaması üçün</span>
        </div>
        <div class="pr-field">
          <label>Fəaliyyət növü (Sabit üçün)</label>
          <select id="mq-feal" class="bey-input">
            <option value="berber">Bərbər (25 AZN baza)</option>
            <option value="tikisci">Tikişçi (15 AZN baza)</option>
            <option value="taksi">Taksi (40 AZN baza)</option>
            <option value="ofisiant">Ofisiant (15 AZN baza)</option>
            <option value="daye">Dayə (20 AZN baza)</option>
            <option value="muhafizeci">Mühafizəçi (20 AZN baza)</option>
            <option value="evtemizliyi">Ev təmizliyi (15 AZN baza)</option>
            <option value="fotograf">Fotoqraf (20 AZN baza)</option>
            <option value="saatci">Saatçı (15 AZN baza)</option>
          </select>
        </div>
        <div class="pr-field">
          <label>Zona (Sabit üçün)</label>
          <select id="mq-zona" class="bey-input">
            <option value="baki">Bakı (2.0x)</option>
            <option value="boyuk">Böyük şəhər (1.5x)</option>
            <option value="orta">Orta şəhər (1.0x)</option>
            <option value="kend">Kənd (0.5x)</option>
          </select>
        </div>
        <div class="pr-field">
          <label>POS terminal varmı? (SV Ümumi)</label>
          <select id="mq-pos" class="bey-input">
            <option value="0">Xeyr</option>
            <option value="1">Bəli</option>
          </select>
        </div>
        <div class="pr-field" style="align-self:end">
          <button id="mq-calc" class="mc-btn mc-btn-add" style="width:100%">⚖️ Müqayisə et</button>
        </div>
      </div>
    </div>
  </div>

  <div id="mq-result"></div>
</div>`;
  }

  function bindEvents(container) {
    container.querySelector('#mq-calc').addEventListener('click', () => calc(container));
    container.querySelectorAll('#mq-dovriyye,#mq-xercler').forEach(el => {
      el.addEventListener('input', () => calc(container));
    });
  }

  function calc(container) {
    const dovriyye = +container.querySelector('#mq-dovriyye').value || 0;
    const xercler  = +container.querySelector('#mq-xercler').value  || 0;
    const feal     = container.querySelector('#mq-feal').value;
    const zona     = container.querySelector('#mq-zona').value;
    const posVar   = container.querySelector('#mq-pos').value === '1';

    if (!dovriyye) {
      container.querySelector('#mq-result').innerHTML =
        '<div class="calc-placeholder">💡 Aylıq dövriyyəni daxil edin</div>';
      return;
    }

    // ── SV Ümumi ─────────────────────────────────────────────────────────
    const svR = VC.calcSv({ nov:'umumi', dovriyye, posVar, nagd:0, posMeblug:0 });
    const svAylig = svR.svVergi + svR.dsmf + svR.its;
    const svIllik = svAylig * 12;

    // ── SV İaşə (oxşar dövriyyə ilə) ─────────────────────────────────────
    const svIR   = VC.calcSv({ nov:'iase', dovriyye:0, posVar:false, nagd: Math.round(dovriyye*0.7), posMeblug: Math.round(dovriyye*0.3) });
    const svIAylig = svIR.svVergi + svIR.dsmf + svIR.its;
    const svIIllik = svIAylig * 12;

    // ── GV (mənfəətdən 20% + DSMF) ───────────────────────────────────────
    const menf   = Math.max(0, dovriyye - xercler);
    const gvVergi = menf * 0.20;
    const gvDsmf  = Math.min(400, Math.max(60, dovriyye * 0.02));
    const gvIts   = 16;
    const gvAylig = gvVergi + gvDsmf + gvIts;
    const gvIllik = gvAylig * 12;

    // ── Sabit Məbləğ ─────────────────────────────────────────────────────
    const sabitR  = VC.calcSabitMeblег({ feal, zona, oturacaq: 20, ton: 5 });
    const sabitAylig = sabitR.cumle;
    const sabitIllik = sabitR.illik;

    // ── GV (əmək haqqı baxımından, yəni brut=dovriyye) ───────────────────
    // fiziki şəxs sahib kimi maaş götürmür, amma eyniləşdirmək üçün
    const minV   = Math.min(svAylig, gvAylig, sabitAylig);

    const scenarios = [
      { label: 'SV Ümumi rejim', emoji: '🛒', aylig: svAylig, illik: svIllik,
        detail: `Dövriyyənin 2% · DSMF ${formatN(svR.dsmf)} · İTS ${formatN(svR.its)}`,
        madde: 'VM m.218', warn: svR.edvXeberdariq ? '⚠️ ƏDV həddinə yaxınlaşırsınız (200 000 AZN)' : '' },
      { label: 'SV İaşə rejim', emoji: '🍽️', aylig: svIAylig, illik: svIIllik,
        detail: `Nağd 8% + POS 6% · DSMF ${formatN(svIR.dsmf)} · İTS ${formatN(svIR.its)}`,
        madde: 'VM m.218.7', warn: '' },
      { label: 'GV (mənfəət üzrə)', emoji: '💼', aylig: gvAylig, illik: gvIllik,
        detail: `Mənfəət ${formatN(menf)} × 20% = ${formatN(gvVergi)} + DSMF + İTS`,
        madde: 'VM m.101', warn: xercler > dovriyye ? '⚠️ Xərclər dövriyyədən artıqdır — zərər' : '' },
      { label: 'Sabit məbləğ', emoji: '✂️', aylig: sabitAylig, illik: sabitIllik,
        detail: `Baza vergi ${formatN(sabitR.vergi)} + DSMF ${formatN(sabitR.dsmf)} + İTS ${formatN(sabitR.its)}`,
        madde: 'VM m.219', warn: '' },
    ].sort((a, b) => a.aylig - b.aylig);

    const best = scenarios[0];

    const cards = scenarios.map((s, i) => `
<div class="mq-card ${i === 0 ? 'mq-best' : ''}">
  ${i === 0 ? '<div class="mq-badge">✅ Ən əlverişli</div>' : ''}
  <div class="mq-card-top">
    <span class="mq-card-emoji">${s.emoji}</span>
    <div>
      <div class="mq-card-name">${s.label}</div>
      <div class="mq-card-madde">${s.madde}</div>
    </div>
  </div>
  <div class="mq-card-nums">
    <div class="mq-num-row"><span>Aylıq vergi yükü</span><span class="mq-num">${formatN(s.aylig)}</span></div>
    <div class="mq-num-row"><span>İllik vergi yükü</span><span class="mq-num">${formatN(s.illik)}</span></div>
    <div class="mq-num-row"><span>Dövriyyənin %-i</span><span class="mq-num">${dovriyye > 0 ? (s.aylig/dovriyye*100).toFixed(1) : 0}%</span></div>
  </div>
  <div class="mq-card-detail">${s.detail}</div>
  ${s.warn ? `<div class="mq-warn">${s.warn}</div>` : ''}
</div>`).join('');

    const saving = scenarios[scenarios.length-1].illik - best.illik;

    container.querySelector('#mq-result').innerHTML = `
<div class="mq-result-header">
  <div class="mq-saving">
    💡 Ən əlverişli rejim: <strong>${best.label}</strong>
    ${saving > 0 ? ` — İldə <strong>${formatN(saving)}</strong> qənaət` : ''}
  </div>
</div>
<div class="mq-cards">${cards}</div>
<div class="mq-note">
  ℹ️ Bu müqayisə yalnız əsas vergi yükünü göstərir. Faktiki hesablama üçün mühasibə müraciət edin.
  DSMF, İTS, ƏDV registrasiyası və digər öhdəliklər fərqlilik göstərə bilər.
</div>`;

    if (typeof Tarix !== 'undefined') {
      Tarix.push('muqayise', '⚖️ Rejim müqayisəsi', best.aylig, `${best.label} · ${formatN(dovriyye)} dövriyyə`);
    }
  }

  function formatN(n) {
    return (+(n||0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
  }

  return { mount };
})();
