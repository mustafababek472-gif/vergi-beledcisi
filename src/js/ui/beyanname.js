'use strict';

const Beyanname = (() => {

  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];

  const VERGI_ORGANLARI = [
    'Bakı şəhəri — Binəqədi','Bakı şəhəri — Nəsimi','Bakı şəhəri — Nərimanov',
    'Bakı şəhəri — Nizami','Bakı şəhəri — Sabunçu','Bakı şəhəri — Suraxanı',
    'Bakı şəhəri — Xətai','Bakı şəhəri — Xəzər','Bakı şəhəri — Yasamal',
    'Gəncə şəhəri','Sumqayıt şəhəri','Mingəçevir şəhəri',
    'Abşeron rayon','Ağcabədi rayon','Ağdam rayon','Digər rayon/şəhər'
  ];

  let state = {};

  function reset() {
    state = {
      step: 1,
      il: new Date().getFullYear() - 1,
      ad: '', soyad: '', ataAdi: '', fin: '', voen: '', vergiOrgani: '',
      rejim: 'A', esasIs: true, qeyriRez: false,
      statuslar: { sehid: false, qahraman: false, elil: false, kocgun: false, himaye: false },
      gelirler: { muzdu: false, icare: false, dividend: false, xidmet: false },
      muzdu: { aylar: Array(12).fill('') },
      icare: { meblug: '', ay: 12, mulkNov: 'yasayis', icereciNov: 'fiziki' },
      dividend: { meblug: '' },
      xidmet: { meblug: '' },
    };
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  function render(container) {
    container.innerHTML = `
      <div class="bey-wizard">
        ${renderProgress()}
        <div class="bey-body" id="bey-body">
          ${renderStep()}
        </div>
        <div class="bey-nav">
          ${state.step > 1
            ? `<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>`
            : '<span></span>'}
          ${state.step < 4
            ? `<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>`
            : `<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>`}
        </div>
      </div>`;

    bindNav(container);
  }

  function renderProgress() {
    const steps = ['Şəxsi məlumat', 'Gəlir növü', 'Gəlir dəyərləri', 'Yekun'];
    return `<div class="bey-progress">
      ${steps.map((s, i) => `
        <div class="bey-step ${i + 1 === state.step ? 'active' : ''} ${i + 1 < state.step ? 'done' : ''}">
          <div class="bey-step-dot">${i + 1 < state.step ? '✓' : i + 1}</div>
          <div class="bey-step-lbl">${s}</div>
        </div>`).join('<div class="bey-step-line"></div>')}
    </div>`;
  }

  function renderStep() {
    if (state.step === 1) return step1();
    if (state.step === 2) return step2();
    if (state.step === 3) return step3();
    if (state.step === 4) return step4();
    return '';
  }

  // ── Step 1: Şəxsi məlumat ──────────────────────────────────────────────────
  function step1() {
    const orgOptions = VERGI_ORGANLARI.map(o =>
      `<option value="${o}" ${state.vergiOrgani === o ? 'selected' : ''}>${o}</option>`).join('');

    return `
      <h3 class="bey-title">Şəxsi məlumatlar</h3>
      <p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır, serverə göndərilmir.</p>

      <div class="bey-grid2">
        <div class="bey-field">
          <label>Ad</label>
          <input id="b-ad" class="bey-input" value="${state.ad}" placeholder="Əli">
        </div>
        <div class="bey-field">
          <label>Soyad</label>
          <input id="b-soyad" class="bey-input" value="${state.soyad}" placeholder="Məmmədov">
        </div>
        <div class="bey-field">
          <label>Ata adı</label>
          <input id="b-ata" class="bey-input" value="${state.ataAdi}" placeholder="Rəşid">
        </div>
        <div class="bey-field">
          <label>FIN (şəxsiyyət vəsiqəsi)</label>
          <input id="b-fin" class="bey-input" value="${state.fin}" placeholder="1234567" maxlength="7">
        </div>
        <div class="bey-field">
          <label>VÖEN <span class="bey-opt">(varsa)</span></label>
          <input id="b-voen" class="bey-input" value="${state.voen}" placeholder="1234567890">
        </div>
        <div class="bey-field">
          <label>Hesabat ili</label>
          <select id="b-il" class="bey-input">
            ${[new Date().getFullYear()-1, new Date().getFullYear()-2].map(y =>
              `<option value="${y}" ${state.il == y ? 'selected' : ''}>${y}</option>`
            ).join('')}
          </select>
        </div>
      </div>

      <div class="bey-field" style="margin-top:12px">
        <label>Vergi orqanı</label>
        <select id="b-organ" class="bey-input">${orgOptions}</select>
      </div>

      <div class="bey-grid2" style="margin-top:16px">
        <div class="bey-field">
          <label>Vergi rejimi</label>
          <div class="bey-radio-row">
            <label class="bey-radio ${state.rejim === 'A' ? 'sel' : ''}">
              <input type="radio" name="b-rejim" value="A" ${state.rejim === 'A' ? 'checked' : ''}>
              Rejim A — Özəl sektor
            </label>
            <label class="bey-radio ${state.rejim === 'B' ? 'sel' : ''}">
              <input type="radio" name="b-rejim" value="B" ${state.rejim === 'B' ? 'checked' : ''}>
              Rejim B — Dövlət/Neft-qaz
            </label>
          </div>
        </div>
        <div class="bey-field">
          <label>Statuslar</label>
          <div class="bey-checks">
            ${chk('b-esasis', 'Əsas iş yeri', state.esasIs)}
            ${chk('b-qeyrirez', 'Qeyri-rezidentəm', state.qeyriRez)}
            ${chk('b-sehid', 'Şəhid ailəsi', state.statuslar.sehid)}
            ${chk('b-qahraman', 'Milli Qəhrəman / Müharibə əlili', state.statuslar.qahraman)}
            ${chk('b-elil', 'I/II qrup əlil', state.statuslar.elil)}
            ${chk('b-kocgun', 'Məcburi köçkün / 20 Yanvar', state.statuslar.kocgun)}
            ${chk('b-himaye', '3+ nəfər himayəsindədir', state.himaye)}
          </div>
        </div>
      </div>`;
  }

  function chk(id, label, checked) {
    return `<label class="bey-chk">
      <input type="checkbox" id="${id}" ${checked ? 'checked' : ''}> ${label}
    </label>`;
  }

  // ── Step 2: Gəlir növü ────────────────────────────────────────────────────
  function step2() {
    return `
      <h3 class="bey-title">Hansı gəlir növləriniz var?</h3>
      <p class="bey-sub">Birdən çox seçə bilərsiniz.</p>
      <div class="bey-gelir-cards">
        ${gelirCard('muzdu',    '💼', 'Muzdlu iş', 'Maaş, əmək haqqı')}
        ${gelirCard('icare',    '🏠', 'İcarə gəliri', 'Mülk icarəsindən gəlir')}
        ${gelirCard('dividend', '📈', 'Dividend', 'Şirkət payından gəlir')}
        ${gelirCard('xidmet',   '📝', 'Xidmət haqqı', 'Müqavilə əsasında iş')}
      </div>`;
  }

  function gelirCard(key, emoji, title, sub) {
    const sel = state.gelirler[key];
    return `
      <div class="bey-gelir-card ${sel ? 'sel' : ''}" data-gelir="${key}">
        <span class="bey-card-emoji">${emoji}</span>
        <div class="bey-card-title">${title}</div>
        <div class="bey-card-sub">${sub}</div>
        <div class="bey-card-check">${sel ? '✓' : '+'}</div>
      </div>`;
  }

  // ── Step 3: Gəlir dəyərləri ───────────────────────────────────────────────
  function step3() {
    let html = `<h3 class="bey-title">Gəlir məlumatlarını daxil edin</h3>`;

    if (state.gelirler.muzdu) {
      html += `
        <div class="bey-section">
          <div class="bey-section-title">💼 Muzdlu iş — aylıq brüt maaş (AZN)</div>
          <p class="bey-sub">İşləmədiyiniz ayı boş saxlayın.</p>
          <div class="bey-ay-grid">
            ${AYLAR.map((ay, i) => `
              <div class="bey-ay-cell">
                <label>${ay}</label>
                <input type="number" id="b-ay-${i}" class="bey-input bey-ay-inp"
                  value="${state.muzdu.aylar[i]}" min="0" placeholder="0">
              </div>`).join('')}
          </div>
        </div>`;
    }

    if (state.gelirler.icare) {
      html += `
        <div class="bey-section">
          <div class="bey-section-title">🏠 İcarə gəliri</div>
          <div class="bey-grid2">
            <div class="bey-field">
              <label>Aylıq icarə məbləği (AZN)</label>
              <input type="number" id="b-ic-meblug" class="bey-input" value="${state.icare.meblug}" min="0" placeholder="1000">
            </div>
            <div class="bey-field">
              <label>Neçə ay icarəyə verilib</label>
              <input type="number" id="b-ic-ay" class="bey-input" value="${state.icare.ay}" min="1" max="12" placeholder="12">
            </div>
            <div class="bey-field">
              <label>Mülk növü</label>
              <select id="b-ic-mulk" class="bey-input">
                <option value="yasayis" ${state.icare.mulkNov === 'yasayis' ? 'selected' : ''}>Yaşayış</option>
                <option value="qeyri" ${state.icare.mulkNov === 'qeyri' ? 'selected' : ''}>Qeyri-yaşayış</option>
              </select>
            </div>
            <div class="bey-field">
              <label>İcarəçi növü</label>
              <select id="b-ic-icareci" class="bey-input">
                <option value="fiziki" ${state.icare.icereciNov === 'fiziki' ? 'selected' : ''}>Fiziki şəxs (10%)</option>
                <option value="huquqi" ${state.icare.icereciNov === 'huquqi' ? 'selected' : ''}>Hüquqi şəxs (14%, mənbədə tutulur)</option>
              </select>
            </div>
          </div>
        </div>`;
    }

    if (state.gelirler.dividend) {
      html += `
        <div class="bey-section">
          <div class="bey-section-title">📈 Dividend gəliri</div>
          <div class="bey-field" style="max-width:260px">
            <label>İllik dividend məbləği (AZN)</label>
            <input type="number" id="b-div-meblug" class="bey-input" value="${state.dividend.meblug}" min="0" placeholder="5000">
          </div>
          <p class="bey-sub">Vergi (10%) mənbədə — şirkət tərəfindən tutulur.</p>
        </div>`;
    }

    if (state.gelirler.xidmet) {
      html += `
        <div class="bey-section">
          <div class="bey-section-title">📝 Xidmət haqqı (müqavilə əsasında)</div>
          <div class="bey-field" style="max-width:260px">
            <label>İllik xidmət haqqı (AZN)</label>
            <input type="number" id="b-xid-meblug" class="bey-input" value="${state.xidmet.meblug}" min="0" placeholder="10000">
          </div>
        </div>`;
    }

    if (!Object.values(state.gelirler).some(Boolean)) {
      html += `<div class="bey-warn">⚠️ Heç bir gəlir növü seçilməyib. Geri qayıdıb seçin.</div>`;
    }

    return html;
  }

  // ── Step 4: Yekun ─────────────────────────────────────────────────────────
  function step4() {
    const calc = doCalc();
    const fmt = n => (+n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';

    return `
      <h3 class="bey-title">Bəyannamə yekunu</h3>
      <p class="bey-sub">${state.il}-ci il · ${state.ad} ${state.soyad}</p>

      <div class="bey-summary">
        <div class="bey-sum-section">
          <div class="bey-sum-label">I. GƏLİRLƏR</div>
          ${calc.muzduIllik > 0 ? sumRow('Muzdlu iş (brüt)', fmt(calc.muzduIllik)) : ''}
          ${calc.icareIllik > 0 ? sumRow('İcarə gəliri', fmt(calc.icareIllik)) : ''}
          ${calc.dividendIllik > 0 ? sumRow('Dividend', fmt(calc.dividendIllik)) : ''}
          ${calc.xidmetIllik > 0 ? sumRow('Xidmət haqqı', fmt(calc.xidmetIllik)) : ''}
          ${sumRowBold('CƏMİ GƏLİR', fmt(calc.cemiGelir))}
        </div>

        <div class="bey-sum-section">
          <div class="bey-sum-label">II. GÜZƏŞTLƏR</div>
          ${calc.standartGuzest > 0 ? sumRow('Standart güzəşt', fmt(calc.standartGuzest)) : ''}
          ${calc.statusGuzest > 0 ? sumRow('Status güzəşti', fmt(calc.statusGuzest)) : ''}
          ${calc.himayeGuzest > 0 ? sumRow('Himayə güzəşti', fmt(calc.himayeGuzest)) : ''}
          ${sumRowBold('CƏMİ GÜZƏŞT', fmt(calc.cemiGuzest))}
        </div>

        <div class="bey-sum-section">
          <div class="bey-sum-label">III. VERGİ</div>
          ${sumRow('Vergi bazası', fmt(calc.vergiBazasi))}
          ${sumRow('Hesablanmış vergi', fmt(calc.cemiHesab))}
          ${sumRow('Mənbədə tutulan', fmt(calc.cemiMenbede))}
        </div>

        <div class="bey-sum-result ${calc.ferq > 0 ? 'borc' : calc.ferq < 0 ? 'geri' : ''}">
          ${calc.ferq > 0
            ? `<div class="bey-result-icon">⚠️</div>
               <div class="bey-result-text">Əlavə ödənilməli</div>
               <div class="bey-result-amt">${fmt(calc.ferq)}</div>`
            : calc.ferq < 0
            ? `<div class="bey-result-icon">✅</div>
               <div class="bey-result-text">Artıq ödənilmiş (geri qaytarma)</div>
               <div class="bey-result-amt">${fmt(-calc.ferq)}</div>`
            : `<div class="bey-result-icon">✅</div>
               <div class="bey-result-text">Əlavə ödəmə tələb olunmur</div>
               <div class="bey-result-amt">0,00 ₼</div>`}
        </div>
      </div>

      <div class="bey-info">
        <strong>📋 Növbəti addım:</strong> Excel-i yükləyin → DVX elektron kabinetinə (e-taxes.gov.az) daxil olun → bəyannaməni rəsmi olaraq təqdim edin.
        <br><strong>📅 Son tarix:</strong> ${state.il + 1}-ci il 31 mart
      </div>`;
  }

  function sumRow(label, val) {
    return `<div class="bey-sum-row"><span>${label}</span><span>${val}</span></div>`;
  }
  function sumRowBold(label, val) {
    return `<div class="bey-sum-row bold"><span>${label}</span><span>${val}</span></div>`;
  }

  // ── Hesablama ──────────────────────────────────────────────────────────────
  function doCalc() {
    const muzduAylar = state.muzdu.aylar.map(v => +v || 0);
    const muzduIllik = muzduAylar.reduce((s, v) => s + v, 0);
    const icareIllik = (+state.icare.meblug || 0) * (+state.icare.ay || 0);
    const dividendIllik = +state.dividend.meblug || 0;
    const xidmetIllik = +state.xidmet.meblug || 0;
    const cemiGelir = muzduIllik + icareIllik + dividendIllik + xidmetIllik;

    const { sehid, qahraman, elil, kocgun, himaye } = state.statuslar;
    const stMax = state.qeyriRez ? 0 : Math.max(
      sehid ? 800 : 0, qahraman ? 400 : 0, elil ? 200 : 0, kocgun ? 100 : 0
    );
    const muzduAySayi = muzduAylar.filter(b => b > 0).length;
    const standartAylar = state.esasIs && !state.qeyriRez
      ? muzduAylar.filter(b => b > 0 && b <= 2500).length : 0;
    const standartGuzest = standartAylar * 200;
    const statusGuzest = stMax * muzduAySayi;
    const himayeGuzest = (!state.qeyriRez && himaye) ? 50 * muzduAySayi : 0;
    const cemiGuzest = standartGuzest + statusGuzest + himayeGuzest;
    const vergiBazasi = Math.max(0, cemiGelir - cemiGuzest);

    // GV muzdu üçün (aylıq hesab, sonra cəm)
    let hesabGV = 0;
    muzduAylar.forEach(brut => {
      if (!brut) return;
      const g = (brut <= 2500 && state.esasIs && !state.qeyriRez) ? 200 : 0;
      const st = state.qeyriRez ? 0 : stMax + (himaye ? 50 : 0);
      const baza = Math.max(0, brut - g - st);
      if (state.rejim === 'A') {
        if (baza <= 2500) hesabGV += baza * 0.03;
        else if (baza <= 8000) hesabGV += 75 + (baza - 2500) * 0.10;
        else hesabGV += 625 + (baza - 8000) * 0.14;
      } else {
        if (baza <= 2500) hesabGV += baza * 0.14;
        else hesabGV += 350 + (baza - 2500) * 0.25;
      }
    });

    const icareVergi = icareIllik * (
      (state.icare.mulkNov === 'yasayis' && state.icare.icereciNov === 'fiziki') ? 0.10 : 0.14
    );
    const dividendVergi = dividendIllik * 0.10;
    const xidmetVergi = xidmetIllik * (state.qeyriRez ? 0.25 : 0.10);
    const cemiHesab = hesabGV + icareVergi + dividendVergi + xidmetVergi;

    const icareMenbede = state.icare.icereciNov === 'huquqi' ? icareVergi : 0;
    const cemiMenbede = hesabGV + icareMenbede + dividendVergi;
    const ferq = cemiHesab - cemiMenbede;

    return {
      muzduIllik, icareIllik, dividendIllik, xidmetIllik, cemiGelir,
      standartGuzest, statusGuzest, himayeGuzest, cemiGuzest,
      vergiBazasi, cemiHesab, cemiMenbede, ferq
    };
  }

  // ── Nav ────────────────────────────────────────────────────────────────────
  function bindNav(container) {
    container.querySelector('#bey-next')?.addEventListener('click', () => {
      if (!saveStep()) return;
      state.step++;
      render(container);
    });

    container.querySelector('#bey-back')?.addEventListener('click', () => {
      state.step--;
      render(container);
    });

    container.querySelector('#bey-dl')?.addEventListener('click', () => download(container));

    // Step 2 — kart seçimi
    container.querySelectorAll('.bey-gelir-card').forEach(card => {
      card.addEventListener('click', () => {
        const key = card.dataset.gelir;
        state.gelirler[key] = !state.gelirler[key];
        card.classList.toggle('sel', state.gelirler[key]);
        card.querySelector('.bey-card-check').textContent = state.gelirler[key] ? '✓' : '+';
      });
    });

    // Step 1 — rejim radio
    container.querySelectorAll('input[name="b-rejim"]').forEach(r => {
      r.addEventListener('change', () => {
        state.rejim = r.value;
        container.querySelectorAll('.bey-radio').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked));
      });
    });
  }

  function saveStep() {
    if (state.step === 1) {
      state.ad = val('b-ad');
      state.soyad = val('b-soyad');
      state.ataAdi = val('b-ata');
      state.fin = val('b-fin');
      state.voen = val('b-voen');
      state.il = +val('b-il') || new Date().getFullYear() - 1;
      state.vergiOrgani = val('b-organ');
      state.esasIs = chkVal('b-esasis');
      state.qeyriRez = chkVal('b-qeyrirez');
      state.statuslar.sehid = chkVal('b-sehid');
      state.statuslar.qahraman = chkVal('b-qahraman');
      state.statuslar.elil = chkVal('b-elil');
      state.statuslar.kocgun = chkVal('b-kocgun');
      state.statuslar.himaye = chkVal('b-himaye');
    }

    if (state.step === 2) {
      if (!Object.values(state.gelirler).some(Boolean)) {
        alert('Ən azı bir gəlir növü seçin.');
        return false;
      }
    }

    if (state.step === 3) {
      if (state.gelirler.muzdu) {
        state.muzdu.aylar = AYLAR.map((_, i) => val(`b-ay-${i}`));
      }
      if (state.gelirler.icare) {
        state.icare.meblug = val('b-ic-meblug');
        state.icare.ay = +val('b-ic-ay') || 12;
        state.icare.mulkNov = val('b-ic-mulk');
        state.icare.icereciNov = val('b-ic-icareci');
      }
      if (state.gelirler.dividend) state.dividend.meblug = val('b-div-meblug');
      if (state.gelirler.xidmet) state.xidmet.meblug = val('b-xid-meblug');
    }

    return true;
  }

  function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
  function chkVal(id) { const el = document.getElementById(id); return el ? el.checked : false; }

  // ── Download ───────────────────────────────────────────────────────────────
  async function download(container) {
    const btn = container.querySelector('#bey-dl');
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;

    try {
      const payload = {
        il: state.il, ad: state.ad, soyad: state.soyad, ataAdi: state.ataAdi,
        fin: state.fin, voen: state.voen, vergiOrgani: state.vergiOrgani,
        rejim: state.rejim, esasIs: state.esasIs, qeyriRez: state.qeyriRez,
        statuslar: state.statuslar,
        muzdu: state.gelirler.muzdu ? state.muzdu : { aylar: Array(12).fill(0) },
        icare: state.gelirler.icare ? state.icare : { meblug: 0, ay: 0, mulkNov: 'yasayis', icereciNov: 'fiziki' },
        dividend: state.gelirler.dividend ? state.dividend : { meblug: 0 },
        xidmet: state.gelirler.xidmet ? state.xidmet : { meblug: 0 },
      };

      const res = await fetch('/api/beyanname', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Server xətası');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GV_Beyanname_${state.il}_${state.soyad || 'noname'}.xlsx`;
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

  // ── Public ─────────────────────────────────────────────────────────────────
  function init(container) {
    reset();
    render(container);
  }

  return { init };
})();

// ══════════════════════════════════════════════════════════════════════════════
// BeyannameSV — Sadələşdirilmiş Vergi Bəyannaməsi Wizard (VM 218-220)
// ══════════════════════════════════════════════════════════════════════════════
'use strict';

const BeyannameSV = (() => {

  const VERGI_ORGANLARI = [
    'Bakı şəhəri — Binəqədi','Bakı şəhəri — Nəsimi','Bakı şəhəri — Nərimanov',
    'Bakı şəhəri — Nizami','Bakı şəhəri — Sabunçu','Bakı şəhəri — Suraxanı',
    'Bakı şəhəri — Xətai','Bakı şəhəri — Xəzər','Bakı şəhəri — Yasamal',
    'Gəncə şəhəri','Sumqayıt şəhəri','Mingəçevir şəhəri',
    'Abşeron rayon','Ağcabədi rayon','Ağdam rayon','Digər rayon/şəhər'
  ];

  let state = {};

  function reset() {
    state = {
      step: 1,
      // Bölmə 1
      voen: '', ad: '', soyad: '', ataAdi: '', tel: '',
      beyNov: 'cari', rub: 1, il: new Date().getFullYear(), vergiOrgani: '',
      // Bölmə 2
      fealiyyetNov: 'adi',
      ay1: '', ay2: '', ay3: '',
      satishKanar: '',
      // Bölmə 3 — güzəştlər
      mikroSahibkar: false, dsmfOdenilmis: '',
      naxcivanAzad: false,
    };
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  function render(container) {
    container.innerHTML = `
      <div class="bey-wizard">
        ${renderProgress()}
        <div class="bey-body" id="bey-body">
          ${renderStep()}
        </div>
        <div class="bey-nav">
          ${state.step > 1
            ? `<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>`
            : '<span></span>'}
          ${state.step < 4
            ? `<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>`
            : `<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>`}
        </div>
      </div>`;

    bindNav(container);
  }

  function renderProgress() {
    const steps = ['Şəxsi məlumat', 'Dövriyyə', 'Güzəştlər', 'Yekun'];
    return `<div class="bey-progress">
      ${steps.map((s, i) => `
        <div class="bey-step ${i + 1 === state.step ? 'active' : ''} ${i + 1 < state.step ? 'done' : ''}">
          <div class="bey-step-dot">${i + 1 < state.step ? '✓' : i + 1}</div>
          <div class="bey-step-lbl">${s}</div>
        </div>`).join('<div class="bey-step-line"></div>')}
    </div>`;
  }

  function renderStep() {
    if (state.step === 1) return step1();
    if (state.step === 2) return step2();
    if (state.step === 3) return step3();
    if (state.step === 4) return step4();
    return '';
  }

  // ── Step 1: Şəxsi məlumat ──────────────────────────────────────────────────
  function step1() {
    const orgOpts = VERGI_ORGANLARI.map(o =>
      `<option value="${o}" ${state.vergiOrgani === o ? 'selected' : ''}>${o}</option>`).join('');
    const rubOpts = [1,2,3,4].map(r =>
      `<option value="${r}" ${state.rub == r ? 'selected' : ''}>${r}-ci rüb</option>`).join('');
    return `
      <h3 class="bey-title">Şəxsi məlumatlar</h3>
      <p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır, serverə göndərilmir.</p>

      <div class="bey-grid2">
        <div class="bey-field">
          <label>VÖEN</label>
          <input id="sv-voen" class="bey-input" value="${state.voen}" placeholder="1234567890" maxlength="10">
        </div>
        <div class="bey-field">
          <label>Telefon</label>
          <input id="sv-tel" class="bey-input" value="${state.tel}" placeholder="+994 50 000 00 00">
        </div>
        <div class="bey-field">
          <label>Ad</label>
          <input id="sv-ad" class="bey-input" value="${state.ad}" placeholder="Əli">
        </div>
        <div class="bey-field">
          <label>Soyad</label>
          <input id="sv-soyad" class="bey-input" value="${state.soyad}" placeholder="Məmmədov">
        </div>
        <div class="bey-field">
          <label>Ata adı</label>
          <input id="sv-ata" class="bey-input" value="${state.ataAdi}" placeholder="Rəşid">
        </div>
        <div class="bey-field">
          <label>Bəyannamə növü</label>
          <select id="sv-bey-nov" class="bey-input">
            <option value="cari" ${state.beyNov === 'cari' ? 'selected' : ''}>Cari (ilk dəfə)</option>
            <option value="deqiqlesdirmis" ${state.beyNov === 'deqiqlesdirmis' ? 'selected' : ''}>Dəqiqləşdirilmiş</option>
          </select>
        </div>
        <div class="bey-field">
          <label>Hesabat rübü</label>
          <select id="sv-rub" class="bey-input">${rubOpts}</select>
        </div>
        <div class="bey-field">
          <label>Hesabat ili</label>
          <select id="sv-il" class="bey-input">
            <option value="2026" ${state.il == 2026 ? 'selected' : ''}>2026</option>
            <option value="2025" ${state.il == 2025 ? 'selected' : ''}>2025</option>
          </select>
        </div>
      </div>
      <div class="bey-field" style="margin-top:12px">
        <label>Vergi orqanı</label>
        <select id="sv-organ" class="bey-input">${orgOpts}</select>
      </div>`;
  }

  // ── Step 2: Dövriyyə ───────────────────────────────────────────────────────
  function step2() {
    const rubAylar = getRubAylar();
    return `
      <h3 class="bey-title">Dövriyyə məlumatları</h3>
      <p class="bey-sub">${state.il}-ci il, ${state.rub}-ci rüb — ${rubAylar.join(' / ')}</p>

      <div class="bey-field" style="margin-bottom:16px">
        <label>Fəaliyyət növü</label>
        <select id="sv-feal" class="bey-input">
          <option value="adi"   ${state.fealiyyetNov === 'adi'   ? 'selected' : ''}>Adi (VM 220.1) — 2%</option>
          <option value="iase"  ${state.fealiyyetNov === 'iase'  ? 'selected' : ''}>İctimai iaşə (VM 220.1-1)</option>
          <option value="merc"  ${state.fealiyyetNov === 'merc'  ? 'selected' : ''}>Mərc oyunları operator — 6%</option>
          <option value="merc-satici" ${state.fealiyyetNov === 'merc-satici' ? 'selected' : ''}>Mərc oyunları satıcısı — 4%</option>
        </select>
      </div>

      <div class="bey-section">
        <div class="bey-section-title">📦 Aylıq dövriyyə (AZN) — 801–803</div>
        <p class="bey-sub">Hər ay üçün mal/iş/xidmət dövriyyəsi.</p>
        <div class="bey-grid2">
          <div class="bey-field">
            <label>${rubAylar[0]} (sətir 801)</label>
            <input type="number" id="sv-ay1" class="bey-input" value="${state.ay1}" min="0" placeholder="0">
          </div>
          <div class="bey-field">
            <label>${rubAylar[1]} (sətir 802)</label>
            <input type="number" id="sv-ay2" class="bey-input" value="${state.ay2}" min="0" placeholder="0">
          </div>
          <div class="bey-field">
            <label>${rubAylar[2]} (sətir 803)</label>
            <input type="number" id="sv-ay3" class="bey-input" value="${state.ay3}" min="0" placeholder="0">
          </div>
          <div class="bey-field">
            <label>Satışdankənar gəlirlər (sətir 804.1)</label>
            <input type="number" id="sv-kanar" class="bey-input" value="${state.satishKanar}" min="0" placeholder="0">
            <span class="bey-sub">Mənbədə tutulmuş gəlirlər istisnadır.</span>
          </div>
        </div>
      </div>`;
  }

  // ── Step 3: Güzəştlər ─────────────────────────────────────────────────────
  function step3() {
    return `
      <h3 class="bey-title">Azaldılmalar (sətir 807)</h3>
      <p class="bey-sub">Varsa seçin — olmasa keçin.</p>

      <div class="bey-section">
        <div class="bey-checks">
          <label class="bey-chk">
            <input type="checkbox" id="sv-mikro" ${state.mikroSahibkar ? 'checked' : ''}>
            Mikro sahibkarlıq subyektiyəm (DSMF güzəşti — sətir 807-2)
          </label>
          <label class="bey-chk" style="margin-top:8px">
            <input type="checkbox" id="sv-naxcivan" ${state.naxcivanAzad ? 'checked' : ''}>
            Naxçıvan MR / İşğaldan azad edilmiş ərazidə fəaliyyət göstərirəm (sətir 807.1 — 50%)
          </label>
        </div>

        <div id="sv-dsmf-block" style="${state.mikroSahibkar ? '' : 'display:none'};margin-top:12px">
          <div class="bey-field" style="max-width:280px">
            <label>Bu rüb üzrə ödədiyin DSMF məbləği (AZN)</label>
            <input type="number" id="sv-dsmf" class="bey-input" value="${state.dsmfOdenilmis}" min="0" placeholder="258.75">
            <span class="bey-sub">Sertifikat/qəbzə əsasən. Bəyannamənin 806-cı sətiri + digər hissələrin vergi cəmindən çox ola bilməz.</span>
          </div>
        </div>
      </div>`;
  }

  // ── Step 4: Yekun ─────────────────────────────────────────────────────────
  function step4() {
    const c = doCalc();
    const fmt = n => (+n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
    const rubAylar = getRubAylar();

    return `
      <h3 class="bey-title">Bəyannamə yekunu</h3>
      <p class="bey-sub">${state.il}-ci il · ${state.rub}-ci rüb · ${state.ad} ${state.soyad}</p>

      <div class="bey-summary">
        <div class="bey-sum-section">
          <div class="bey-sum-label">I. DÖVRİYYƏ (sətir 804)</div>
          ${sumRow(rubAylar[0] + ' (801)', fmt(+state.ay1 || 0))}
          ${sumRow(rubAylar[1] + ' (802)', fmt(+state.ay2 || 0))}
          ${sumRow(rubAylar[2] + ' (803)', fmt(+state.ay3 || 0))}
          ${c.satishKanar > 0 ? sumRow('Satışdankənar (804.1)', fmt(c.satishKanar)) : ''}
          ${sumRowBold('CƏMİ HASILAT (804)', fmt(c.hasilat))}
        </div>

        <div class="bey-sum-section">
          <div class="bey-sum-label">II. VERGİ HESABLAMASI</div>
          ${sumRow('Vergi dərəcəsi (805)', (c.dereceLabel))}
          ${sumRow('Hesablanmış vergi (806)', fmt(c.hesablanmis))}
          ${c.naxcivanAzad807 > 0 ? sumRow('Naxçıvan/Azad ərazidir (807.1)', '−' + fmt(c.naxcivanAzad807)) : ''}
          ${c.dsmfGuzest > 0 ? sumRow('DSMF güzəşt (807-2)', '−' + fmt(c.dsmfGuzest)) : ''}
        </div>

        <div class="bey-sum-result ${c.odenilmeli > 0 ? 'borc' : ''}">
          ${c.odenilmeli > 0
            ? `<div class="bey-result-icon">⚠️</div>
               <div class="bey-result-text">Ödənilməli vergi (810)</div>
               <div class="bey-result-amt">${fmt(c.odenilmeli)}</div>`
            : `<div class="bey-result-icon">✅</div>
               <div class="bey-result-text">Ödənilməli vergi yoxdur</div>
               <div class="bey-result-amt">0,00 ₼</div>`}
        </div>
      </div>

      <div class="bey-info">
        <strong>📋 Növbəti addım:</strong> Excel-i yükləyin → DVX elektron kabinetinə (e-taxes.gov.az) daxil olun → SV bəyannaməsini rəsmi olaraq təqdim edin.
        <br><strong>📅 Son tarix:</strong> ${state.rub}-ci rübün bitməsindən sonrakı ayın <strong>20-si</strong>
      </div>`;
  }

  function sumRow(label, val) {
    return `<div class="bey-sum-row"><span>${label}</span><span>${val}</span></div>`;
  }
  function sumRowBold(label, val) {
    return `<div class="bey-sum-row bold"><span>${label}</span><span>${val}</span></div>`;
  }

  // ── Hesablama ──────────────────────────────────────────────────────────────
  function doCalc() {
    const ay1 = +state.ay1 || 0;
    const ay2 = +state.ay2 || 0;
    const ay3 = +state.ay3 || 0;
    const satishKanar = +state.satishKanar || 0;
    const hasilat = ay1 + ay2 + ay3 + satishKanar;

    let derece = 0.02;
    let dereceLabel = '2%';
    if (state.fealiyyetNov === 'iase') {
      const maxAy = Math.max(ay1, ay2, ay3);
      derece = maxAy > 200000 ? 0.08 : 0.02;
      dereceLabel = maxAy > 200000 ? '8% (200k həddini aşıb)' : '2%';
    } else if (state.fealiyyetNov === 'merc') {
      derece = 0.06; dereceLabel = '6%';
    } else if (state.fealiyyetNov === 'merc-satici') {
      derece = 0.04; dereceLabel = '4%';
    }

    const hesablanmis = hasilat * derece;
    const naxcivanAzad807 = state.naxcivanAzad ? hesablanmis * 0.5 : 0;
    const maxDsmf = Math.max(0, hesablanmis - naxcivanAzad807);
    const dsmfGuzest = state.mikroSahibkar ? Math.min(+state.dsmfOdenilmis || 0, maxDsmf) : 0;
    const odenilmeli = Math.max(0, hesablanmis - naxcivanAzad807 - dsmfGuzest);

    return { ay1, ay2, ay3, satishKanar, hasilat, derece, dereceLabel, hesablanmis, naxcivanAzad807, dsmfGuzest, odenilmeli };
  }

  function getRubAylar() {
    const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
    const start = (state.rub - 1) * 3;
    return AYLAR.slice(start, start + 3);
  }

  // ── Nav ────────────────────────────────────────────────────────────────────
  function bindNav(container) {
    container.querySelector('#bey-next')?.addEventListener('click', () => {
      if (!saveStep()) return;
      state.step++;
      render(container);
    });
    container.querySelector('#bey-back')?.addEventListener('click', () => {
      state.step--;
      render(container);
    });
    container.querySelector('#bey-dl')?.addEventListener('click', () => download(container));

    // Mikro sahibkar toggle
    const mikroChk = container.querySelector('#sv-mikro');
    if (mikroChk) {
      mikroChk.addEventListener('change', () => {
        const block = container.querySelector('#sv-dsmf-block');
        if (block) block.style.display = mikroChk.checked ? '' : 'none';
      });
    }
  }

  function saveStep() {
    if (state.step === 1) {
      state.voen = val('sv-voen');
      state.ad = val('sv-ad');
      state.soyad = val('sv-soyad');
      state.ataAdi = val('sv-ata');
      state.tel = val('sv-tel');
      state.beyNov = val('sv-bey-nov');
      state.rub = +val('sv-rub') || 1;
      state.il = +val('sv-il') || new Date().getFullYear();
      state.vergiOrgani = val('sv-organ');
    }
    if (state.step === 2) {
      state.fealiyyetNov = val('sv-feal');
      state.ay1 = val('sv-ay1');
      state.ay2 = val('sv-ay2');
      state.ay3 = val('sv-ay3');
      state.satishKanar = val('sv-kanar');
      if (!state.ay1 && !state.ay2 && !state.ay3) {
        alert('Ən azı bir ay üçün dövriyyə daxil edin.');
        return false;
      }
    }
    if (state.step === 3) {
      state.mikroSahibkar = chkVal('sv-mikro');
      state.dsmfOdenilmis = val('sv-dsmf');
      state.naxcivanAzad = chkVal('sv-naxcivan');
    }
    return true;
  }

  function val(id) { const el = document.getElementById(id); return el ? el.value : ''; }
  function chkVal(id) { const el = document.getElementById(id); return el ? el.checked : false; }

  // ── Download ───────────────────────────────────────────────────────────────
  async function download(container) {
    const btn = container.querySelector('#bey-dl');
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;

    const c = doCalc();
    try {
      const payload = {
        voen: state.voen, ad: state.ad, soyad: state.soyad, ataAdi: state.ataAdi,
        tel: state.tel, beyNov: state.beyNov, rub: state.rub, il: state.il,
        vergiOrgani: state.vergiOrgani, fealiyyetNov: state.fealiyyetNov,
        ay1: +state.ay1 || 0, ay2: +state.ay2 || 0, ay3: +state.ay3 || 0,
        satishKanar: +state.satishKanar || 0,
        mikroSahibkar: state.mikroSahibkar, dsmfOdenilmis: +state.dsmfOdenilmis || 0,
        naxcivanAzad: state.naxcivanAzad,
        // Hesablanmış nəticələr
        calc: c
      };

      const res = await fetch('/api/beyanname/sv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Server xətası');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `SV_Beyanname_${state.il}_R${state.rub}_${state.soyad || 'noname'}.xlsx`;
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

  // ── Public ─────────────────────────────────────────────────────────────────
  function init(container) {
    reset();
    render(container);
  }

  return { init };
})();

// ─────────────────────────────────────────────────────────────────────────────
// TORPAQ VERGİSİ HESABATI
// ─────────────────────────────────────────────────────────────────────────────
const BeyannameTorpaq = (() => {
  const TARIFLER = {
    senaye:  { baki: 0.06, gence: 0.04, diger: 0.02, rayon: 0.01 },
    yasayis: { baki: 0.04, gence: 0.03, diger: 0.02, rayon: 0.01 },
    bag:     { baki: 0.02, gence: 0.015, diger: 0.01, rayon: 0.005 },
    kt:      { baki: 0.01, gence: 0.008, diger: 0.005, rayon: 0.003 }
  };
  const NOV_AD   = { senaye:'Sənaye/ticarət', yasayis:'Yaşayış məhəlləsi', bag:'Bağ/bağça', kt:'Kənd təsərrüfatı' };
  const ERAZI_AD = { baki:'Bakı', gence:'Gəncə/Sumqayıt/Abşeron', diger:'Digər şəhər', rayon:'Rayon/kənd' };
  let st={}, step=1;
  const fmt=n=>(+n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₼';
  const val=id=>{const el=document.getElementById(id);return el?el.value:'';};
  const sr=(l,v)=>`<div class="bey-sum-row"><span>${l}</span><span>${v}</span></div>`;
  const sb=(l,v)=>`<div class="bey-sum-row bold"><span>${l}</span><span>${v}</span></div>`;
  function doCalc(){
    const nov=st.nov||'senaye',erazi=st.erazi||'baki',sahe=+st.sahe||0;
    const tarif=(TARIFLER[nov]||TARIFLER.senaye)[erazi]||0;
    const guzestEmsali=nov==='kt'?0.5:1;
    const bazaVergi=sahe*tarif,illik=bazaVergi*guzestEmsali;
    return{nov,erazi,sahe,tarif,guzestEmsali,bazaVergi,illik,avqust:illik/2,noyabr:illik/2};
  }
  function prog(){
    return['Şəxsi məlumat','Torpaq məlumatı','Yekun'].map((s,i)=>
      `<div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}"><div class="bey-step-dot">${i+1<step?'✓':i+1}</div><div class="bey-step-lbl">${s}</div></div>`
    ).join('<div class="bey-step-line"></div>');
  }
  function renderStep(){
    if(step===1)return`<h3 class="bey-title">Şəxsi məlumatlar</h3><p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır.</p><div class="bey-grid2"><div class="bey-field"><label>VÖEN</label><input id="tv-voen" class="bey-input" value="${st.voen||''}" placeholder="1234567890" maxlength="10"></div><div class="bey-field"><label>Hesabat ili</label><select id="tv-il" class="bey-input"><option value="2026" ${st.il==2026?'selected':''}>2026</option><option value="2025" ${st.il==2025?'selected':''}>2025</option></select></div><div class="bey-field"><label>Ad</label><input id="tv-ad" class="bey-input" value="${st.ad||''}" placeholder="Əli"></div><div class="bey-field"><label>Soyad</label><input id="tv-soyad" class="bey-input" value="${st.soyad||''}" placeholder="Məmmədov"></div><div class="bey-field"><label>Ata adı</label><input id="tv-ata" class="bey-input" value="${st.ata||''}" placeholder="Rəşid"></div></div>`;
    if(step===2)return`<h3 class="bey-title">Torpaq məlumatları</h3><div class="bey-grid2"><div class="bey-field"><label>Torpaq növü</label><select id="tv-nov" class="bey-input"><option value="senaye" ${st.nov==='senaye'?'selected':''}>Sənaye / Ticarət / Xidmət</option><option value="yasayis" ${st.nov==='yasayis'?'selected':''}>Yaşayış məhəlləsi torpağı</option><option value="bag" ${st.nov==='bag'?'selected':''}>Bağ / Bağça</option><option value="kt" ${st.nov==='kt'?'selected':''}>Kənd təsərrüfatı (50% güzəşt)</option></select></div><div class="bey-field"><label>Ərazisi</label><select id="tv-erazi" class="bey-input"><option value="baki" ${st.erazi==='baki'?'selected':''}>Bakı</option><option value="gence" ${st.erazi==='gence'?'selected':''}>Gəncə / Sumqayıt / Abşeron</option><option value="diger" ${st.erazi==='diger'?'selected':''}>Digər şəhər / qəsəbə</option><option value="rayon" ${st.erazi==='rayon'?'selected':''}>Rayon / kənd</option></select></div><div class="bey-field"><label>Sahə (m²)</label><input type="number" id="tv-sahe" class="bey-input" value="${st.sahe||''}" min="1" placeholder="500"></div></div>`;
    const c=doCalc();
    return`<h3 class="bey-title">Torpaq Vergisi Hesabatı</h3><p class="bey-sub">${st.il}-ci il · ${st.ad||''} ${st.soyad||''}</p><div class="bey-summary"><div class="bey-sum-section"><div class="bey-sum-label">TORPAQ MƏLUMATı</div>${sr('Torpaq növü',NOV_AD[c.nov]||c.nov)}${sr('Ərazisi',ERAZI_AD[c.erazi]||c.erazi)}${sr('Sahə',c.sahe.toLocaleString()+' m²')}${sr('Vergi tarifi',c.tarif+' AZN/m²/il')}${c.nov==='kt'?sr('KT güzəşti (−50%)','−'+fmt(c.bazaVergi-c.illik)):''}</div><div class="bey-sum-section"><div class="bey-sum-label">ÖDƏMƏ CƏDVƏLİ</div>${sb('İllik torpaq vergisi',fmt(c.illik))}${sr('I ödəniş — 15 Avqust',fmt(c.avqust))}${sr('II ödəniş — 15 Noyabr',fmt(c.noyabr))}</div><div class="bey-sum-result"><div class="bey-result-icon">🌿</div><div class="bey-result-text">İllik Torpaq Vergisi</div><div class="bey-result-amt">${fmt(c.illik)}</div></div></div><div class="bey-info"><strong>📋 Qeyd:</strong> Torpaq vergisi bələdiyyə bildirişi ilə göndərilir. Bu hesabat şəxsi uçot üçündür.<br><strong>📅 Ödəniş:</strong> 15 Avqust + 15 Noyabr (bərabər hissə)</div>`;
  }
  function saveStep(){
    if(step===1){st.voen=val('tv-voen');st.ad=val('tv-ad');st.soyad=val('tv-soyad');st.ata=val('tv-ata');st.il=+val('tv-il')||2026;}
    if(step===2){st.nov=val('tv-nov');st.erazi=val('tv-erazi');st.sahe=val('tv-sahe');if(!st.sahe||+st.sahe<=0){alert('Torpaq sahəsini daxil edin.');return false;}}
    return true;
  }
  async function download(btn){
    btn.textContent='⏳ Hazırlanır...';btn.disabled=true;
    try{const res=await fetch('/api/beyanname/torpaq',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...st,calc:doCalc()})});if(!res.ok)throw new Error('Server xətası');const blob=await res.blob(),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`Torpaq_${st.il}_${st.soyad||'hesabat'}.xlsx`;a.click();URL.revokeObjectURL(url);btn.textContent='✅ Yükləndi!';setTimeout(()=>{btn.textContent='⬇ Excel Yüklə';btn.disabled=false;},2500);}
    catch(e){alert('Xəta: '+e.message);btn.textContent='⬇ Excel Yüklə';btn.disabled=false;}
  }
  function render(container){
    container.innerHTML=`<div class="bey-wizard"><div class="bey-progress">${prog()}</div><div class="bey-body">${renderStep()}</div><div class="bey-nav">${step>1?'<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>':'<span></span>'}${step<3?'<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>':'<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>'}</div></div>`;
    container.querySelector('#bey-back')?.addEventListener('click',()=>{step--;render(container);});
    container.querySelector('#bey-next')?.addEventListener('click',()=>{if(saveStep()){step++;render(container);}});
    container.querySelector('#bey-dl')?.addEventListener('click',e=>download(e.currentTarget));
  }
  return{init(container){st={voen:'',ad:'',soyad:'',ata:'',il:2026,nov:'senaye',erazi:'baki',sahe:''};step=1;render(container);}};
})();

// ─────────────────────────────────────────────────────────────────────────────
// ƏMLAK VERGİSİ (İLLİK) HESABATI — fiziki şəxs
// ─────────────────────────────────────────────────────────────────────────────
const BeyannameEmlakIllik = (() => {
  const TARIFLER={menzil:{baki:0.4,gence:0.3,diger:0.2,rayon:0.1},bag:{baki:0.2,gence:0.15,diger:0.1,rayon:0.05},qaraj:{baki:0.2,gence:0.15,diger:0.1,rayon:0.05},qeyri:{baki:1.0,gence:0.8,diger:0.5,rayon:0.3}};
  const NOV_AD={menzil:'Mənzil',bag:'Bağ evi',qaraj:'Qaraj',qeyri:'Qeyri-yaşayış (ofis/mağaza)'};
  const ERAZI_AD={baki:'Bakı',gence:'Gəncə/Sumqayıt',diger:'Digər şəhər',rayon:'Rayon/kənd'};
  const ZONA_AD={etraf:'Ətraf zona (×0.7)',orta:'Orta zona (×1.0)',merkez:'Mərkəz zona (×1.5)'};
  const ZONA_EMS={etraf:0.7,orta:1.0,merkez:1.5};
  let st={},step=1;
  const fmt=n=>(+n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₼';
  const val=id=>{const el=document.getElementById(id);return el?el.value:'';};
  const chk=id=>{const el=document.getElementById(id);return el?el.checked:false;};
  const sr=(l,v)=>`<div class="bey-sum-row"><span>${l}</span><span>${v}</span></div>`;
  const sb=(l,v)=>`<div class="bey-sum-row bold"><span>${l}</span><span>${v}</span></div>`;
  function doCalc(){
    const nov=st.nov||'menzil',erazi=st.erazi||'baki',sahe=+st.sahe||0,zona=st.zona||'orta',guzest=!!st.guzest;
    const tarif=(TARIFLER[nov]||TARIFLER.menzil)[erazi]||0;
    const zonaEms=erazi==='baki'?(ZONA_EMS[zona]||1.0):1.0;
    const yasayis=nov!=='qeyri',vergiSahe=yasayis?Math.max(0,sahe-30):sahe;
    const bazaVergi=vergiSahe*tarif*zonaEms,guzest30=guzest?30:0,illik=Math.max(0,bazaVergi-guzest30);
    return{nov,erazi,zona,sahe,tarif,zonaEms,yasayis,vergiSahe,bazaVergi,guzest,guzest30,illik,avqust:illik/2,noyabr:illik/2};
  }
  function prog(){
    return['Şəxsi məlumat','Əmlak məlumatı','Yekun'].map((s,i)=>
      `<div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}"><div class="bey-step-dot">${i+1<step?'✓':i+1}</div><div class="bey-step-lbl">${s}</div></div>`
    ).join('<div class="bey-step-line"></div>');
  }
  function renderStep(){
    if(step===1)return`<h3 class="bey-title">Şəxsi məlumatlar</h3><p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır.</p><div class="bey-grid2"><div class="bey-field"><label>VÖEN</label><input id="ev-voen" class="bey-input" value="${st.voen||''}" placeholder="1234567890" maxlength="10"></div><div class="bey-field"><label>Hesabat ili</label><select id="ev-il" class="bey-input"><option value="2026" ${st.il==2026?'selected':''}>2026</option><option value="2025" ${st.il==2025?'selected':''}>2025</option></select></div><div class="bey-field"><label>Ad</label><input id="ev-ad" class="bey-input" value="${st.ad||''}" placeholder="Əli"></div><div class="bey-field"><label>Soyad</label><input id="ev-soyad" class="bey-input" value="${st.soyad||''}" placeholder="Məmmədov"></div><div class="bey-field"><label>Ata adı</label><input id="ev-ata" class="bey-input" value="${st.ata||''}" placeholder="Rəşid"></div></div>`;
    if(step===2)return`<h3 class="bey-title">Əmlak məlumatları</h3><div class="bey-grid2"><div class="bey-field"><label>Əmlak növü</label><select id="ev-nov" class="bey-input"><option value="menzil" ${st.nov==='menzil'?'selected':''}>Mənzil (yaşayış)</option><option value="bag" ${st.nov==='bag'?'selected':''}>Bağ evi</option><option value="qaraj" ${st.nov==='qaraj'?'selected':''}>Qaraj</option><option value="qeyri" ${st.nov==='qeyri'?'selected':''}>Qeyri-yaşayış (ofis/mağaza)</option></select></div><div class="bey-field"><label>Ərazisi</label><select id="ev-erazi" class="bey-input"><option value="baki" ${st.erazi==='baki'?'selected':''}>Bakı</option><option value="gence" ${st.erazi==='gence'?'selected':''}>Gəncə / Sumqayıt</option><option value="diger" ${st.erazi==='diger'?'selected':''}>Digər şəhər</option><option value="rayon" ${st.erazi==='rayon'?'selected':''}>Rayon / kənd</option></select></div><div class="bey-field" id="ev-zona-wrap" ${st.erazi!=='baki'?'style="display:none"':''}><label>Bakı zonası</label><select id="ev-zona" class="bey-input"><option value="etraf" ${st.zona==='etraf'?'selected':''}>Ətraf zona (×0.7)</option><option value="orta" ${st.zona==='orta'?'selected':''}>Orta zona (×1.0)</option><option value="merkez" ${st.zona==='merkez'?'selected':''}>Mərkəz zona (×1.5)</option></select></div><div class="bey-field"><label>Sahə (m²)</label><input type="number" id="ev-sahe" class="bey-input" value="${st.sahe||''}" min="1" placeholder="80"></div></div><div class="bey-checks" style="margin-top:12px"><label class="bey-chk"><input type="checkbox" id="ev-guzest" ${st.guzest?'checked':''}>Pensiyaçı / Veteran / Şəhid ailəsi güzəşti (−30 AZN/il)</label></div>`;
    const c=doCalc();
    return`<h3 class="bey-title">Əmlak Vergisi Hesabatı</h3><p class="bey-sub">${st.il}-ci il · ${st.ad||''} ${st.soyad||''}</p><div class="bey-summary"><div class="bey-sum-section"><div class="bey-sum-label">ƏMLAK MƏLUMATı</div>${sr('Əmlak növü',NOV_AD[c.nov]||c.nov)}${sr('Ərazisi',ERAZI_AD[c.erazi]||c.erazi)}${c.erazi==='baki'?sr('Zona əmsalı',ZONA_AD[c.zona]||c.zona):''}${sr('Sahə',c.sahe+' m²')}${c.yasayis?sr('İlk 30 m² vergisiz','−30 m²'):''}${sr('Vergiyə cəlb olunan sahə',c.vergiSahe+' m²')}${sr('Tarif',c.tarif+' AZN/m²/il')}</div><div class="bey-sum-section"><div class="bey-sum-label">VERGİ HESABATı</div>${sr('Baza vergi',fmt(c.bazaVergi))}${c.guzest?sr('Pensiyaçı/veteran güzəşti','−30,00 ₼'):''}${sb('İllik əmlak vergisi',fmt(c.illik))}${sr('I ödəniş — 15 Avqust',fmt(c.avqust))}${sr('II ödəniş — 15 Noyabr',fmt(c.noyabr))}</div><div class="bey-sum-result"><div class="bey-result-icon">${c.illik===0?'✅':'🏘️'}</div><div class="bey-result-text">${c.illik===0?'Vergi tutulmur':'İllik Əmlak Vergisi'}</div><div class="bey-result-amt">${fmt(c.illik)}</div></div></div><div class="bey-info"><strong>📋 Qeyd:</strong> Fiziki şəxsin əmlak vergisi bələdiyyə bildirişi ilə müəyyənləşdirilir.<br><strong>📅 Ödəniş:</strong> 15 Avqust + 15 Noyabr (bərabər hissə)</div>`;
  }
  function saveStep(){
    if(step===1){st.voen=val('ev-voen');st.ad=val('ev-ad');st.soyad=val('ev-soyad');st.ata=val('ev-ata');st.il=+val('ev-il')||2026;}
    if(step===2){st.nov=val('ev-nov');st.erazi=val('ev-erazi');st.zona=val('ev-zona')||'orta';st.sahe=val('ev-sahe');st.guzest=chk('ev-guzest');if(!st.sahe||+st.sahe<=0){alert('Əmlak sahəsini daxil edin.');return false;}}
    return true;
  }
  async function download(btn){
    btn.textContent='⏳ Hazırlanır...';btn.disabled=true;
    try{const res=await fetch('/api/beyanname/emlak-illik',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...st,calc:doCalc()})});if(!res.ok)throw new Error('Server xətası');const blob=await res.blob(),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`Emlak_Vergisi_${st.il}_${st.soyad||'hesabat'}.xlsx`;a.click();URL.revokeObjectURL(url);btn.textContent='✅ Yükləndi!';setTimeout(()=>{btn.textContent='⬇ Excel Yüklə';btn.disabled=false;},2500);}
    catch(e){alert('Xəta: '+e.message);btn.textContent='⬇ Excel Yüklə';btn.disabled=false;}
  }
  function render(container){
    container.innerHTML=`<div class="bey-wizard"><div class="bey-progress">${prog()}</div><div class="bey-body">${renderStep()}</div><div class="bey-nav">${step>1?'<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>':'<span></span>'}${step<3?'<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>':'<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>'}</div></div>`;
    container.querySelector('#bey-back')?.addEventListener('click',()=>{step--;render(container);});
    container.querySelector('#bey-next')?.addEventListener('click',()=>{if(saveStep()){step++;render(container);}});
    container.querySelector('#bey-dl')?.addEventListener('click',e=>download(e.currentTarget));
    container.querySelector('#ev-erazi')?.addEventListener('change',e=>{const zw=container.querySelector('#ev-zona-wrap');if(zw)zw.style.display=e.target.value==='baki'?'':'none';});
  }
  return{init(container){st={voen:'',ad:'',soyad:'',ata:'',il:2026,nov:'menzil',erazi:'baki',zona:'orta',sahe:'',guzest:false};step=1;render(container);}};
})();

// ─────────────────────────────────────────────────────────────────────────────
// YOL VERGİSİ HESABATI
// ─────────────────────────────────────────────────────────────────────────────
const BeyannameYolVergisi = (() => {
  const NOV_AD={minik:'Minik avtomobil',yuk:'Yük maşını',avtobus:'Avtobus/mikroavtobus'};
  let st={},step=1;
  const fmt=n=>(+n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₼';
  const val=id=>{const el=document.getElementById(id);return el?el.value:'';};
  const sr=(l,v)=>`<div class="bey-sum-row"><span>${l}</span><span>${v}</span></div>`;
  const sb=(l,v)=>`<div class="bey-sum-row bold"><span>${l}</span><span>${v}</span></div>`;
  function doCalc(){
    const nov=st.nov||'minik',sm3=+st.sm3||0,ton=+st.ton||0,oturacaq=+st.oturacaq||0;
    let aylik=0,formula='';
    if(nov==='minik'){aylik=sm3<=2000?1:sm3<=3000?1.5:2;formula=sm3<=2000?'≤2000 sm³ → 1 AZN/ay':sm3<=3000?'2001–3000 sm³ → 1.5 AZN/ay':'>3000 sm³ → 2 AZN/ay';}
    else if(nov==='yuk'){aylik=ton*2;formula=ton+' ton × 2 AZN/ton = '+aylik+' AZN/ay';}
    else if(nov==='avtobus'){aylik=oturacaq*1.5;formula=oturacaq+' oturacaq × 1.5 AZN = '+aylik+' AZN/ay';}
    return{nov,sm3,ton,oturacaq,aylik,illik:aylik*12,formula};
  }
  function prog(){
    return['Şəxsi məlumat','Nəqliyyat məlumatı','Yekun'].map((s,i)=>
      `<div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}"><div class="bey-step-dot">${i+1<step?'✓':i+1}</div><div class="bey-step-lbl">${s}</div></div>`
    ).join('<div class="bey-step-line"></div>');
  }
  function renderStep(){
    if(step===1)return`<h3 class="bey-title">Şəxsi məlumatlar</h3><p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır.</p><div class="bey-grid2"><div class="bey-field"><label>VÖEN</label><input id="yv-voen" class="bey-input" value="${st.voen||''}" placeholder="1234567890" maxlength="10"></div><div class="bey-field"><label>Hesabat ili</label><select id="yv-il" class="bey-input"><option value="2026" ${st.il==2026?'selected':''}>2026</option><option value="2025" ${st.il==2025?'selected':''}>2025</option></select></div><div class="bey-field"><label>Ad</label><input id="yv-ad" class="bey-input" value="${st.ad||''}" placeholder="Əli"></div><div class="bey-field"><label>Soyad</label><input id="yv-soyad" class="bey-input" value="${st.soyad||''}" placeholder="Məmmədov"></div></div>`;
    if(step===2)return`<h3 class="bey-title">Nəqliyyat məlumatları</h3><div class="bey-grid2"><div class="bey-field"><label>Nəqliyyat növü</label><select id="yv-nov" class="bey-input"><option value="minik" ${st.nov==='minik'?'selected':''}>Minik avtomobil</option><option value="yuk" ${st.nov==='yuk'?'selected':''}>Yük maşını</option><option value="avtobus" ${st.nov==='avtobus'?'selected':''}>Avtobus / mikroavtobus</option></select></div><div class="bey-field" id="yv-sm3-wrap"><label>Mühərrik həcmi (sm³)</label><input type="number" id="yv-sm3" class="bey-input" value="${st.sm3||''}" min="100" max="8000" placeholder="1600"></div><div class="bey-field" id="yv-ton-wrap" style="display:none"><label>Yük tutumu (ton)</label><input type="number" id="yv-ton" class="bey-input" value="${st.ton||''}" min="0.5" placeholder="5"></div><div class="bey-field" id="yv-ot-wrap" style="display:none"><label>Oturacaq sayı</label><input type="number" id="yv-oturacaq" class="bey-input" value="${st.oturacaq||''}" min="1" placeholder="20"></div></div>`;
    const c=doCalc();
    return`<h3 class="bey-title">Yol Vergisi Hesabatı</h3><p class="bey-sub">${st.il}-ci il · ${st.ad||''} ${st.soyad||''}</p><div class="bey-summary"><div class="bey-sum-section"><div class="bey-sum-label">NƏQLİYYAT MƏLUMATı</div>${sr('Nəqliyyat növü',NOV_AD[c.nov]||c.nov)}${c.nov==='minik'?sr('Mühərrik həcmi',c.sm3+' sm³'):''}${c.nov==='yuk'?sr('Yük tutumu',c.ton+' ton'):''}${c.nov==='avtobus'?sr('Oturacaq sayı',c.oturacaq):''}${sr('Hesablama',c.formula)}</div><div class="bey-sum-section"><div class="bey-sum-label">YOL VERGİSİ</div>${sr('Aylıq vergi',fmt(c.aylik))}${sb('İllik vergi (×12)',fmt(c.illik))}</div><div class="bey-sum-result"><div class="bey-result-icon">🛣️</div><div class="bey-result-text">İllik Yol Vergisi</div><div class="bey-result-amt">${fmt(c.illik)}</div></div></div><div class="bey-info"><strong>📋 Qeyd:</strong> 2025-dən yol vergisi yanacaq aksizinə inteqrasiya edilmişdir. Bu hesabat nəqliyyat sahibləri üçün istinad məqsədi daşıyır.<br><strong>⚡ Elektrik avtomobil:</strong> Yol vergisindən tam azaddır.</div>`;
  }
  function saveStep(){
    if(step===1){st.voen=val('yv-voen');st.ad=val('yv-ad');st.soyad=val('yv-soyad');st.il=+val('yv-il')||2026;}
    if(step===2){st.nov=val('yv-nov');st.sm3=val('yv-sm3');st.ton=val('yv-ton');st.oturacaq=val('yv-oturacaq');}
    return true;
  }
  async function download(btn){
    btn.textContent='⏳ Hazırlanır...';btn.disabled=true;
    try{const res=await fetch('/api/beyanname/yol',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...st,calc:doCalc()})});if(!res.ok)throw new Error('Server xətası');const blob=await res.blob(),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`Yol_Vergisi_${st.il}_${st.soyad||'hesabat'}.xlsx`;a.click();URL.revokeObjectURL(url);btn.textContent='✅ Yükləndi!';setTimeout(()=>{btn.textContent='⬇ Excel Yüklə';btn.disabled=false;},2500);}
    catch(e){alert('Xəta: '+e.message);btn.textContent='⬇ Excel Yüklə';btn.disabled=false;}
  }
  function render(container){
    container.innerHTML=`<div class="bey-wizard"><div class="bey-progress">${prog()}</div><div class="bey-body">${renderStep()}</div><div class="bey-nav">${step>1?'<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>':'<span></span>'}${step<3?'<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>':'<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>'}</div></div>`;
    container.querySelector('#bey-back')?.addEventListener('click',()=>{step--;render(container);});
    container.querySelector('#bey-next')?.addEventListener('click',()=>{if(saveStep()){step++;render(container);}});
    container.querySelector('#bey-dl')?.addEventListener('click',e=>download(e.currentTarget));
    const novSel=container.querySelector('#yv-nov');
    if(novSel){const toggle=v=>{const sm3=container.querySelector('#yv-sm3-wrap'),ton=container.querySelector('#yv-ton-wrap'),ot=container.querySelector('#yv-ot-wrap');if(sm3)sm3.style.display=v==='minik'?'':'none';if(ton)ton.style.display=v==='yuk'?'':'none';if(ot)ot.style.display=v==='avtobus'?'':'none';};toggle(novSel.value);novSel.addEventListener('change',e=>toggle(e.target.value));}
  }
  return{init(container){st={voen:'',ad:'',soyad:'',il:2026,nov:'minik',sm3:'',ton:'',oturacaq:''};step=1;render(container);}};
})();

