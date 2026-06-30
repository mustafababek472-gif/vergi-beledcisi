'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Vergi Təqvimi — 2026 ödəmə son tarixləri
// ═══════════════════════════════════════════════════════════════════════════
const VergiTeqvimi = (() => {

  // Bütün vergi ödəmə öhdəlikləri (VM 2026)
  function getEvents(il) {
    il = il || new Date().getFullYear();
    const ev = [];

    // ── ƏDV (Forma 400) — hər ay 20-si ───────────────────────────────────
    for (let m = 1; m <= 12; m++) {
      // ƏDV ötən ayın hesabı, bu ayın 20-nə qədər
      const reportAy = m === 1 ? 12 : m - 1;
      const reportIl = m === 1 ? il - 1 : il;
      ev.push({
        tarix: new Date(il, m - 1, 20),
        nov: 'edv',
        emoji: '🧾',
        ad: `ƏDV Forma 400`,
        izah: `${ayAd(reportAy)} ${reportIl} ayı üzrə ƏDV bəyannaməsi və ödəmə`,
        renk: 'blue',
        madde: 'VM m.168',
      });
    }

    // ── Sadələşdirilmiş vergi (SV) — rüblük, rübdən sonrakı ay 20-si ──────
    [[3,1],[6,2],[9,3],[12,4]].forEach(([mon, rub]) => {
      ev.push({
        tarix: new Date(il, mon, 20),  // April 20, July 20, Oct 20, Jan 20
        nov: 'sv',
        emoji: '🛒',
        ad: `SV — ${rub}-ci rüb hesabatı`,
        izah: `${rub}-ci rüb sadələşdirilmiş vergi bəyannaməsi (VM m.221.3)`,
        renk: 'purple',
        madde: 'VM m.221',
      });
    });

    // ── Gəlir vergisi (GV) illik — mart 31 ────────────────────────────────
    ev.push({
      tarix: new Date(il, 2, 31),
      nov: 'gelir',
      emoji: '💼',
      ad: `GV İllik Bəyannamə — Forma 100`,
      izah: `${il - 1}-ci il üzrə fiziki şəxsin gəlir vergisi bəyannaməsi`,
      renk: 'green',
      madde: 'VM m.150',
    });

    // ── Mənfəət vergisi (MV) illik — mart 31 ──────────────────────────────
    ev.push({
      tarix: new Date(il, 2, 31),
      nov: 'menfeet',
      emoji: '🏢',
      ad: `Mənfəət Vergisi — Forma 101`,
      izah: `${il - 1}-ci il üzrə hüquqi şəxsin mənfəət vergisi bəyannaməsi`,
      renk: 'green',
      madde: 'VM m.150',
    });

    // ── Mənfəət vergisi rüblük cari ödənişlər ─────────────────────────────
    [
      { mon: 2, day: 15, rub: 'I rüb'   },
      { mon: 5, day: 15, rub: 'II rüb'  },
      { mon: 8, day: 15, rub: 'III rüb' },
      { mon: 11,day: 15, rub: 'IV rüb'  },
    ].forEach(({ mon, day, rub }) => {
      ev.push({
        tarix: new Date(il, mon, day),
        nov: 'menfeet',
        emoji: '🏢',
        ad: `MV Cari Ödəniş — ${rub}`,
        izah: `Mənfəət vergisi ${rub} üzrə avans ödəmə (VM m.151)`,
        renk: 'orange',
        madde: 'VM m.151',
      });
    });

    // ── DSMF (Forma 3-A) — hər ay 20-si ──────────────────────────────────
    for (let m = 1; m <= 12; m++) {
      const reportAy = m === 1 ? 12 : m - 1;
      const reportIl = m === 1 ? il - 1 : il;
      ev.push({
        tarix: new Date(il, m - 1, 20),
        nov: 'dsmf',
        emoji: '🏥',
        ad: `DSMF Forma 3-A`,
        izah: `${ayAd(reportAy)} ${reportIl} ayı üzrə sosial sığorta hesabatı`,
        renk: 'teal',
        madde: 'SS Qanunu m.18',
      });
    }

    // ── Torpaq vergisi — iyul 15 + noyabr 15 ──────────────────────────────
    ev.push({
      tarix: new Date(il, 6, 15),
      nov: 'torpaq',
      emoji: '🌱',
      ad: `Torpaq Vergisi — I yarım`,
      izah: `${il}-ci il torpaq vergisinin birinci yarısı (VM m.206)`,
      renk: 'brown',
      madde: 'VM m.206',
    });
    ev.push({
      tarix: new Date(il, 10, 15),
      nov: 'torpaq',
      emoji: '🌱',
      ad: `Torpaq Vergisi — II yarım`,
      izah: `${il}-ci il torpaq vergisinin ikinci yarısı (VM m.206)`,
      renk: 'brown',
      madde: 'VM m.206',
    });

    // ── Əmlak vergisi (illik) — iyul 15 + noyabr 15 ──────────────────────
    ev.push({
      tarix: new Date(il, 6, 15),
      nov: 'emlak-illik',
      emoji: '🏠',
      ad: `Əmlak Vergisi — I yarım`,
      izah: `${il}-ci il əmlak vergisinin birinci yarısı (VM m.201)`,
      renk: 'brown',
      madde: 'VM m.201',
    });
    ev.push({
      tarix: new Date(il, 10, 15),
      nov: 'emlak-illik',
      emoji: '🏠',
      ad: `Əmlak Vergisi — II yarım`,
      izah: `${il}-ci il əmlak vergisinin ikinci yarısı (VM m.201)`,
      renk: 'brown',
      madde: 'VM m.201',
    });

    // ── Yol vergisi — iyul 1 ──────────────────────────────────────────────
    ev.push({
      tarix: new Date(il, 6, 1),
      nov: 'yol',
      emoji: '🚗',
      ad: `Yol Vergisi`,
      izah: `${il}-ci il yol vergisi (VM m.210)`,
      renk: 'gray',
      madde: 'VM m.210',
    });

    // ── İcarə vergisi (fiziki şəxs) — rüblük ─────────────────────────────
    [[3,1],[6,2],[9,3],[12,4]].forEach(([mon, rub]) => {
      ev.push({
        tarix: new Date(il, mon, 20),
        nov: 'gelir',
        emoji: '🔑',
        ad: `İcarə GV — ${rub}-ci rüb`,
        izah: `Mənbədə tutulmayan icarə gəliri vergisi, ${rub}-ci rüb (VM m.149.3)`,
        renk: 'green',
        madde: 'VM m.149',
      });
    });

    return ev.sort((a, b) => a.tarix - b.tarix);
  }

  function ayAd(m) {
    return ['Yanvar','Fevral','Mart','Aprel','May','İyun',
            'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'][m - 1];
  }

  function mount(container) {
    const il    = new Date().getFullYear();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const events = getEvents(il);

    // Növbəti 3 ayı önə çıxar
    const upcoming = events.filter(e => e.tarix >= today)
                           .slice(0, 15);

    // Ay üzrə qruplaşdır
    const byMonth = {};
    events.forEach(e => {
      const key = `${e.tarix.getFullYear()}-${e.tarix.getMonth()}`;
      if (!byMonth[key]) byMonth[key] = { il: e.tarix.getFullYear(), mon: e.tarix.getMonth(), evs: [] };
      byMonth[key].evs.push(e);
    });

    container.innerHTML = `
<div class="vt-shell">
  <div class="vt-header">
    <h2 class="vt-title">📅 Vergi Təqvimi ${il}</h2>
    <p class="vt-sub">Azərbaycan 2026 Vergi Məcəlləsinə əsaslanan bütün ödəmə son tarixləri</p>
  </div>

  <div class="vt-legend">
    <span class="vt-leg blue">🧾 ƏDV</span>
    <span class="vt-leg green">💼 GV / İcarə</span>
    <span class="vt-leg orange">🏢 MV Cari</span>
    <span class="vt-leg purple">🛒 SV</span>
    <span class="vt-leg teal">🏥 DSMF</span>
    <span class="vt-leg brown">🌱 Torpaq/Əmlak</span>
  </div>

  ${upcoming.length ? `
  <div class="vt-upcoming">
    <div class="vt-section-title">🔔 Yaxınlaşan Son Tarixlər</div>
    <div class="vt-upcoming-list">
      ${upcoming.map(e => buildUpcomingCard(e, today)).join('')}
    </div>
  </div>` : ''}

  <div class="vt-months">
    ${Object.values(byMonth).map(g => buildMonth(g, today)).join('')}
  </div>
</div>`;
  }

  function buildUpcomingCard(e, today) {
    const diff = Math.ceil((e.tarix - today) / 86400000);
    let urgency = diff <= 3 ? 'urgent' : diff <= 10 ? 'soon' : 'ok';
    const diffStr = diff === 0 ? 'Bu gün!' : diff === 1 ? 'Sabah!' : `${diff} gün qaldı`;
    return `
<div class="vt-up-card ${urgency}">
  <div class="vt-up-emoji">${e.emoji}</div>
  <div class="vt-up-body">
    <div class="vt-up-name">${e.ad}</div>
    <div class="vt-up-izah">${e.izah}</div>
  </div>
  <div class="vt-up-date">
    <div class="vt-up-day">${e.tarix.getDate()} ${ayAd(e.tarix.getMonth()+1)}</div>
    <div class="vt-up-diff ${urgency}">${diffStr}</div>
  </div>
</div>`;
  }

  function buildMonth(g, today) {
    const title = `${ayAd(g.mon + 1)} ${g.il}`;
    const rows = g.evs.map(e => {
      const isPast = e.tarix < today;
      const isToday = e.tarix.getTime() === today.getTime();
      return `
<div class="vt-event ${isPast?'past':''} ${isToday?'today':''} vt-${e.renk}">
  <div class="vt-event-date">${e.tarix.getDate()}</div>
  <div class="vt-event-emoji">${e.emoji}</div>
  <div class="vt-event-body">
    <div class="vt-event-name">${e.ad}</div>
    <div class="vt-event-sub">${e.madde} · ${e.izah}</div>
  </div>
  ${isPast ? '<div class="vt-check">✓</div>' : ''}
</div>`;
    }).join('');
    return `
<div class="vt-month">
  <div class="vt-month-title">${title}</div>
  ${rows}
</div>`;
  }

  return { mount };
})();
