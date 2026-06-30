'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Amortizasiya Kalkulyatoru — VM m.114
// ═══════════════════════════════════════════════════════════════════════════
const Amortizasiya = (() => {

  // VM m.114.3 — kateqoriyalar və il dərəcələri
  const KATEQORIYALAR = [
    { id: 'bina',      ad: 'Binalar və tikililər',              derece: 0.07,  misalQiymet: 500000 },
    { id: 'masin',     ad: 'Maşın, avadanlıq, mexanizm',        derece: 0.25,  misalQiymet: 100000 },
    { id: 'komputer',  ad: 'Kompüter, rabitə avadanlığı',        derece: 0.25,  misalQiymet: 10000  },
    { id: 'neqliyyat', ad: 'Nəqliyyat vasitələri',               derece: 0.25,  misalQiymet: 80000  },
    { id: 'mebel',     ad: 'Mebel, inventar',                    derece: 0.20,  misalQiymet: 20000  },
    { id: 'qeyriMaddi',ad: 'Qeyri-maddi aktivlər (patentlər)',   derece: 0.10,  misalQiymet: 30000  },
    { id: 'digər',     ad: 'Digər (xüsusi dərəcə)',              derece: 0.20,  misalQiymet: 50000  },
  ];

  let aktivler = [];

  function mount(container) {
    render(container);
  }

  function render(container) {
    const katOpts = KATEQORIYALAR.map(k =>
      `<option value="${k.id}" data-derece="${k.derece}">${k.ad} — ${(k.derece*100).toFixed(0)}%</option>`
    ).join('');

    container.innerHTML = `
<div class="am-shell">
  <div class="am-header">
    <h2 class="am-title">📉 Amortizasiya Kalkulyatoru</h2>
    <p class="am-sub">VM m.114 — azalan qalıq metodu (Azərbaycan vergi uçotu)</p>
  </div>

  <!-- Aktiv əlavə etmə formu -->
  <div class="am-add-card">
    <div class="am-add-title">Yeni əsas vəsait əlavə et</div>
    <div class="am-add-grid">
      <div class="pr-field">
        <label>Aktivin adı</label>
        <input id="am-ad" class="bey-input" placeholder="Dell Server">
      </div>
      <div class="pr-field">
        <label>Kateqoriya</label>
        <select id="am-kat" class="bey-input">${katOpts}</select>
      </div>
      <div class="pr-field">
        <label>İlkin dəyər (AZN)</label>
        <input type="number" id="am-qiymet" class="bey-input" placeholder="10000" min="0">
      </div>
      <div class="pr-field">
        <label>Alındığı il</label>
        <input type="number" id="am-il" class="bey-input"
          value="${new Date().getFullYear()}" min="2000" max="${new Date().getFullYear()}">
      </div>
      <div class="pr-field">
        <label>Xüsusi dərəcə (%) <span class="am-opt">(boş = kateqoriya dərəcəsi)</span></label>
        <input type="number" id="am-derece" class="bey-input" placeholder="25" min="1" max="100">
      </div>
      <div class="pr-field" style="align-self:end">
        <button id="am-add" class="mc-btn mc-btn-add">+ Əlavə et</button>
      </div>
    </div>
  </div>

  <!-- Aktiv cədvəli -->
  <div id="am-table-section" style="display:none">
    <div class="am-table-header">
      <span class="am-table-title">Əsas vəsaitlər cədvəli</span>
      <div style="display:flex;gap:8px">
        <button id="am-dl" class="mc-btn mc-btn-dl">⬇ Excel Yüklə</button>
        <button id="am-clear-all" class="mc-btn" style="background:var(--glass);border:1px solid var(--glass-border)">Sıfırla</button>
      </div>
    </div>
    <div id="am-list"></div>
  </div>

  <!-- Yekun xülasə -->
  <div id="am-summary"></div>
</div>`;

    container.querySelector('#am-add').addEventListener('click', () => addAktiv(container));
    container.querySelector('#am-kat').addEventListener('change', e => {
      const opt  = e.target.selectedOptions[0];
      const custom = container.querySelector('#am-derece');
      if (!custom.value) {
        const d = KATEQORIYALAR.find(k => k.id === e.target.value);
        if (d) custom.placeholder = (d.derece * 100).toFixed(0);
      }
    });

    renderAktivler(container);
  }

  function addAktiv(container) {
    const ad      = container.querySelector('#am-ad').value.trim();
    const katId   = container.querySelector('#am-kat').value;
    const qiymet  = +container.querySelector('#am-qiymet').value || 0;
    const alIl    = +container.querySelector('#am-il').value || new Date().getFullYear();
    const customD = +container.querySelector('#am-derece').value;

    if (!ad)     { alert('Aktivin adını daxil edin.'); return; }
    if (!qiymet) { alert('İlkin dəyəri daxil edin.'); return; }

    const kat    = KATEQORIYALAR.find(k => k.id === katId);
    const derece = customD ? customD / 100 : (kat?.derece || 0.20);

    aktivler.push({ id: Date.now(), ad, katId, katAd: kat?.ad || katId, qiymet, alIl, derece });

    container.querySelector('#am-ad').value = '';
    container.querySelector('#am-qiymet').value = '';
    container.querySelector('#am-derece').value = '';

    renderAktivler(container);
  }

  function calcAmortz(aktiv, ilSayi = 5) {
    const rows  = [];
    let qaliq   = aktiv.qiymet;
    for (let i = 0; i < ilSayi; i++) {
      const il       = aktiv.alIl + i;
      const amortz   = Math.min(qaliq, qaliq * aktiv.derece);
      qaliq          = Math.max(0, qaliq - amortz);
      rows.push({ il, amortz, qaliq });
      if (qaliq === 0) break;
    }
    return rows;
  }

  function renderAktivler(container) {
    if (!aktivler.length) {
      container.querySelector('#am-table-section').style.display = 'none';
      container.querySelector('#am-summary').innerHTML = '';
      return;
    }

    container.querySelector('#am-table-section').style.display = 'block';

    const f = n => (+(n||0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
    const cariIl = new Date().getFullYear();

    let listHtml = '';
    let totalCariAmortz = 0;

    aktivler.forEach((akt, idx) => {
      const rows    = calcAmortz(akt, 8);
      const cariRow = rows.find(r => r.il === cariIl);
      const cariAm  = cariRow?.amortz || 0;
      totalCariAmortz += cariAm;

      listHtml += `
<div class="am-aktiv-card">
  <div class="am-aktiv-header">
    <div class="am-aktiv-info">
      <span class="am-aktiv-name">${idx+1}. ${akt.ad}</span>
      <span class="am-aktiv-kat">${akt.katAd} · ${(akt.derece*100).toFixed(0)}%</span>
    </div>
    <div class="am-aktiv-meta">
      <span>İlkin dəyər: <strong>${f(akt.qiymet)}</strong></span>
      <span>Alındı: ${akt.alIl}</span>
      <span class="am-cari-label">${cariIl} amortizasiyası: <strong>${f(cariAm)}</strong></span>
    </div>
    <button class="mc-del am-del" data-idx="${idx}">✕</button>
  </div>
  <div class="am-table-wrap">
    <table class="am-table">
      <thead><tr><th>İl</th><th>Hesablanmış amortizasiya</th><th>Qalıq dəyər</th></tr></thead>
      <tbody>
        ${rows.map(r => `
        <tr class="${r.il === cariIl ? 'am-cari-row' : ''}">
          <td>${r.il}${r.il === cariIl ? ' 📍' : ''}</td>
          <td class="mc-val">${f(r.amortz)}</td>
          <td class="mc-val">${f(r.qaliq)}</td>
        </tr>`).join('')}
      </tbody>
    </table>
  </div>
</div>`;
    });

    container.querySelector('#am-list').innerHTML = listHtml;
    container.querySelector('#am-summary').innerHTML = `
<div class="am-sum-box">
  <div class="am-sum-item">
    <div class="am-sum-label">Aktivlər sayı</div>
    <div class="am-sum-val">${aktivler.length}</div>
  </div>
  <div class="am-sum-item">
    <div class="am-sum-label">Cəmi ilkin dəyər</div>
    <div class="am-sum-val">${f(aktivler.reduce((s,a) => s + a.qiymet, 0))}</div>
  </div>
  <div class="am-sum-item green">
    <div class="am-sum-label">${cariIl} — Cəmi amortizasiya xərci</div>
    <div class="am-sum-val">${f(totalCariAmortz)}</div>
    <div class="am-sum-sub">Mənfəət vergisi bazasından çıxılır (VM m.114)</div>
  </div>
</div>`;

    container.querySelectorAll('.am-del').forEach(btn => {
      btn.addEventListener('click', () => {
        aktivler.splice(+btn.dataset.idx, 1);
        renderAktivler(container);
      });
    });

    container.querySelector('#am-dl').addEventListener('click', e => downloadExcel(e.currentTarget));
    container.querySelector('#am-clear-all').addEventListener('click', () => {
      if (confirm('Bütün aktivlər silinsin?')) { aktivler = []; renderAktivler(container); }
    });

    // Tarixə yaz
    if (typeof Tarix !== 'undefined') {
      Tarix.push('amortz', '📉 Amortizasiya', totalCariAmortz, `${aktivler.length} aktiv · ${cariIl}`);
    }
  }

  async function downloadExcel(btn) {
    if (!aktivler.length) return;
    btn.textContent = '⏳...';
    btn.disabled = true;
    const cariIl = new Date().getFullYear();
    try {
      const res = await fetch('/api/amortizasiya', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ aktivler, cariIl }),
      });
      if (!res.ok) throw new Error('Server xətası');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `Amortizasiya_${cariIl}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      btn.textContent = '✅ Yükləndi!';
      setTimeout(() => { btn.textContent = '⬇ Excel Yüklə'; btn.disabled = false; }, 2500);
    } catch (e) {
      alert('Xəta: ' + e.message);
      btn.textContent = '⬇ Excel Yüklə';
      btn.disabled = false;
    }
  }

  return { mount };
})();