// ─────────────────────────────────────────────────────────────────────────────
// AKSİZ — AVTOMOBİL İDXALI HESABATI
// ─────────────────────────────────────────────────────────────────────────────
const BeyannameAksizAvto = (() => {
  const NOV_AD={benzin:'Benzin',dizel:'Dizel',hibrid:'Hibrid',elektrik:'Elektrik'};
  let st={},step=1;
  const fmt=n=>(+n||0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₼';
  const val=id=>{const el=document.getElementById(id);return el?el.value:'';};
  const sr=(l,v)=>`<div class="bey-sum-row"><span>${l}</span><span>${v}</span></div>`;
  const sb=(l,v)=>`<div class="bey-sum-row bold"><span>${l}</span><span>${v}</span></div>`;
  function doCalc(){
    const avtoNov=st.avtoNov||'benzin',sm3=+st.sm3||0,yasIl=+st.yasIl||2020,cif=+st.cif||0;
    if(avtoNov==='elektrik')return{tamAzad:true,avtoNov,sm3,yasIl,cif,aksiz:0,gomruk:0,edv:0,cemi:0};
    const yas=2026-yasIl;
    let yasEmsali=1.0;
    if(avtoNov==='benzin')yasEmsali=yas>=7?1.5:1.0;
    else if(avtoNov==='dizel')yasEmsali=yas>=7?2.0:1.0;
    const bazaDerece=sm3<=1500?0.08:sm3<=2000?0.12:sm3<=3000?0.20:sm3<=3500?0.30:0.50;
    const aksiz=sm3*bazaDerece*yasEmsali,gomruk=cif>0?cif*0.15:0,edv=cif>0?(cif+gomruk+aksiz)*0.18:0;
    return{tamAzad:false,avtoNov,sm3,yas,yasIl,yasEmsali,bazaDerece,cif,aksiz,gomruk,edv,cemi:aksiz+gomruk+edv};
  }
  function prog(){
    return['Şəxsi məlumat','Avtomobil məlumatı','Yekun'].map((s,i)=>
      `<div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}"><div class="bey-step-dot">${i+1<step?'✓':i+1}</div><div class="bey-step-lbl">${s}</div></div>`
    ).join('<div class="bey-step-line"></div>');
  }
  function renderStep(){
    if(step===1)return`<h3 class="bey-title">Şəxsi məlumatlar</h3><p class="bey-sub">Bu məlumatlar yalnız Excel-ə yazılır.</p><div class="bey-grid2"><div class="bey-field"><label>VÖEN</label><input id="ax-voen" class="bey-input" value="${st.voen||''}" placeholder="1234567890" maxlength="10"></div><div class="bey-field"><label>Ad</label><input id="ax-ad" class="bey-input" value="${st.ad||''}" placeholder="Əli"></div><div class="bey-field"><label>Soyad</label><input id="ax-soyad" class="bey-input" value="${st.soyad||''}" placeholder="Məmmədov"></div><div class="bey-field"><label>Ata adı</label><input id="ax-ata" class="bey-input" value="${st.ata||''}" placeholder="Rəşid"></div></div>`;
    if(step===2)return`<h3 class="bey-title">Avtomobil məlumatları</h3><div class="bey-grid2"><div class="bey-field"><label>Mühərrik növü</label><select id="ax-nov" class="bey-input"><option value="benzin" ${st.avtoNov==='benzin'?'selected':''}>Benzin</option><option value="dizel" ${st.avtoNov==='dizel'?'selected':''}>Dizel</option><option value="hibrid" ${st.avtoNov==='hibrid'?'selected':''}>Hibrid</option><option value="elektrik" ${st.avtoNov==='elektrik'?'selected':''}>Elektrik (aksiz yoxdur)</option></select></div><div class="bey-field"><label>Mühərrik həcmi (sm³)</label><input type="number" id="ax-sm3" class="bey-input" value="${st.sm3||''}" min="100" max="8000" placeholder="1600"></div><div class="bey-field"><label>İstehsal ili</label><input type="number" id="ax-yas" class="bey-input" value="${st.yasIl||''}" min="1990" max="2026" placeholder="2020"></div><div class="bey-field"><label>CIF qiyməti (AZN)</label><input type="number" id="ax-cif" class="bey-input" value="${st.cif||''}" min="0" placeholder="20000"><span class="bey-sub">Daxil etsəniz gömrük + ƏDV da hesablanacaq.</span></div></div>`;
    const c=doCalc();
    if(c.tamAzad)return`<h3 class="bey-title">Aksiz Hesabatı</h3><div class="bey-summary"><div class="bey-sum-result"><div class="bey-result-icon">⚡</div><div class="bey-result-text">Elektrik avtomobil — aksizdan tam azaddır</div><div class="bey-result-amt">0,00 ₼</div></div></div><div class="bey-info"><strong>VM m.193:</strong> Elektrik nəqliyyat vasitələri aksiz vergisindən azaddır.</div>`;
    return`<h3 class="bey-title">Aksiz Vergisi Hesabatı</h3><p class="bey-sub">Avtomobil idxalı · ${st.ad||''} ${st.soyad||''}</p><div class="bey-summary"><div class="bey-sum-section"><div class="bey-sum-label">AVTOMOBIL MƏLUMATı</div>${sr('Mühərrik növü',NOV_AD[c.avtoNov]||c.avtoNov)}${sr('Mühərrik həcmi',c.sm3+' sm³')}${sr('İstehsal ili',c.yasIl+' ('+c.yas+' yaşında)')}${sr('Baza dərəcəsi',(c.bazaDerece*100)+'%')}${sr('Yaş əmsalı','×'+c.yasEmsali+(c.yas>=7?' (köhnə)':''))}</div><div class="bey-sum-section"><div class="bey-sum-label">VERGİ HESABATı</div>${sr('Aksiz vergisi',fmt(c.aksiz))}${c.cif>0?sr('Gömrük rüsumu (CIF×15%)',fmt(c.gomruk)):''}${c.cif>0?sr('ƏDV ((CIF+gömrük+aksiz)×18%)',fmt(c.edv)):''}${sb('Cəmi idxal vergisi',fmt(c.cemi))}</div><div class="bey-sum-result"><div class="bey-result-icon">🚗</div><div class="bey-result-text">Cəmi ödənilməli</div><div class="bey-result-amt">${fmt(c.cemi)}</div></div></div><div class="bey-info"><strong>📋 Qeyd:</strong> Bu hesabat idxal zamanı gömrükxanada ödəniləcək vergiləri göstərir.<br><strong>⚠️ Diqqət:</strong> 7+ yaşlı dizel avtomobillərə ×2 yaş əmsalı tətbiq olunur.</div>`;
  }
  function saveStep(){
    if(step===1){st.voen=val('ax-voen');st.ad=val('ax-ad');st.soyad=val('ax-soyad');st.ata=val('ax-ata');}
    if(step===2){st.avtoNov=val('ax-nov');st.sm3=val('ax-sm3');st.yasIl=val('ax-yas');st.cif=val('ax-cif');if(!st.sm3||+st.sm3<=0){alert('Mühərrik həcmini daxil edin.');return false;}if(!st.yasIl||+st.yasIl<1990){alert('İstehsal ilini daxil edin.');return false;}}
    return true;
  }
  async function download(btn){
    btn.textContent='⏳ Hazırlanır...';btn.disabled=true;
    try{const res=await fetch('/api/beyanname/aksiz-avto',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...st,calc:doCalc()})});if(!res.ok)throw new Error('Server xətası');const blob=await res.blob(),url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=`Aksiz_Avto_${st.soyad||'hesabat'}.xlsx`;a.click();URL.revokeObjectURL(url);btn.textContent='✅ Yükləndi!';setTimeout(()=>{btn.textContent='⬇ Excel Yüklə';btn.disabled=false;},2500);}
    catch(e){alert('Xəta: '+e.message);btn.textContent='⬇ Excel Yüklə';btn.disabled=false;}
  }
  function render(container){
    container.innerHTML=`<div class="bey-wizard"><div class="bey-progress">${prog()}</div><div class="bey-body">${renderStep()}</div><div class="bey-nav">${step>1?'<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>':'<span></span>'}${step<3?'<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>':'<button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>'}</div></div>`;
    container.querySelector('#bey-back')?.addEventListener('click',()=>{step--;render(container);});
    container.querySelector('#bey-next')?.addEventListener('click',()=>{if(saveStep()){step++;render(container);}});
    container.querySelector('#bey-dl')?.addEventListener('click',e=>download(e.currentTarget));
  }
  return{init(container){st={voen:'',ad:'',soyad:'',ata:'',avtoNov:'benzin',sm3:'',yasIl:'',cif:''};step=1;render(container);}};
})();


