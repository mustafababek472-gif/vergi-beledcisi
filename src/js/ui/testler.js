'use strict';

const TESTLER_DATA = {
  'gelir': [
    {
      sual: 'Azər özəl sektorda işləyir, brüt maaşı 3000 AZN, əsas iş yeridir. Aylıq gəlir vergisi nə qədərdir?',
      secimler: ['90 AZN', '105 AZN', '75 AZN', '120 AZN'],
      dogru: 1,
      izah: 'Baza = 3000 − 200 (standart güzəşt) = 2800 AZN\n• 0–2500: 2500 × 3% = 75 AZN\n• 2501–2800: 300 × 10% = 30 AZN\nGV = 75 + 30 = <strong>105 AZN</strong>'
    },
    {
      sual: 'Leyla 1500 AZN brüt maaş alır (özəl, əsas iş). Aylıq DSMF işçi payı nə qədərdir?',
      secimler: ['45 AZN', '136 AZN', '150 AZN', '93 AZN'],
      dogru: 1,
      izah: 'DSMF hesabı (Rejim A):\n• İlk 200 × 3% = 6 AZN\n• 200–1500: 1300 × 10% = 130 AZN\nDSMF = 6 + 130 = <strong>136 AZN</strong>'
    },
    {
      sual: 'Fiziki şəxs öz mülkünü fiziki şəxsə aylıq 800 AZN-ə icarəyə verir. Aylıq vergi nə qədərdir?',
      secimler: ['56 AZN', '80 AZN', '112 AZN', '64 AZN'],
      dogru: 1,
      izah: 'Yaşayış mülkü + fiziki icarəçi → <strong>10%</strong>\n800 × 10% = <strong>80 AZN</strong>\nBəyannamə: ildə bir, 31 mart.'
    },
    {
      sual: 'Rəşad 5000 AZN dividend alır. Vergisi nə qədərdir?',
      secimler: ['250 AZN', '700 AZN', '500 AZN', '1000 AZN'],
      dogru: 0,
      izah: 'Dividend vergisi: <strong>5%</strong> (VM m.123, 2024-dən endirildi)\n5000 × 5% = <strong>250 AZN</strong>\nMənbədə tutulur — əlavə bəyannamə lazım deyil.'
    }
  ],
  'sv': [
    {
      sual: 'Fərdi sahibkar aylıq 15 000 AZN dövriyyə edir (POS yoxdur). Aylıq sadələşdirilmiş vergi nə qədərdir?',
      secimler: ['300 AZN', '200 AZN', '150 AZN', '450 AZN'],
      dogru: 0,
      izah: 'SV = dövriyyə × 2%\n15 000 × 2% = <strong>300 AZN/ay</strong> (VM m.220.1)'
    },
    {
      sual: 'Sahibkarın illik dövriyyəsi 120 000 AZN-dir. ƏDV qeydiyyatı öhdəliyi yaranırmı?',
      secimler: ['Bəli, 100 000 həddi keçib', 'Xeyr, 200 000 həddi keçməyib', 'Bəli, 120 000 artıqdır', 'Birinci ildən qeydiyyat lazımdır'],
      dogru: 1,
      izah: 'ƏDV qeydiyyatı <strong>200 000 AZN</strong>-dən artıq dövriyyədə məcburidir (VM m.155).\n120 000 < 200 000 → ƏDV yoxdur.'
    },
    {
      sual: 'SV bəyannaməsi neçə ayda bir verilir?',
      secimler: ['Aylıq', 'Rüblük', 'Yarımillik', 'İllik'],
      dogru: 1,
      izah: 'SV bəyannaməsi <strong>rüblük</strong> verilir — hər rübün bitməsindən sonrakı ayın 20-nə qədər (VM m.220.6).'
    },
    {
      sual: 'İctimai iaşə fəaliyyəti ilə məşğul olan sahibkarın aylıq dövriyyəsi 250 000 AZN-dir. Vergi dərəcəsi nədir?',
      secimler: ['2%', '4%', '6%', '8%'],
      dogru: 3,
      izah: 'İaşə: aylıq dövriyyə <strong>200 000 AZN-i keçdikdə</strong> dərəcə 2%-dən <strong>8%-ə</strong> qalxır (VM m.220.1-1).'
    }
  ],
  'aksiz': [
    {
      sual: '2018-ci il benzin avtomobil, 2000 sm³. 2026-da aksiz vergisi nə qədərdir?',
      secimler: ['240 AZN', '360 AZN', '480 AZN', '200 AZN'],
      dogru: 1,
      izah: '2026 − 2018 = 8 il ≥ 7 il → yaş əmsalı <strong>×1.5</strong>\n2000 sm³ → dərəcə 0.12 AZN/sm³\n2000 × 0.12 × 1.5 = <strong>360 AZN</strong>'
    },
    {
      sual: 'Elektrik avtomobil üçün aksiz vergisi nə qədərdir?',
      secimler: ['Mühərrik həcminə görə', '0 AZN — tam azaddır', 'CIF × 5%', '50 AZN sabit'],
      dogru: 1,
      izah: 'Elektrik avtomobillər aksiz, gömrük rüsumu və ƏDV-dən <strong>TAM azaddır</strong> (VM m.191.1).'
    },
    {
      sual: '1000 sm³ benzin avtomobil, 2022-ci il, CIF 20 000 AZN. Gömrük rüsumu nə qədərdir?',
      secimler: ['1 500 AZN', '3 000 AZN', '2 000 AZN', '4 000 AZN'],
      dogru: 1,
      izah: 'Gömrük rüsumu = CIF × 15%\n20 000 × 15% = <strong>3 000 AZN</strong>\n(Aksiz bundan ayrı hesablanır.)'
    },
    {
      sual: '2015-ci il dizel, 2500 sm³. Yaş əmsalı nədir?',
      secimler: ['×1.0', '×1.5', '×2.0', '×1.2'],
      dogru: 2,
      izah: '2026 − 2015 = 11 il ≥ 7 il.\nDizel avtomobillər üçün 7+ il → <strong>×2.0</strong> yaş əmsalı (VM cədvəl).'
    }
  ],
  'yol': [
    {
      sual: '1600 sm³ minik avtomobil üçün aylıq yol vergisi nə qədərdir?',
      secimler: ['1 AZN', '1.5 AZN', '2 AZN', '3 AZN'],
      dogru: 0,
      izah: '≤ 2000 sm³ → <strong>1 AZN/ay</strong>\nİllik: 12 AZN (VM m.205)'
    },
    {
      sual: '5 ton yük maşını üçün aylıq yol vergisi nə qədərdir?',
      secimler: ['5 AZN', '7.5 AZN', '10 AZN', '15 AZN'],
      dogru: 2,
      izah: 'Yük maşını: ton × 2 AZN/ay\n5 × 2 = <strong>10 AZN/ay</strong> (illik: 120 AZN)'
    },
    {
      sual: '20 oturacaqlı avtobus üçün aylıq yol vergisi nə qədərdir?',
      secimler: ['20 AZN', '30 AZN', '40 AZN', '25 AZN'],
      dogru: 1,
      izah: 'Avtobus: oturacaq × 1.5 AZN/ay\n20 × 1.5 = <strong>30 AZN/ay</strong> (VM m.205)'
    },
    {
      sual: 'Elektrik avtomobil yol vergisi ödəyirmi?',
      secimler: ['Bəli, 1 AZN/ay', 'Xeyr, tam azaddır', 'Bəli, sm³-ə görə', 'Bəli, 0.5 AZN/ay'],
      dogru: 1,
      izah: 'Elektrik nəqliyyat vasitələri yol vergisindən <strong>TAM azaddır</strong>.'
    }
  ],
  'torpaq': [
    {
      sual: 'Bakıda 300 m² sənaye torpağı. İllik torpaq vergisi nə qədərdir?',
      secimler: ['12 AZN', '18 AZN', '15 AZN', '30 AZN'],
      dogru: 1,
      izah: 'Bakı, sənaye: 0.06 AZN/m²/il\n300 × 0.06 = <strong>18 AZN/il</strong>\n(I: 9 AZN — 15 Avqust · II: 9 AZN — 15 Noyabr)'
    },
    {
      sual: 'Kənd təsərrüfatı torpağına neçə faiz güzəşt tətbiq edilir?',
      secimler: ['Güzəşt yoxdur', '25%', '50%', '75%'],
      dogru: 2,
      izah: 'KT torpağı üçün <strong>50% güzəşt</strong> tətbiq edilir (VM m.207).'
    },
    {
      sual: 'Torpaq vergisi il ərzində neçə dəfə ödənilir?',
      secimler: ['1 dəfə (31 mart)', '2 dəfə (avqust+noyabr)', '4 dəfə (rüblük)', 'Aylıq'],
      dogru: 1,
      izah: 'Torpaq vergisi ildə <strong>2 dəfə</strong>:\n• I ödəniş: 15 Avqust\n• II ödəniş: 15 Noyabr (VM m.208)'
    }
  ],
  'emlak-illik': [
    {
      sual: 'Bakı mərkəzindəki 80 m² mənzil (zona ×1.5). İllik əmlak vergisi nə qədərdir?',
      secimler: ['20 AZN', '30 AZN', '24 AZN', '42 AZN'],
      dogru: 1,
      izah: 'Mənzil Bakı: 0.4 AZN/m² × 1.5 (mərkəz) = 0.6 AZN/m²\nİlk 30 m² vergisiz → vergiyə cəlb: 80−30 = 50 m²\n50 × 0.6 = <strong>30 AZN/il</strong>'
    },
    {
      sual: 'Fiziki şəxsin mənzilinin neçə m²-i vergidən azaddır?',
      secimler: ['20 m²', '25 m²', '30 m²', '50 m²'],
      dogru: 2,
      izah: 'Yaşayış əmlakının ilk <strong>30 m²</strong> vergidən azaddır (VM m.199.4).'
    },
    {
      sual: 'Əmlak vergisi neçə dəfə ödənilir?',
      secimler: ['1 dəfə (mart)', '2 dəfə (avqust+noyabr)', 'Aylıq', 'Rüblük'],
      dogru: 1,
      izah: 'Əmlak vergisi ildə <strong>2 dəfə</strong>:\n• 15 Avqust\n• 15 Noyabr (VM m.200)'
    }
  ],
  'emlak-satis': [
    {
      sual: '3 il yaşayış qeydiyyatı olan mənzili satan fiziki şəxs vergi ödəyirmi?',
      secimler: ['Bəli, 14%', 'Xeyr, tam azaddır', 'Bəli, 10%', 'Bəli, sahəyə görə'],
      dogru: 1,
      izah: '3 il <strong>yaşayış qeydiyyatı</strong> şərtini yerinə yetirənlər üçün satış vergisi YOXdur (VM m.102.1.22).\nDiqqət: mülkiyyət yox, yaşayış qeydiyyatı müddəti sayılır!'
    },
    {
      sual: '2 ildir sahib olduğu evi satan Elçinin yaşayış qeydiyyatı 1 ildir. Vergi ödəyirmi?',
      secimler: ['Xeyr, 2 il yetərlidir', 'Bəli, sahəyə görə vergi tutulur', 'Xeyr, 1 il kifayətdir', 'Bəli, 14% ödəyir'],
      dogru: 1,
      izah: 'Şərt: <strong>yaşayış QEYDİYYATI</strong> 3 il olmalıdır.\nElçinin qeydiyyatı 1 il → şərt yerinə yetirilmir → <strong>sahəyə görə vergi tutulur</strong>.'
    },
    {
      sual: 'Qeyri-yaşayış (ofis) satışında vergi necə hesablanır?',
      secimler: ['Satış məbləğinin 10%-i', 'Satış məbləğinin 14%-i', 'Sahəyə görə (AZN/m²)', 'Vergi tutulmur'],
      dogru: 2,
      izah: 'Qeyri-yaşayış əmlakı satışında vergi <strong>sahəyə görə</strong> hesablanır:\n• Bakı: müəyyən dərəcə AZN/m²\n(VM m.100-102 — sahə × tarif)'
    }
  ],
  'sabit': [
    {
      sual: 'Sabit məbləğ vergisi rejimindən bəyannamə tələb olunurmu?',
      secimler: ['Bəli, rüblük', 'Xeyr, bəyannamə yoxdur', 'Bəli, illik', 'Bəli, aylıq'],
      dogru: 1,
      izah: 'Sabit məbləğ vergisinin ən böyük üstünlüyü: <strong>bəyannamə tələb olunmur</strong>.\nSahibkar hər ay sabit məbləği ödəyir (VM m.218.4).'
    },
    {
      sual: 'Sabit məbləğ vergisi ödəyəninə əlavə hansı ödənişlər də tətbiq olunur?',
      secimler: ['Yalnız vergi', 'Vergi + DSMF + İTS', 'Vergi + ƏDV', 'Vergi + aksiz'],
      dogru: 1,
      izah: 'Sabit vergidən əlavə:\n• <strong>DSMF</strong> (sosial sığorta) — aylıq sabit\n• <strong>İTS</strong> (işsizlik sığortası) — aylıq sabit\n(DSMF Qanunu + VM m.218)'
    },
    {
      sual: 'Taksi fəaliyyəti ilə məşğul olan şəxs hansı vergi rejiminə daxil ola bilər?',
      secimler: ['Yalnız ümumi rejim', 'Yalnız SV rejimi', 'Sabit məbləğ vergisi rejimi', 'ƏDV qeydiyyatı məcburidir'],
      dogru: 2,
      izah: 'Müəyyən fəaliyyət növləri (taksi, bərbər, tikişçi və s.) <strong>Sabit Məbləğ Vergisi</strong> rejiminə daxil ola bilər — ən sadə vergi rejimi (VM m.218.4-cədvəl).'
    }
  ]
};

