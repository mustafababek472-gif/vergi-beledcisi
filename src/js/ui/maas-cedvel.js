'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Maaş Cədvəli — çoxlu işçi üçün aylıq maaş hesablama modulu
// ═══════════════════════════════════════════════════════════════════════════
const MaasCedvel = (() => {

  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];

  let isciler = [];   // [{id, ad, soyad, vezife, brut, rejim, esasIs, statuslar:{}}]
  let ay      = new Date().getMonth() + 1;
  let il      = new Date().getFullYear();
  let sirketAd = '';

  // ── DOM qaytarır ────────────────────────────────────────────────────────
  function mount(container) {
    container.innerHTML = buildShell();
    bindEvents(container);
    renderTable(container);
  }

  function buildShell() {
    const ayOpts = AYLAR.map((a, i) =>
      `<option value="${i+1}" ${ay===i+1?'selected':''}>${a}</option>`).join('');
    const ilOpts = [il, il-1].map(y =>
      `<option value="${y}" ${il===y?'selected':''}>${y}</option>`).join('');
    return `
<div class="mc-shell">
  <div class="mc-toolbar">
    <div class="mc-toolbar-left">
      <input id="mc-sirket" class="mc-input-sm" value="${sirketAd}" placeholder="Şirkət / Müəssisə adı">
      <select id="mc-ay" class="mc-input-sm">${ayOpts}</select>
      <select id="mc-il" class="mc-input-sm">${ilOpts}</select>
    </div>
    <div class="mc-toolbar-right">
      <button id="mc-add-btn" class="mc-btn mc-btn-add">+ İşçi əlavə et</button>
      <button id="mc-dl-btn" class="mc-btn mc-btn-dl">⬇ Excel Yüklə</button>
      <button id="mc-dsmf-btn" class="mc-btn mc-btn-dsmf">📋 DSMF Hesabatı</button>
    </div>
  </div>

  <!-- İşçi əlavə etmə formu -->
  <div class="mc-add-form" id="mc-add-form" style="display:none">
    <div class="mc-add-title">Yeni işçi</div>
    <div class="mc-add-grid">
      <div class="mc-field">
        <label>Ad</label>
        <input id="mc-new-ad" class="bey-input" placeholder="Əli">
      </div>
      <div class="mc-field">
        <label>Soyad</label>
        <input id="mc-new-soyad" class="bey-input" placeholder="Əliyev">
      </div>
      <div class="mc-field">
        <label>Vəzifə</label>
        <input id="mc-new-vezife" class="bey-input" placeholder="Mühasib">
      </div>
      <div class="mc-field">
        <label>Brüt maaş (AZN)</label>
        <input type="number" id="mc-new-brut" class="bey-input" placeholder="1000" min="0">
      </div>
      <div class="mc-field">
        <label>Vergi rejimi</label>
        <select id="mc-new-rejim" class="bey-input">
          <option value="A">Rejim A (Özəl sektor)</option>
          <option value="B">Rejim B (Dövlət/Neft)</option>
        </select>
      </div>
      <div class="mc-field">
        <label>Əsas iş yeri</label>
        <select id="mc-new-esasis" class="bey-input">
          <option value="1">Bəli — əsas iş yeridir</option>
          <option value="0">Xeyr — əlavə iş yeri</option>
        </select>
      </div>
    </div>
    <div class="mc-add-checks">
      <label class="bey-chk"><input type="checkbox" id="mc-st-sehid"> Şəhid ailəsi (800 AZN)</label>
      <label class="bey-chk"><input type="checkbox" id="mc-st-qahraman"> Qahraman (400 AZN)</label>
      <label class="bey-chk"><input type="checkbox" id="mc-st-elil"> Əlil (200 AZN)</label>
      <label class="bey-chk"><input type="checkbox" id="mc-st-kocgun"> Məcburi köçkün (100 AZN)</label>
      <label class="bey-chk"><input type="checkbox" id="mc-st-himaye"> Himayəçi (50 AZN)</label>
    </div>
    <div class="mc-add-actions">
      <button id="mc-save-btn" class="mc-btn mc-btn-add">✓ Əlavə et</button>
      <button id="mc-cancel-btn" class="mc-btn" style="background:var(--glass)">İptal</button>
    </div>
  </div>

  <!-- Cədvəl -->
  <div class="mc-table-wrap" id="mc-table-wrap">
    <div class="mc-empty" id="mc-empty" style="display:none">
      Hələ işçi əlavə edilməyib — yuxarıdakı düyməni vurun.
    </div>
    <table class="mc-table" id="mc-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Ad Soyad / Vəzifə</th>
          <th>Brüt</th>
          <th>GV</th>
          <th>DSMF (işçi)</th>
          <th>İşsizlik</th>
          <th>İTS</th>
          <th>Cəmi tutulma</th>
          <th>Net maaş</th>
          <th>ISG DSMF</th>
          <th>Ümumi xərc</th>
          <th></th>
        </tr>
      </thead>
      <tbody id="mc-tbody"></tbody>
      <tfoot id="mc-tfoot"></tfoot>
    </table>
  </div>

  <!-- Xülasə -->
  <div class="mc-summary" id="mc-summary"></div>
</div>`;
  }

  function bindEvents(container) {
    container.querySelector('#mc-sirket').addEventListener('input', e => { sirketAd = e.target.value; });
    container.querySelector('#mc-ay').addEventListener('change', e => { ay = +e.target.value; renderTable(container); });
    container.querySelector('#mc-il').addEventListener('change', e => { il = +e.target.value; renderTable(container); });

    container.querySelector('#mc-add-btn').addEventListener('click', () => {
      container.querySelector('#mc-add-form').style.display = 'block';
      container.querySelector('#mc-add-btn').style.display = 'none';
      container.querySelector('#mc-new-ad').focus();
    });
    container.querySelector('#mc-cancel-btn').addEventListener('click', () => {
      container.querySelector('#mc-add-form').style.display = 'none';
      container.querySelector('#mc-add-btn').style.display = '';
    });
    container.querySelector('#mc-save-btn').addEventListener('click', () => saveIsci(container));
    container.querySelector('#mc-dl-btn').addEventListener('click', e => downloadExcel(e.currentTarget));
    container.querySelector('#mc-dsmf-btn').addEventListener('click', e => downloadDsmf(e.currentTarget));
  }

  function saveIsci(container) {
    const ad      = container.querySelector('#mc-new-ad').value.trim();
    const soyad   = container.querySelector('#mc-new-soyad').value.trim();
    const vezife  = container.querySelector('#mc-new-vezife').value.trim();
    const brut    = +container.querySelector('#mc-new-brut').value || 0;
    const rejim   = container.querySelector('#mc-new-rejim').value;
    const esasIs  = container.querySelector('#mc-new-esasis').value === '1';

    if (!ad || !soyad) { alert('Ad və soyad daxil edin.'); return; }
    if (!brut)         { alert('Brüt maaş daxil edin.'); return; }

    const statuslar = {
      sehid:    container.querySelector('#mc-st-sehid').checked,
      qahraman: container.querySelector('#mc-st-qahraman').checked,
      elil:     container.querySelector('#mc-st-elil').checked,
      kocgun:   container.querySelector('#mc-st-kocgun').checked,
      himaye:   container.querySelector('#mc-st-himaye').checked,
    };

    isciler.push({
      id: Date.now(),
      ad, soyad, vezife, brut,
      rejim, esasIs, qeyriRez: false,
      statuslar,
    });

    container.querySelector('#mc-add-form').style.display = 'none';
    container.querySelector('#mc-add-btn').style.display  = '';

    // Formu sıfırla
    ['mc-new-ad','mc-new-soyad','mc-new-vezife','mc-new-brut'].forEach(id => {
      container.querySelector('#'+id).value = '';
    });
    ['mc-st-sehid','mc-st-qahraman','mc-st-elil','mc-st-kocgun','mc-st-himaye'].forEach(id => {
      container.querySelector('#'+id).checked = false;
    });

    renderTable(container);
  }

  function renderTable(container) {
    const tbody   = container.querySelector('#mc-tbody');
    const tfoot   = container.querySelector('#mc-tfoot');
    const summary = container.querySelector('#mc-summary');
    const empty   = container.querySelector('#mc-empty');

    if (!isciler.length) {
      tbody.innerHTML = '';
      tfoot.innerHTML = '';
      summary.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';

    const calcs  = isciler.map(i => ({ isci: i, r: VC.calcMaas(i) }));
    const totals = calcs.reduce((acc, { r }) => ({
      brut:       (acc.brut       || 0) + r.brut,
      gv:         (acc.gv         || 0) + r.gv,
      dsmf:       (acc.dsmf       || 0) + r.dsmf,
      issizlik:   (acc.issizlik   || 0) + r.issizlik,
      its:        (acc.its        || 0) + r.its,
      cumle:      (acc.cumle      || 0) + r.cumle,
      net:        (acc.net        || 0) + r.net,
      isgDsmf:    (acc.isgDsmf    || 0) + r.isgDsmf,
      isgIssizlik:(acc.isgIssizlik|| 0) + r.isgIssizlik,
      isgIts:     (acc.isgIts     || 0) + r.isgIts,
      isgCumle:   (acc.isgCumle   || 0) + r.isgCumle,
      totalXerc:  (acc.totalXerc  || 0) + r.totalXerc,
    }), {});

    tbody.innerHTML = calcs.map(({ isci, r }, idx) => `
      <tr data-id="${isci.id}">
        <td class="mc-num">${idx + 1}</td>
        <td>
          <div class="mc-name">${isci.ad} ${isci.soyad}</div>
          <div class="mc-role">${isci.vezife || '—'} · Rejim ${isci.rejim}</div>
        </td>
        <td class="mc-val">${f(r.brut)}</td>
        <td class="mc-val red">${f(r.gv)}</td>
        <td class="mc-val red">${f(r.dsmf)}</td>
        <td class="mc-val red">${f(r.issizlik)}</td>
        <td class="mc-val red">${f(r.its)}</td>
        <td class="mc-val red bold">${f(r.cumle)}</td>
        <td class="mc-val green bold">${f(r.net)}</td>
        <td class="mc-val orange">${f(r.isgDsmf)}</td>
        <td class="mc-val bold">${f(r.totalXerc)}</td>
        <td><button class="mc-del" data-id="${isci.id}" title="Sil">✕</button></td>
      </tr>`).join('');

    tfoot.innerHTML = `
      <tr class="mc-total-row">
        <td colspan="2">CƏMİ (${isciler.length} işçi)</td>
        <td class="mc-val">${f(totals.brut)}</td>
        <td class="mc-val red">${f(totals.gv)}</td>
        <td class="mc-val red">${f(totals.dsmf)}</td>
        <td class="mc-val red">${f(totals.issizlik)}</td>
        <td class="mc-val red">${f(totals.its)}</td>
        <td class="mc-val red bold">${f(totals.cumle)}</td>
        <td class="mc-val green bold">${f(totals.net)}</td>
        <td class="mc-val orange">${f(totals.isgDsmf)}</td>
        <td class="mc-val bold">${f(totals.totalXerc)}</td>
        <td></td>
      </tr>`;

    summary.innerHTML = buildSummary(totals);

    // Sil düymələri
    tbody.querySelectorAll('.mc-del').forEach(btn => {
      btn.addEventListener('click', () => {
        isciler = isciler.filter(i => i.id !== +btn.dataset.id);
        renderTable(container);
      });
    });
  }

  function buildSummary(t) {
    const ayAd = AYLAR[ay - 1];
    return `
<div class="mc-sum-cards">
  <div class="mc-sum-card">
    <div class="mc-sum-label">Ümumi Brüt Maaş Fondu</div>
    <div class="mc-sum-val">${f(t.brut)}</div>
  </div>
  <div class="mc-sum-card green">
    <div class="mc-sum-label">Cəmi Net (işçilərin əlinə)</div>
    <div class="mc-sum-val">${f(t.net)}</div>
  </div>
  <div class="mc-sum-card red">
    <div class="mc-sum-label">İşçilərdən tutulma (GV+DSMF+İT+İTS)</div>
    <div class="mc-sum-val">${f(t.cumle)}</div>
  </div>
  <div class="mc-sum-card orange">
    <div class="mc-sum-label">İşəgötürən yükü (DSMF+İT+İTS)</div>
    <div class="mc-sum-val">${f(t.isgCumle)}</div>
  </div>
  <div class="mc-sum-card purple">
    <div class="mc-sum-label">Şirkətin ümumi işçi xərci</div>
    <div class="mc-sum-val">${f(t.totalXerc)}</div>
  </div>
  <div class="mc-sum-card">
    <div class="mc-sum-label">Büdcəyə köçürüləcək (${ayAd} ${il})</div>
    <div class="mc-sum-val">${f(t.gv + t.dsmf + t.issizlik + t.its + t.isgDsmf + t.isgIssizlik + t.isgIts)}</div>
    <div class="mc-sum-sub">GV + DSMF (hər iki tərəf) + İşsizlik + İTS</div>
  </div>
</div>`;
  }

  function f(n) {
    return (+(n || 0)).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
  }

  async function downloadExcel(btn) {
    if (!isciler.length) { alert('İşçi əlavə edin.'); return; }
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;
    try {
      const calcs = isciler.map(i => ({ isci: i, r: VC.calcMaas(i) }));
      const res = await fetch('/api/maas-cedvel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sirketAd, ay, il, isciler: calcs }),
      });
      if (!res.ok) throw new Error('Server xətası');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `MaasCedvel_${il}_${AYLAR[ay-1]}.xlsx`;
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

  async function downloadDsmf(btn) {
    if (!isciler.length) { alert('İşçi əlavə edin.'); return; }
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;
    try {
      const calcs = isciler.map(i => ({ isci: i, r: VC.calcMaas(i) }));
      const res = await fetch('/api/dsmf-hesabat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sirketAd, ay, il, isciler: calcs }),
      });
      if (!res.ok) throw new Error('Server xətası');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = `DSMF_3A_${il}_${AYLAR[ay-1]}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      btn.textContent = '✅ Yükləndi!';
      setTimeout(() => { btn.textContent = '📋 DSMF Hesabatı'; btn.disabled = false; }, 2500);
    } catch (e) {
      alert('Xəta: ' + e.message);
      btn.textContent = '📋 DSMF Hesabatı';
      btn.disabled = false;
    }
  }

  return { mount };
})();