// ═══════════════════════════════════════════════════════════════════════════
// BeyannameEdv — ƏDV Forma 400 Wizard  v2 (4 addım, canlı, tam)
// ═══════════════════════════════════════════════════════════════════════════
const BeyannameEdv = (() => {
  'use strict';

  const EDV_LIMIT = 200000; // İllik ƏDV registrasiya həddi
  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];

  let st = {}, step = 1;

  function init(container) {
    const now = new Date();
    const pr  = typeof Profil !== 'undefined' ? Profil.get() : {};
    st = {
      voen: pr.voen || '', ad: pr.ad || '', vergiOrgani: '',
      ay: now.getMonth() === 0 ? 12 : now.getMonth(),
      il: now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear(),
      nov: 'aylig',       // aylig | rubluk
      rub: 1,
      satislar18: '', satislar0: '', satislarAzad: '',
      alislar18: '', alislar0: '', artiqOdenis: '',
      duzeltme: '',
    };
    step = 1;
    render(container);
  }

  const fmt = n => (!n || isNaN(n)) ? '0,00 ₼'
    : (+n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
  const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };
  const num = id => +val(id) || 0;

  function calcEDV() {
    const s18   = +st.satislar18   || 0;
    const s0    = +st.satislar0    || 0;
    const sAzad = +st.satislarAzad || 0;
    const a18   = +st.alislar18    || 0;
    const a0    = +st.alislar0     || 0;
    const artiq = +st.artiqOdenis  || 0;
    const duz   = +st.duzeltme     || 0;
    const cixis = s18 * 0.18;
    const giris = a18 * 0.18 + a0 * 0;
    const umDovriyye = s18 + s0 + sAzad;
    const xalis = cixis - giris - artiq + duz;
    const illikProeksia = umDovriyye * 12;
    return {
      s18, s0, sAzad, a18, a0, artiq, duz,
      cixis, giris, xalis, umDovriyye, illikProeksia,
      odenilesek:  Math.max(0,  xalis),
      artiqMeblug: Math.max(0, -xalis),
      edvLimitYaxin: illikProeksia > EDV_LIMIT * 0.75,
      edvLimitAsdi:  illikProeksia > EDV_LIMIT,
      girisArtiq: giris > cixis && cixis > 0,
    };
  }

  function prog() {
    const steps = ['Şirkət', 'Satışlar', 'Alışlar', 'Yekun'];
    return `<div class="bey-progress">${steps.map((s, i) => `
      <div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}">
        <div class="bey-step-dot">${i+1<step?'✓':i+1}</div>
        <div class="bey-step-lbl">${s}</div>
      </div>${i<steps.length-1?'<div class="bey-step-line"></div>':''}`).join('')}
    </div>`;
  }

  // ── ADDIM 1 — Şirkət ────────────────────────────────────────────────────
  function stepSirket() {
    const ayOptions = AYLAR.map((a, i) =>
      `<option value="${i+1}" ${st.ay == i+1 ? 'selected' : ''}>${a}</option>`).join('');
    const ilOptions = [new Date().getFullYear(), new Date().getFullYear()-1, new Date().getFullYear()-2].map(y =>
      `<option value="${y}" ${st.il == y ? 'selected' : ''}>${y}</option>`).join('');
    return `
<h3 class="bey-title">Şirkət məlumatları</h3>
<p class="bey-sub">Forma 400 — Aylıq ƏDV Bəyannaməsi. Son tarix: hesabat ayından sonrakı ayın <strong>20-si</strong>.</p>
<div class="bey-grid2">
  <div class="bey-field">
    <label>VÖEN</label>
    <input id="ev-voen" class="bey-input" value="${st.voen}" placeholder="1234567890" maxlength="10">
  </div>
  <div class="bey-field">
    <label>Şirkət / Sahibkar adı</label>
    <input id="ev-ad" class="bey-input" value="${st.ad}" placeholder="ABC MMC">
  </div>
  <div class="bey-field">
    <label>Hesabat ayı</label>
    <select id="ev-ay" class="bey-input">${ayOptions}</select>
  </div>
  <div class="bey-field">
    <label>Hesabat ili</label>
    <select id="ev-il" class="bey-input">${ilOptions}</select>
  </div>
  <div class="bey-field">
    <label>Vergi orqanı</label>
    <input id="ev-vorgan" class="bey-input" value="${st.vergiOrgani}" placeholder="Bakı Vergi Dairəsi №1">
  </div>
  <div class="bey-field">
    <label>Bəyannamə növü</label>
    <select id="ev-nov" class="bey-input">
      <option value="ilkin"   ${st.beyNov!=='duzeltme'?'selected':''}>İlkin bəyannamə</option>
      <option value="duzeltme" ${st.beyNov==='duzeltme'?'selected':''}>Düzəliş bəyannaməsi</option>
    </select>
  </div>
</div>
<div class="edv-info-box">
  <div class="edv-ib-title">ℹ️ ƏDV registrasiya həddi</div>
  <div class="edv-ib-text">İllik dövriyyə <strong>200 000 AZN</strong>-i keçdikdə ƏDV qeydiyyatı məcburidir (VM m.155). Aşdıqdan sonra 10 gün ərzində müraciət edilməlidir.</div>
</div>`;
  }

  // ── ADDIM 2 — Satışlar ──────────────────────────────────────────────────
  function stepSatis() {
    const c18  = (+st.satislar18  || 0) * 0.18;
    const umDov = (+st.satislar18 || 0) + (+st.satislar0 || 0) + (+st.satislarAzad || 0);
    const illik = umDov * 12;
    const limitCls = illik > EDV_LIMIT ? 'edv-warn-red' : illik > EDV_LIMIT*0.75 ? 'edv-warn-orange' : 'edv-warn-green';
    return `
<h3 class="bey-title">Satış əməliyyatları — Bölmə I</h3>
<p class="bey-sub">Vergi daxil olmayan məbləğlər. ${AYLAR[(+st.ay||1)-1]} ${st.il} ayı üçün.</p>

<div class="bey-field">
  <label>📦 18% dərəcəli satışlar (AZN) <span class="bey-req">*</span></label>
  <input type="number" id="ev-s18" class="bey-input" value="${st.satislar18}" placeholder="0" min="0">
  <span class="bey-sub">Ölkə daxili standart satışlar — ƏDV = ${fmt(c18)}</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>✈️ 0% ixrac satışları (AZN)</label>
  <input type="number" id="ev-s0" class="bey-input" value="${st.satislar0}" placeholder="0" min="0">
  <span class="bey-sub">Malların xaricə ixracı — giriş ƏDV krediti saxlanılır (VM m.166)</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>🏥 ƏDV-dən azad satışlar (AZN)</label>
  <input type="number" id="ev-sazad" class="bey-input" value="${st.satislarAzad}" placeholder="0" min="0">
  <span class="bey-sub">Tibbi, təhsil, maliyyə, torpaq xidmətləri (VM m.164)</span>
</div>

<div id="ev-satis-preview" class="edv-live-preview" style="margin-top:18px">
  <div class="edv-prev-row"><span>Ümumi dövriyyə</span><span id="ep-umumi">${fmt(umDov)}</span></div>
  <div class="edv-prev-row highlight"><span>Çıxış ƏDV (hesablanmış)</span><span id="ep-cixis">${fmt(c18)}</span></div>
  <div class="edv-prev-row ${limitCls}"><span>İllik proyeksiya</span><span id="ep-illik">${fmt(illik)} / 200 000 ₼</span></div>
</div>`;
  }

  // ── ADDIM 3 — Alışlar ───────────────────────────────────────────────────
  function stepAlis() {
    const c = calcEDV();
    return `
<h3 class="bey-title">Alışlar və kreditlər — Bölmə II</h3>
<p class="bey-sub">Yalnız ƏDV ödəyicisindən alışlar kredit kimi götürülür.</p>

<div class="bey-field">
  <label>🛒 18% ƏDV-li alışlar (AZN, vergi daxil olmadan)</label>
  <input type="number" id="ev-a18" class="bey-input ev-live" value="${st.alislar18}" placeholder="0" min="0">
  <span class="bey-sub">Giriş ƏDV = ${fmt((+st.alislar18||0)*0.18)} — ödəniləcəkdən çıxılır</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>✈️ İxrac üçün 0% alışlar (AZN) <span style="font-size:11px;color:var(--text3)">(giriş ƏDV yoxdur)</span></label>
  <input type="number" id="ev-a0" class="bey-input ev-live" value="${st.alislar0}" placeholder="0" min="0">
</div>
<div class="bey-field" style="margin-top:14px">
  <label>↩️ Əvvəlki dövrün artıq ödənişi (AZN)</label>
  <input type="number" id="ev-artiq" class="bey-input ev-live" value="${st.artiqOdenis}" placeholder="0" min="0">
  <span class="bey-sub">Əvvəlki aydan keçirilmiş artıq ƏDV məbləği</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>±  Düzəliş / Düşürmə (AZN) <span style="font-size:11px;color:var(--text3)">(mənfi rəqəm işarət etmir — nəzərdə tutulmuş)</span></label>
  <input type="number" id="ev-duz" class="bey-input ev-live" value="${st.duzeltme}" placeholder="0">
  <span class="bey-sub">Geri qaytarma, əvvəlki bəyannaməyə düzəliş</span>
</div>

${c.girisArtiq ? `<div class="edv-warn-box orange" style="margin-top:14px">
  ⚠️ Giriş ƏDV (${fmt(c.giris)}) çıxış ƏDV-dən (${fmt(c.cixis)}) artıqdır — artıq ödəniş gələn aya keçir.
  İxrac varsa geri alınma (refund) müraciəti mümkündür.
</div>` : ''}

<div id="ev-alos-preview" class="edv-live-preview" style="margin-top:18px">
  <div class="edv-prev-row"><span>Çıxış ƏDV</span><span id="ep2-cixis">${fmt(c.cixis)}</span></div>
  <div class="edv-prev-row green"><span>Giriş ƏDV + artıq</span><span>− <span id="ep2-giris">${fmt(c.giris + c.artiq)}</span></span></div>
  <div class="edv-prev-row ${c.odenilesek>0?'total':'net'}">
    <span>${c.odenilesek>0?'Ödəniləcək ƏDV':'Artıq ödəniş'}</span>
    <span id="ep2-netice">${fmt(c.odenilesek>0?c.odenilesek:c.artiqMeblug)}</span>
  </div>
</div>`;
  }

  // ── ADDIM 4 — Yekun + Forma ─────────────────────────────────────────────
  function stepYekun() {
    const c    = calcEDV();
    const ayAd = AYLAR[(+st.ay||1)-1];
    const son  = `${+st.ay===12?1:(+st.ay||1)+1}.${+st.ay===12?(+st.il+1):st.il}`;

    let warns = '';
    if (c.edvLimitAsdi)
      warns += `<div class="edv-warn-box red">🚨 İllik dövriyyə (${fmt(c.illikProeksia)}) ƏDV həddi 200 000 ₼-ni aşdı! Qeydiyyat məcburidir — VM m.155</div>`;
    else if (c.edvLimitYaxin)
      warns += `<div class="edv-warn-box orange">⚠️ İllik dövriyyə (${fmt(c.illikProeksia)}) ƏDV həddinə (200 000 ₼) yaxınlaşır.</div>`;
    if (c.girisArtiq)
      warns += `<div class="edv-warn-box orange">⚠️ Giriş ƏDV çıxış ƏDV-dən artıqdır. ixrac satışı varsa ƏDV geri alınması mümkündür.</div>`;

    return `
<h3 class="bey-title">Forma 400 — Yekun</h3>
${warns}

<div class="edv-forma400">
  <div class="f400-header">
    <div class="f400-title">ƏDV Bəyannaməsi — Forma 400</div>
    <div class="f400-meta">
      <span>${st.ad}</span>
      <span>VÖEN: ${st.voen}</span>
      <span>${ayAd} ${st.il}</span>
    </div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə I — Vergitutma Bazası (Satışlar)</div>
    <div class="f400-row"><span class="f400-code">100</span><span class="f400-lbl">18% dərəcəli satışlar</span><span class="f400-val">${fmt(c.s18)}</span><span class="f400-edv">${fmt(c.cixis)}</span></div>
    <div class="f400-row"><span class="f400-code">110</span><span class="f400-lbl">0% ixrac satışları</span><span class="f400-val">${fmt(c.s0)}</span><span class="f400-edv">—</span></div>
    <div class="f400-row"><span class="f400-code">120</span><span class="f400-lbl">ƏDV-dən azad satışlar</span><span class="f400-val">${fmt(c.sAzad)}</span><span class="f400-edv">—</span></div>
    <div class="f400-row total"><span class="f400-code">130</span><span class="f400-lbl">Ümumi dövriyyə</span><span class="f400-val">${fmt(c.umDovriyye)}</span><span class="f400-edv">${fmt(c.cixis)}</span></div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə II — Giriş ƏDV (Kreditlər)</div>
    <div class="f400-row"><span class="f400-code">200</span><span class="f400-lbl">18% alışlardan giriş ƏDV</span><span class="f400-val">${fmt(c.a18)}</span><span class="f400-edv">${fmt(c.giris)}</span></div>
    <div class="f400-row"><span class="f400-code">210</span><span class="f400-lbl">Əvvəlki dövr artıq ödənişi</span><span class="f400-val">—</span><span class="f400-edv">${fmt(c.artiq)}</span></div>
    ${c.duz !== 0 ? `<div class="f400-row"><span class="f400-code">220</span><span class="f400-lbl">Düzəliş məbləği</span><span class="f400-val">—</span><span class="f400-edv">${fmt(c.duz)}</span></div>` : ''}
    <div class="f400-row total"><span class="f400-code">230</span><span class="f400-lbl">Cəmi kreditlər</span><span class="f400-val">—</span><span class="f400-edv">${fmt(c.giris + c.artiq + c.duz)}</span></div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə III — Nəticə</div>
    ${c.odenilesek > 0
      ? `<div class="f400-row net-pay"><span class="f400-code">300</span><span class="f400-lbl">Ödəniləcək ƏDV məbləği</span><span class="f400-val"></span><span class="f400-edv f400-bold">${fmt(c.odenilesek)}</span></div>
         <div class="f400-row"><span class="f400-code">310</span><span class="f400-lbl">Ödəmə son tarixi</span><span class="f400-val" colspan="2" style="text-align:left">20.${son}</span><span class="f400-edv"></span></div>`
      : `<div class="f400-row net-refund"><span class="f400-code">300</span><span class="f400-lbl">Artıq ödəniş (gələn aya keçir)</span><span class="f400-val"></span><span class="f400-edv f400-bold">${fmt(c.artiqMeblug)}</span></div>`
    }
  </div>

  <div class="f400-footer">
    <div>Bu bəyannamə yalnız məlumat məqsədi daşıyır. Rəsmi Forma 400-ü e-taxes.gov.az vasitəsilə təqdim edin.</div>
    <div>Tərtib tarixi: ${new Date().toLocaleDateString('az-AZ')}</div>
  </div>
</div>`;
  }

  function renderStep() {
    if (step === 1) return stepSirket();
    if (step === 2) return stepSatis();
    if (step === 3) return stepAlis();
    if (step === 4) return stepYekun();
    return '';
  }

  function render(container) {
    container.innerHTML = `
<div class="bey-wizard">
  ${prog()}
  <div class="bey-body" id="bey-body-edv">${renderStep()}</div>
  <div class="bey-nav">
    ${step > 1 ? `<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>` : '<span></span>'}
    <div style="display:flex;gap:8px">
      ${step < 4
        ? `<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>`
        : `<button class="bey-btn bey-btn-sec" onclick="window.print()">🖨 Çap</button>
           <button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>`}
    </div>
  </div>
</div>`;

    container.querySelector('#bey-back')?.addEventListener('click', () => { step--; render(container); });
    container.querySelector('#bey-next')?.addEventListener('click', () => { if (saveStep()) { step++; render(container); } });
    container.querySelector('#bey-dl')?.addEventListener('click', e => download(e.currentTarget, container));

    // Live preview inputs step 2 & 3
    if (step === 2) bindLiveStep2(container);
    if (step === 3) bindLiveStep3(container);
  }

  function bindLiveStep2(container) {
    const inputs = ['ev-s18','ev-s0','ev-sazad'];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const s18   = +(document.getElementById('ev-s18')?.value||0);
        const s0    = +(document.getElementById('ev-s0')?.value||0);
        const sAzad = +(document.getElementById('ev-sazad')?.value||0);
        const umDov = s18+s0+sAzad;
        const illik = umDov*12;
        const cixis = s18*0.18;
        const limitCls = illik > EDV_LIMIT ? 'edv-warn-red' : illik > EDV_LIMIT*0.75 ? 'edv-warn-orange' : 'edv-warn-green';
        const ep = id => document.getElementById(id);
        if (ep('ep-umumi'))  ep('ep-umumi').textContent  = fmt(umDov);
        if (ep('ep-cixis'))  ep('ep-cixis').textContent  = fmt(cixis);
        if (ep('ep-illik')) {
          ep('ep-illik').textContent = fmt(illik) + ' / 200 000 ₼';
          const row = ep('ep-illik').closest('.edv-prev-row');
          if (row) row.className = `edv-prev-row ${limitCls}`;
        }
        // Update alış sub-label
        const sub = document.querySelector('#ev-s18 + span');
        if(sub) sub.textContent = 'ƏDV = ' + fmt(cixis);
      });
    });
  }

  function bindLiveStep3(container) {
    const inputs = ['ev-a18','ev-a0','ev-artiq','ev-duz'];
    inputs.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const s18   = +st.satislar18||0;
        const cixis = s18*0.18;
        const a18   = +(document.getElementById('ev-a18')?.value||0);
        const artiq = +(document.getElementById('ev-artiq')?.value||0);
        const duz   = +(document.getElementById('ev-duz')?.value||0);
        const giris = a18*0.18;
        const kredit = giris + artiq + duz;
        const xalis  = cixis - kredit;
        const ode    = Math.max(0, xalis);
        const art    = Math.max(0, -xalis);
        const ep = id => document.getElementById(id);
        if (ep('ep2-cixis'))  ep('ep2-cixis').textContent  = fmt(cixis);
        if (ep('ep2-giris'))  ep('ep2-giris').textContent  = fmt(kredit);
        if (ep('ep2-netice')) {
          ep('ep2-netice').textContent = fmt(ode>0?ode:art);
          const row = ep('ep2-netice').closest('.edv-prev-row');
          if (row) row.className = `edv-prev-row ${ode>0?'total':'net'}`;
        }
      });
    });
  }

  function saveStep() {
    if (step === 1) {
      st.voen        = val('ev-voen');
      st.ad          = val('ev-ad');
      st.vergiOrgani = val('ev-vorgan');
      st.ay          = +val('ev-ay') || 1;
      st.il          = +val('ev-il') || new Date().getFullYear();
      st.beyNov      = val('ev-nov');
      if (!st.voen) { alert('VÖEN daxil edin.'); return false; }
    }
    if (step === 2) {
      st.satislar18   = val('ev-s18');
      st.satislar0    = val('ev-s0');
      st.satislarAzad = val('ev-sazad');
      if (!st.satislar18 && !st.satislar0 && !st.satislarAzad) {
        alert('Ən azı bir satış növü daxil edin.'); return false;
      }
    }
    if (step === 3) {
      st.alislar18   = val('ev-a18');
      st.alislar0    = val('ev-a0');
      st.artiqOdenis = val('ev-artiq');
      st.duzeltme    = val('ev-duz');
    }
    return true;
  }

  async function download(btn, container) {
    if (!saveStep()) return;
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;
    try {
      const c = calcEDV();
      const res = await fetch('/api/beyanname/edv', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...st, calc: c }),
      });
      if (!res.ok) throw new Error('Server xətası');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `EDV_Forma400_${st.il}_${String(+st.ay).padStart(2,'0')}_${(st.ad||'hesabat').replace(/[^a-zA-Z0-9_]/g,'_')}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      btn.textContent = '✅ Yükləndi!';
      setTimeout(() => { btn.textContent = '⬇ Excel Yüklə'; btn.disabled = false; }, 2500);
    } catch (e) {
      alert('Xəta: ' + e.message);
      btn.textContent = '⬇ Excel Yüklə'; btn.disabled = false;
    }
  }

  return { init };
})();

// ═══════════════════════════════════════════════════════════════════════════
// BeyannameMenfeet — Mənfəət Vergisi Forma 101 Wizard  v2 (4 addım, tam)
// ═══════════════════════════════════════════════════════════════════════════
const BeyannameMenfeet = (() => {
  'use strict';

  let st = {}, step = 1;

  function init(container) {
    const now = new Date();
    const pr  = typeof Profil !== 'undefined' ? Profil.get() : {};
    st = {
      voen: pr.voen || '', ad: pr.ad || '', vergiOrgani: '',
      il: now.getFullYear() - 1,
      nov: pr.vergiNovu === 'bank' ? 'bank' : 'umumi',
      gelir: '', qeyriGelir: '',
      xcEmekHaqqi: '', xcMaterial: '', xcIcare: '', xcXidmet: '', xcFaiz: '', xcDiger: '',
      amortz: '', zererKecirme: '',
      cari: '', menbe: '', xarici: '',
    };
    step = 1;
    render(container);
  }

  const fmt = n => (!n || isNaN(n)) ? '0,00 ₼'
    : (+n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
  const val = id => { const el = document.getElementById(id); return el ? el.value : ''; };

  function calcMV() {
    const g  = +st.gelir       || 0;
    const qg = +st.qeyriGelir  || 0;
    // Xərclər
    const xEH = +st.xcEmekHaqqi || 0;
    const xM  = +st.xcMaterial  || 0;
    const xI  = +st.xcIcare     || 0;
    const xX  = +st.xcXidmet    || 0;
    const xF  = +st.xcFaiz      || 0;
    const xD  = +st.xcDiger     || 0;
    const xc  = xEH + xM + xI + xX + xF + xD;
    const am  = +st.amortz       || 0;
    const zk  = +st.zererKecirme || 0;
    const d   = st.nov === 'bank' ? 0.30 : 0.20;
    const umGelir = g + qg;
    const baza    = Math.max(0, umGelir - xc - am - zk);
    const hes     = baza * d;
    const cari    = +st.cari   || 0;
    const menbe   = +st.menbe  || 0;
    const xarici  = +st.xarici || 0;
    const kr      = cari + menbe + xarici;
    return {
      g, qg, umGelir, xc, am, zk, d, baza, hes, kr,
      xEH, xM, xI, xX, xF, xD, cari, menbe, xarici,
      odenilesek: Math.max(0, hes - kr),
      artiq:      Math.max(0, kr  - hes),
      zerer:      umGelir > 0 && baza === 0 && (umGelir - xc - am) < 0,
      effPct:     umGelir > 0 ? (hes / umGelir * 100).toFixed(1) : '0.0',
      xercRatio:  umGelir > 0 ? ((xc + am) / umGelir * 100).toFixed(1) : '0.0',
    };
  }

  function prog() {
    const steps = ['Şirkət', 'Gəlir & Xərclər', 'Kreditlər', 'Forma 101'];
    return `<div class="bey-progress">${steps.map((s, i) => `
      <div class="bey-step ${i+1===step?'active':''} ${i+1<step?'done':''}">
        <div class="bey-step-dot">${i+1<step?'✓':i+1}</div>
        <div class="bey-step-lbl">${s}</div>
      </div>${i<steps.length-1?'<div class="bey-step-line"></div>':''}`).join('')}
    </div>`;
  }

  // ── ADDIM 1 — Şirkət ────────────────────────────────────────────────────
  function stepSirket() {
    const now = new Date();
    const ilOptions = [now.getFullYear()-1, now.getFullYear()-2, now.getFullYear()-3].map(y =>
      `<option value="${y}" ${st.il == y ? 'selected' : ''}>${y}</option>`).join('');
    return `