const Testler = (() => {

  function init(taxId, container) {
    const tests = TESTLER_DATA[taxId] || [];
    renderAll(taxId, tests, container);
  }

  function renderAll(taxId, tests, container) {
    const hasTests = tests.length > 0;
    container.innerHTML = `
      <div class="tst-wrap">
        <div class="tst-header">
          <div class="tst-header-left">
            <h3>🧪 Bilik yoxlaması</h3>
            <p>Cavabı seçin, izahatı görün</p>
          </div>
          <div class="tst-header-right">
            ${hasTests ? `<div class="tst-score" id="tst-score">
              <span class="tst-score-num" id="tst-num">0</span>
              <span class="tst-score-sep">/</span>
              <span>${tests.length}</span>
              <span class="tst-score-lbl">düzgün</span>
            </div>` : ''}
            <button class="tst-ai-btn" id="tst-ai-btn" title="AI ilə yeni testlər yarat">
              <span class="tst-ai-icon">✨</span>
              <span class="tst-ai-lbl">AI ilə yeni test</span>
            </button>
          </div>
        </div>
        <div class="tst-list" id="tst-list">
          ${hasTests
            ? tests.map((t, i) => renderCard(taxId, t, i)).join('')
            : `<div class="coming-soon" style="padding:48px 0"><div class="cs-icon">🧪</div><h3>Bu vergi üçün testlər hazırlanır</h3><p>AI düyməsindən yeni test yarada bilərsiniz.</p></div>`}
        </div>
      </div>`;

    if (hasTests) bindEvents(container, taxId, tests);
    bindAiBtn(container, taxId);
  }

  function bindAiBtn(container, taxId) {
    const btn = container.querySelector('#tst-ai-btn');
    if (!btn) return;

    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.innerHTML = `<span class="tst-ai-icon tst-ai-spin">⏳</span><span class="tst-ai-lbl">Hazırlanır...</span>`;

      try {
        const res = await fetch('/api/testler/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ taxId, count: 4 })
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Server xətası');
        if (!Array.isArray(data.tests) || !data.tests.length) throw new Error('Testlər alınmadı');

        renderAll(taxId, data.tests, container);

      } catch (e) {
        btn.disabled = false;
        btn.innerHTML = `<span class="tst-ai-icon">✨</span><span class="tst-ai-lbl">AI ilə yeni test</span>`;
        const list = container.querySelector('#tst-list');
        if (list) {
          const err = document.createElement('div');
          err.className = 'tst-ai-error';
          err.textContent = '⚠️ ' + e.message;
          list.prepend(err);
          setTimeout(() => err.remove(), 4000);
        }
      }
    });
  }

  function renderCard(taxId, t, i) {
    const id = `tst-${taxId}-${i}`;
    return `
      <div class="tst-card" id="${id}">
        <div class="tst-qnum">Sual ${i + 1} / ${TESTLER_DATA[taxId].length}</div>
        <div class="tst-sual">${t.sual}</div>
        <div class="tst-opts">
          ${t.secimler.map((s, j) => `
            <button class="tst-opt" data-card="${id}" data-qi="${i}" data-si="${j}" data-dogru="${t.dogru}">
              <span class="tst-opt-ltr">${String.fromCharCode(65 + j)}</span>
              <span>${s}</span>
            </button>`).join('')}
        </div>
        <div class="tst-izah" id="${id}-izah" style="display:none">
          ${t.izah.replace(/\n/g, '<br>')}
        </div>
      </div>`;
  }

  function bindEvents(container, taxId, tests) {
    let score = 0;
    const answered = new Set();
    const total = tests.length;

    container.querySelectorAll('.tst-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = +btn.dataset.qi;
        if (answered.has(qi)) return;
        answered.add(qi);

        const cardId = btn.dataset.card;
        const selected = +btn.dataset.si;
        const dogru = +btn.dataset.dogru;
        const card = document.getElementById(cardId);
        const izah = document.getElementById(`${cardId}-izah`);
        const correct = selected === dogru;

        card.querySelectorAll('.tst-opt').forEach((b, j) => {
          b.disabled = true;
          if (j === dogru) b.classList.add('tst-dogru');
          else if (j === selected) b.classList.add('tst-yanlish');
        });

        if (correct) score++;
        const numEl = container.querySelector('#tst-num');
        if (numEl) numEl.textContent = score;

        izah.style.display = '';
        izah.classList.add(correct ? 'tst-izah-ok' : 'tst-izah-err');

        const scoreEl = container.querySelector('#tst-score');
        if (scoreEl && answered.size === total) {
          scoreEl.classList.add(score === total ? 'tst-perfect' : score >= total * 0.6 ? 'tst-good' : 'tst-retry');
        }
      });
    });
  }

  return { init };
})();
