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
      il: 2025,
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
            <option value="2025" ${state.il == 2025 ? 'selected' : ''}>2025</option>
            <option value="2024" ${state.il == 2024 ? 'selected' : ''}>2024</option>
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
      state.il = +val('b-il') || 2025;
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
    } catch (e) {
      alert('Xəta: ' + e.message);
    } finally {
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