<h3 class="bey-title">Şirkət məlumatları</h3>
<p class="bey-sub">Forma 101 — İllik Mənfəət Vergisi Bəyannaməsi. Son tarix: <strong>31 Mart</strong>.</p>
<div class="bey-grid2">
  <div class="bey-field">
    <label>VÖEN</label>
    <input id="mv-voen" class="bey-input" value="${st.voen}" placeholder="1234567890" maxlength="10">
  </div>
  <div class="bey-field">
    <label>Şirkət adı</label>
    <input id="mv-ad" class="bey-input" value="${st.ad}" placeholder="ABC MMC">
  </div>
  <div class="bey-field">
    <label>Hesabat ili</label>
    <select id="mv-il" class="bey-input">${ilOptions}</select>
  </div>
  <div class="bey-field">
    <label>Şirkət / Müəssisə növü</label>
    <select id="mv-nov" class="bey-input">
      <option value="umumi" ${st.nov==='umumi'?'selected':''}>MMC / ASC / SC / Kooperativ — 20%</option>
      <option value="bank"  ${st.nov==='bank' ?'selected':''}>Bank, kredit ittifaqı, sığorta — 30%</option>
    </select>
  </div>
  <div class="bey-field">
    <label>Vergi orqanı</label>
    <input id="mv-vorgan" class="bey-input" value="${st.vergiOrgani||''}" placeholder="Bakı Vergi Dairəsi №1">
  </div>
</div>
<div class="edv-info-box">
  <div class="edv-ib-title">📅 Mənfəət Vergisi Tarixləri</div>
  <div class="edv-ib-text">
    <strong>Rüblük avans:</strong> 15 mart, 15 iyun, 15 sentyabr, 15 dekabr<br>
    <strong>İllik bəyannamə:</strong> 31 mart (keçən il üçün)<br>
    <strong>Zərər keçirmə:</strong> Ardıcıl 5 il (VM m.130)
  </div>
</div>`;
  }

  // ── ADDIM 2 — Gəlir & Xərclər ──────────────────────────────────────────
  function stepGelir() {
    const c = calcMV();
    const amortzLink = typeof Amortizasiya !== 'undefined'
      ? `<button type="button" class="bey-link-btn" onclick="App.openToolPub('amortz')">📉 Amortizasiya alətini aç</button>` : '';
    return `
<h3 class="bey-title">Gəlir və xərclər — Bölmə I</h3>
<p class="bey-sub">Vergitutma bazası = (Əməliyyat gəliri + Qeyri-əməliyyat gəliri) − Xərclər − Amortizasiya − Keçirilmiş zərər</p>

<div class="mv-gelir-section">
  <div class="mv-section-title">📈 Gəlirlər</div>
  <div class="bey-grid2">
    <div class="bey-field">
      <label>Satışdan gəlir (AZN) <span class="bey-req">*</span></label>
      <input type="number" id="mv-gelir" class="bey-input mv-live" value="${st.gelir}" placeholder="0" min="0">
      <span class="bey-sub">Malların satışı, xidmət göstərilməsi</span>
    </div>
    <div class="bey-field">
      <label>Qeyri-əməliyyat gəlirləri (AZN)</label>
      <input type="number" id="mv-qgelir" class="bey-input mv-live" value="${st.qeyriGelir}" placeholder="0" min="0">
      <span class="bey-sub">Faiz, dividend, kirayə, aktiv satışından gəlir</span>
    </div>
  </div>
</div>

<div class="mv-gelir-section" style="margin-top:16px">
  <div class="mv-section-title">📉 Xərclər (VM m.108–118)</div>
  <div class="bey-grid2">
    <div class="bey-field">
      <label>Əmək haqqı xərcləri</label>
      <input type="number" id="mv-xeh" class="bey-input mv-live" value="${st.xcEmekHaqqi}" placeholder="0" min="0">
    </div>
    <div class="bey-field">
      <label>Material / mal dəyəri</label>
      <input type="number" id="mv-xm" class="bey-input mv-live" value="${st.xcMaterial}" placeholder="0" min="0">
    </div>
    <div class="bey-field">
      <label>İcarə xərcləri</label>
      <input type="number" id="mv-xi" class="bey-input mv-live" value="${st.xcIcare}" placeholder="0" min="0">
    </div>
    <div class="bey-field">
      <label>Xidmət alınması</label>
      <input type="number" id="mv-xx" class="bey-input mv-live" value="${st.xcXidmet}" placeholder="0" min="0">
    </div>
    <div class="bey-field">
      <label>Faiz xərcləri (VM m.109)</label>
      <input type="number" id="mv-xf" class="bey-input mv-live" value="${st.xcFaiz}" placeholder="0" min="0">
    </div>
    <div class="bey-field">
      <label>Digər xərclər</label>
      <input type="number" id="mv-xd" class="bey-input mv-live" value="${st.xcDiger}" placeholder="0" min="0">
    </div>
  </div>
</div>

<div class="mv-gelir-section" style="margin-top:16px">
  <div class="mv-section-title">🔧 Amortizasiya & Zərər Keçirmə (VM m.114, m.130)</div>
  <div class="bey-grid2">
    <div class="bey-field">
      <label>Amortizasiya xərcləri (AZN)</label>
      <input type="number" id="mv-amortz" class="bey-input mv-live" value="${st.amortz}" placeholder="0" min="0">
      <span class="bey-sub">${amortzLink}</span>
    </div>
    <div class="bey-field">
      <label>Əvvəlki illər zərəri (keçirilən) (AZN)</label>
      <input type="number" id="mv-zerer" class="bey-input mv-live" value="${st.zererKecirme}" placeholder="0" min="0">
      <span class="bey-sub">Max 5 il. Hər il cari ilin vergi bazasının 50%-indən çox olmaz.</span>
    </div>
  </div>
</div>

<div class="mv-baza-preview" id="mv-baza-prev">
  <div class="mv-bp-title">📊 Canlı Baza Hesablaması</div>
  <div class="mv-bp-row"><span>Ümumi gəlir</span><span id="mbp-gelir">${fmt(c.umGelir)}</span></div>
  <div class="mv-bp-row sub"><span>− Xərclər</span><span id="mbp-xc">${fmt(c.xc)}</span></div>
  <div class="mv-bp-row sub"><span>− Amortizasiya</span><span id="mbp-am">${fmt(c.am)}</span></div>
  ${+st.zererKecirme > 0 ? `<div class="mv-bp-row sub"><span>− Zərər keçirmə</span><span id="mbp-zk">${fmt(c.zk)}</span></div>` : '<div id="mbp-zk-row"></div>'}
  <div class="mv-bp-row baza"><span>Vergitutma bazası</span><span id="mbp-baza">${fmt(c.baza)}</span></div>
  <div class="mv-bp-row vergi"><span>Hesablanmış vergi (${(c.d*100).toFixed(0)}%)</span><span id="mbp-vergi">${fmt(c.hes)}</span></div>
  <div class="mv-bp-row eff"><span>Effektiv dərəcə (gəlirdən %)</span><span id="mbp-eff">${c.effPct}%</span></div>
</div>`;
  }

  // ── ADDIM 3 — Kreditlər ────────────────────────────────────────────────
  function stepKreditler() {
    const c = calcMV();
    const rubAvansBaza = c.hes / 4;
    return `
<h3 class="bey-title">Ödənilmiş kreditlər — Bölmə II</h3>
<p class="bey-sub">İl ərzində ödənilmiş avanslar və mənbədə tutulmalar hesablanmış vergidən çıxılır.</p>

<div class="bey-field">
  <label>🗓 Cari (avans) ödənişlər (AZN)</label>
  <input type="number" id="mv-cari" class="bey-input" value="${st.cari}" placeholder="0" min="0">
  <span class="bey-sub">Rüblük avans: mart, iyun, sentyabr, dekabr 15-ə qədər</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>🔄 Mənbədə tutulmuş vergi (AZN)</label>
  <input type="number" id="mv-menbe" class="bey-input" value="${st.menbe}" placeholder="0" min="0">
  <span class="bey-sub">Qeyri-rezidentlərə ödənişlərdən tutulmuş vergi (VM m.125)</span>
</div>
<div class="bey-field" style="margin-top:14px">
  <label>🌐 Xaricdə ödənilmiş vergi (AZN)</label>
  <input type="number" id="mv-xarici" class="bey-input" value="${st.xarici}" placeholder="0" min="0">
  <span class="bey-sub">Beynəlxalq müqavilə əsasında xaricdə ödənilmiş vergi (VM m.108)</span>
</div>

${c.hes > 0 ? `
<div class="mv-avans-box" style="margin-top:20px">
  <div class="mv-section-title">📅 Növbəti il üçün tövsiyə olunan rüblük avanslar</div>
  <p style="font-size:12px;color:var(--text3);margin:0 0 12px">Cari il bəyannaməsi məbləğinə əsaslanan (${fmt(c.hes)} ÷ 4)</p>
  <div class="mv-avans-grid">
    <div class="mv-avans-item"><span class="mv-avans-date">15 Mart</span><span class="mv-avans-amt">${fmt(rubAvansBaza)}</span></div>
    <div class="mv-avans-item"><span class="mv-avans-date">15 İyun</span><span class="mv-avans-amt">${fmt(rubAvansBaza)}</span></div>
    <div class="mv-avans-item"><span class="mv-avans-date">15 Sentyabr</span><span class="mv-avans-amt">${fmt(rubAvansBaza)}</span></div>
    <div class="mv-avans-item"><span class="mv-avans-date">15 Dekabr</span><span class="mv-avans-amt">${fmt(rubAvansBaza)}</span></div>
  </div>
  <div style="font-size:11px;color:var(--text3);margin-top:8px">Cəmi illik avans: ${fmt(c.hes)} — Bu hesablandı, ödənilmədi.</div>
</div>` : ''}`;
  }

  // ── ADDIM 4 — Forma 101 Yekun ───────────────────────────────────────────
  function stepYekun() {
    const c = calcMV();
    const dPct = (c.d * 100).toFixed(0);
    return `
<h3 class="bey-title">Forma 101 — Mənfəət Vergisi Yekunu</h3>

${c.zerer ? `<div class="edv-warn-box orange" style="margin-bottom:16px">
  ⚠️ Cari ildə zərər var (${fmt(Math.abs(c.umGelir - c.xc - c.am))}). Bu məbləğ növbəti <strong>5 ildə</strong> vergi bazasından çıxıla bilər (VM m.130).
</div>` : ''}

<div class="mv-forma101">
  <div class="f400-header">
    <div class="f400-title">Mənfəət Vergisi Bəyannaməsi — Forma 101</div>
    <div class="f400-meta">
      <span>${st.ad}</span>
      <span>VÖEN: ${st.voen}</span>
      <span>${st.il}-ci il</span>
      <span>${st.nov === 'bank' ? 'Bank/Sığorta — 30%' : 'MMC/ASC — 20%'}</span>
    </div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə I — Gəlirlər</div>
    <div class="f400-row"><span class="f400-code">010</span><span class="f400-lbl">Satışdan gəlir</span><span class="f400-val">${fmt(c.g)}</span></div>
    ${c.qg > 0 ? `<div class="f400-row"><span class="f400-code">020</span><span class="f400-lbl">Qeyri-əməliyyat gəlirləri</span><span class="f400-val">${fmt(c.qg)}</span></div>` : ''}
    <div class="f400-row total"><span class="f400-code">030</span><span class="f400-lbl">Ümumi gəlir</span><span class="f400-val">${fmt(c.umGelir)}</span></div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə II — Xərclər</div>
    ${c.xEH > 0 ? `<div class="f400-row"><span class="f400-code">100</span><span class="f400-lbl">Əmək haqqı xərcləri</span><span class="f400-val">${fmt(c.xEH)}</span></div>` : ''}
    ${c.xM  > 0 ? `<div class="f400-row"><span class="f400-code">110</span><span class="f400-lbl">Material / mal dəyəri</span><span class="f400-val">${fmt(c.xM)}</span></div>` : ''}
    ${c.xI  > 0 ? `<div class="f400-row"><span class="f400-code">120</span><span class="f400-lbl">İcarə xərcləri</span><span class="f400-val">${fmt(c.xI)}</span></div>` : ''}
    ${c.xX  > 0 ? `<div class="f400-row"><span class="f400-code">125</span><span class="f400-lbl">Xidmət alınması</span><span class="f400-val">${fmt(c.xX)}</span></div>` : ''}
    ${c.xF  > 0 ? `<div class="f400-row"><span class="f400-code">130</span><span class="f400-lbl">Faiz xərcləri</span><span class="f400-val">${fmt(c.xF)}</span></div>` : ''}
    ${c.xD  > 0 ? `<div class="f400-row"><span class="f400-code">140</span><span class="f400-lbl">Digər xərclər</span><span class="f400-val">${fmt(c.xD)}</span></div>` : ''}
    ${c.am  > 0 ? `<div class="f400-row"><span class="f400-code">150</span><span class="f400-lbl">Amortizasiya xərcləri (VM m.114)</span><span class="f400-val">${fmt(c.am)}</span></div>` : ''}
    ${c.zk  > 0 ? `<div class="f400-row"><span class="f400-code">155</span><span class="f400-lbl">Keçirilmiş zərər (VM m.130)</span><span class="f400-val">${fmt(c.zk)}</span></div>` : ''}
    <div class="f400-row total"><span class="f400-code">160</span><span class="f400-lbl">Cəmi xərclər</span><span class="f400-val">${fmt(c.xc + c.am + c.zk)}</span></div>
  </div>

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə III — Vergitutma Bazası və Vergi</div>
    <div class="f400-row baza-row"><span class="f400-code">200</span><span class="f400-lbl">Vergitutma bazası (030 − 160)</span><span class="f400-val f400-bold">${fmt(c.baza)}</span></div>
    <div class="f400-row"><span class="f400-code">210</span><span class="f400-lbl">Vergi dərəcəsi</span><span class="f400-val">${dPct}%</span></div>
    <div class="f400-row red"><span class="f400-code">220</span><span class="f400-lbl">Hesablanmış vergi (200 × ${dPct}%)</span><span class="f400-val f400-bold">${fmt(c.hes)}</span></div>
  </div>

  ${c.kr > 0 ? `
  <div class="f400-section">
    <div class="f400-sec-title">Bölmə IV — Kreditlər</div>
    ${c.cari  > 0 ? `<div class="f400-row green"><span class="f400-code">300</span><span class="f400-lbl">Avans ödənişlər</span><span class="f400-val">− ${fmt(c.cari)}</span></div>` : ''}
    ${c.menbe > 0 ? `<div class="f400-row green"><span class="f400-code">310</span><span class="f400-lbl">Mənbədə tutulmuş</span><span class="f400-val">− ${fmt(c.menbe)}</span></div>` : ''}
    ${c.xarici> 0 ? `<div class="f400-row green"><span class="f400-code">320</span><span class="f400-lbl">Xaricdə ödənilmiş</span><span class="f400-val">− ${fmt(c.xarici)}</span></div>` : ''}
    <div class="f400-row total"><span class="f400-code">330</span><span class="f400-lbl">Cəmi kreditlər</span><span class="f400-val">${fmt(c.kr)}</span></div>
  </div>` : ''}

  <div class="f400-section">
    <div class="f400-sec-title">Bölmə V — Nəticə</div>
    ${c.odenilesek > 0
      ? `<div class="f400-row net-pay"><span class="f400-code">400</span><span class="f400-lbl">Ödəniləcək vergi (220 − 330)</span><span class="f400-val f400-bold">${fmt(c.odenilesek)}</span></div>
         <div class="f400-row"><span class="f400-code">410</span><span class="f400-lbl">Son ödəmə tarixi</span><span class="f400-val">31 mart ${+st.il + 1}</span></div>`
      : `<div class="f400-row net-refund"><span class="f400-code">400</span><span class="f400-lbl">Artıq ödəniş (geri qaytarılır)</span><span class="f400-val f400-bold">${fmt(c.artiq)}</span></div>`
    }
  </div>

  <div class="mv-analytics">
    <div class="mv-an-item"><span class="mv-an-lbl">Effektiv vergi dərəcəsi</span><span class="mv-an-val">${c.effPct}%</span></div>
    <div class="mv-an-item"><span class="mv-an-lbl">Xərc / Gəlir nisbəti</span><span class="mv-an-val">${c.xercRatio}%</span></div>
    <div class="mv-an-item"><span class="mv-an-lbl">Ödənilmiş kreditlər</span><span class="mv-an-val">${fmt(c.kr)}</span></div>
  </div>

  <div class="f400-footer">
    <div>Bu bəyannamə yalnız məlumat məqsədi daşıyır. Rəsmi Forma 101-i e-taxes.gov.az vasitəsilə təqdim edin.</div>
    <div>Tərtib tarixi: ${new Date().toLocaleDateString('az-AZ')}</div>
  </div>
</div>`;
  }

  function renderStep() {
    if (step === 1) return stepSirket();
    if (step === 2) return stepGelir();
    if (step === 3) return stepKreditler();
    if (step === 4) return stepYekun();
    return '';
  }

  function render(container) {
    container.innerHTML = `
<div class="bey-wizard">
  ${prog()}
  <div class="bey-body">${renderStep()}</div>
  <div class="bey-nav">
    ${step > 1 ? `<button class="bey-btn bey-btn-back" id="bey-back">← Geri</button>` : '<span></span>'}
    <div style="display:flex;gap:8px">
      ${step < 4
        ? `<button class="bey-btn bey-btn-next" id="bey-next">İrəli →</button>`
        : `<button class="bey-btn bey-btn-sec" onclick="window.print()">🖨 Çap</button>
           <button class="bey-btn bey-btn-dl" id="bey-dl">⬇ Excel Yüklə</button>`}
    </div>
  </div>
</div>`;

    container.querySelector('#bey-back')?.addEventListener('click', () => { step--; render(container); });
    container.querySelector('#bey-next')?.addEventListener('click', () => { if (saveStep()) { step++; render(container); } });
    container.querySelector('#bey-dl')?.addEventListener('click', e => download(e.currentTarget, container));
    if (step === 2) bindLiveStep2(container);
  }

  function bindLiveStep2(container) {
    const IDS = ['mv-gelir','mv-qgelir','mv-xeh','mv-xm','mv-xi','mv-xx','mv-xf','mv-xd','mv-amortz','mv-zerer'];
    IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const g  = +(document.getElementById('mv-gelir')?.value||0);
        const qg = +(document.getElementById('mv-qgelir')?.value||0);
        const xEH= +(document.getElementById('mv-xeh')?.value||0);
        const xM = +(document.getElementById('mv-xm')?.value||0);
        const xI = +(document.getElementById('mv-xi')?.value||0);
        const xX = +(document.getElementById('mv-xx')?.value||0);
        const xF = +(document.getElementById('mv-xf')?.value||0);
        const xD = +(document.getElementById('mv-xd')?.value||0);
        const am = +(document.getElementById('mv-amortz')?.value||0);
        const zk = +(document.getElementById('mv-zerer')?.value||0);
        const d  = st.nov === 'bank' ? 0.30 : 0.20;
        const xc  = xEH+xM+xI+xX+xF+xD;
        const umG = g+qg;
        const baza = Math.max(0, umG - xc - am - zk);
        const hes  = baza * d;
        const effPct = umG > 0 ? (hes/umG*100).toFixed(1) : '0.0';
        const ep = id => document.getElementById(id);
        if(ep('mbp-gelir')) ep('mbp-gelir').textContent = fmt(umG);
        if(ep('mbp-xc'))    ep('mbp-xc').textContent    = fmt(xc);
        if(ep('mbp-am'))    ep('mbp-am').textContent     = fmt(am);
        if(ep('mbp-baza'))  ep('mbp-baza').textContent   = fmt(baza);
        if(ep('mbp-vergi')) ep('mbp-vergi').textContent  = fmt(hes);
        if(ep('mbp-eff'))   ep('mbp-eff').textContent    = effPct + '%';
        const zkRow = ep('mbp-zk-row');
        if (zkRow && zk > 0) {
          zkRow.outerHTML = `<div class="mv-bp-row sub"><span>− Zərər keçirmə</span><span id="mbp-zk">${fmt(zk)}</span></div>`;
        }
      });
    });
  }

  function saveStep() {
    if (step === 1) {
      st.voen        = val('mv-voen');
      st.ad          = val('mv-ad');
      st.il          = +val('mv-il') || new Date().getFullYear() - 1;
      st.nov         = val('mv-nov') || 'umumi';
      st.vergiOrgani = val('mv-vorgan');
      if (!st.voen) { alert('VÖEN daxil edin.'); return false; }
    }
    if (step === 2) {
      st.gelir        = val('mv-gelir');
      st.qeyriGelir   = val('mv-qgelir');
      st.xcEmekHaqqi  = val('mv-xeh');
      st.xcMaterial   = val('mv-xm');
      st.xcIcare      = val('mv-xi');
      st.xcXidmet     = val('mv-xx');
      st.xcFaiz       = val('mv-xf');
      st.xcDiger      = val('mv-xd');
      st.amortz       = val('mv-amortz');
      st.zererKecirme = val('mv-zerer');
      if (!st.gelir) { alert('Ümumi gəliri daxil edin.'); return false; }
    }
    if (step === 3) {
      st.cari  = val('mv-cari');
      st.menbe = val('mv-menbe');
      st.xarici= val('mv-xarici');
    }
    return true;
  }

  async function download(btn, container) {
    if (!saveStep()) return;
    btn.textContent = '⏳ Hazırlanır...';
    btn.disabled = true;
    try {
      const c = calcMV();
      const res = await fetch('/api/beyanname/menfeet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...st, calc: c }),
      });
      if (!res.ok) throw new Error('Server xətası');
      const blob = await res.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href     = url;
      a.download = `MenfeetVergisi_Forma101_${st.il}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      btn.textContent = '✅ Yükləndi!';
      setTimeout(() => { btn.textContent = '⬇ Excel Yüklə'; btn.disabled = false; }, 2500);
    } catch (e) {
      alert('Xəta: ' + e.message);
      btn.textContent = '⬇ Excel Yüklə'; btn.disabled = false;
    }
  }

  return { init };
})();
