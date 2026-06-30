'use strict';
const App = (() => {

  let currentId = null;
  let currentTab = 'izahat';

  // ── Init ─────────────────────────────────────────────────────────────────
  function init() {
    if (typeof VD === 'undefined') {
      console.error('VD yüklənməyib');
      return;
    }
    buildSidebar();
    buildWelcomeCards();
    initMobileMenu();

    // Tab click
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
        if (btn.dataset.tab === 'testler' && currentId) {
          const container = document.getElementById('tab-testler');
          if (container && typeof Testler !== 'undefined') Testler.init(currentId, container);
        }
      });
    });

    // URL hash — ilk yükləmə
    const hash = location.hash.replace('#', '');
    if (hash && VD.vergiler.find(v => v.id === hash)) {
      selectTax(hash);
    }

    // Browser back/forward dəstəyi
    window.addEventListener('hashchange', () => {
      const h = location.hash.replace('#', '');
      if (h && VD.vergiler.find(v => v.id === h)) {
        selectTax(h);
      } else if (!h) {
        hideAllScreens();
        document.getElementById('welcome-screen').style.display = '';
        currentId = null;
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
      }
    });

    // Tool screen back buttons
    document.getElementById('btn-back-maas')?.addEventListener('click', goHome);
    document.getElementById('btn-back-teqvim')?.addEventListener('click', goHome);
    document.getElementById('btn-back-amortz')?.addEventListener('click', goHome);
    document.getElementById('btn-back-muqayise')?.addEventListener('click', goHome);
    document.getElementById('btn-back-tarix')?.addEventListener('click', goHome);
    document.getElementById('btn-back-profil')?.addEventListener('click', goHome);

    // Profil dəyişikliyi → dashboard-ı yenilə
    document.addEventListener('profil-updated', () => buildDashboard());

    // İlk açılışda dashboard
    buildDashboard();

    // Beyannamə tab-da print düyməsi
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const printBtn = document.getElementById('bey-print-btn');
        if (printBtn) printBtn.style.display = btn.dataset.tab === 'beyanname' ? 'flex' : 'none';
      });
    });
  }

  function goHome() {
    hideAllScreens();
    document.getElementById('welcome-screen').style.display = '';
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    currentId = null;
    location.hash = '';
  }

  // ── Mobile sidebar toggle ─────────────────────────────────────────────────
  function initMobileMenu() {
    const btn     = document.getElementById('menu-btn');
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (!btn) return;

    btn.addEventListener('click', () => toggleSidebar());
    overlay.addEventListener('click', () => closeSidebar());

    // Vergi seçildikdə sidebar-ı bağla
    sidebar.addEventListener('click', e => {
      if (e.target.closest('.nav-item:not(.solgun)') && window.innerWidth <= 560) {
        closeSidebar();
      }
    });
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  }

  function openSidebar() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('menu-btn').classList.add('open');
    document.getElementById('sidebar-overlay').classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('menu-btn').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('visible');
    document.body.style.overflow = '';
  }

  // ── Sidebar ──────────────────────────────────────────────────────────────
  function buildWelcomeCards() {
    const hint = document.querySelector('.welcome-hint');
    if (!hint) return;
    const CARDS = [
      { id: 'gelir',       emoji: '💼', label: 'Maaşımdan nə qədər vergi tutulur?' },
      { id: 'sv',          emoji: '🛒', label: 'Fərdi sahibkaram, vergim nə qədərdir?' },
      { id: 'emlak-satis', emoji: '🏠', label: 'Ev satıramsa vergi varmı?' },
      { id: 'aksiz',       emoji: '🚗', label: 'Avtomobil idxal etmək istəyirəm' },
      { id: 'torpaq',      emoji: '🌱', label: 'Torpaq vergisi nə qədərdir?' },
      { id: 'sabit',       emoji: '✂️', label: 'Bərbər / tikişçi / taksi sürücüsüyəm' },
    ];
    const wrap = document.createElement('div');
    wrap.className = 'welcome-cards';
    wrap.innerHTML = CARDS.map(c =>
      `<button class="welcome-card" data-id="${c.id}">${c.emoji}<span>${c.label}</span></button>`
    ).join('');
    hint.replaceWith(wrap);
    wrap.querySelectorAll('.welcome-card').forEach(btn => {
      btn.addEventListener('click', () => selectTax(btn.dataset.id));
    });
  }

  // ── Dashboard ────────────────────────────────────────────────────────────
  function buildDashboard() {
    const ws = document.getElementById('welcome-screen');
    if (!ws) return;

    const profil   = typeof Profil !== 'undefined' ? Profil.get() : {};
    const tarixList = typeof Tarix !== 'undefined'  ? Tarix.getAll().slice(0, 5) : [];
    const today     = new Date(); today.setHours(0,0,0,0);

    // Yaxınlaşan tarixlər (30 gün)
    const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                   'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
    const soon  = getUpcomingDeadlines(today, 30);

    const profilHtml = profil.ad ? `
<div class="db-profil-bar" id="db-profil-bar">
  <div class="db-profil-info">
    <span class="db-profil-emoji">${profil.tip === 'sirket' ? '🏢' : '👤'}</span>
    <div>
      <div class="db-profil-name">${profil.ad}</div>
      ${profil.voen ? `<div class="db-profil-voen">VÖEN: ${profil.voen}</div>` : ''}
    </div>
  </div>
  <button class="db-profil-edit" onclick="App.openToolPub('profil')">✏️ Düzəlt</button>
</div>` : `
<div class="db-setup-bar" id="db-setup-bar">
  <span>👋 Başlamaq üçün şirkət profilinizi qurun</span>
  <button class="mc-btn mc-btn-add" style="font-size:12px;padding:6px 14px" onclick="App.openToolPub('profil')">Profil yarat →</button>
</div>`;

    const soonHtml = soon.length ? `
<div class="db-section">
  <div class="db-section-title">🔔 Növbəti 30 gün — Ödəmə tarixləri</div>
  <div class="db-deadlines">
    ${soon.map(e => {
      const diff = Math.ceil((e.tarix - today) / 86400000);
      const cls  = diff <= 3 ? 'urgent' : diff <= 10 ? 'soon' : 'ok';
      const diffStr = diff === 0 ? 'Bu gün!' : diff === 1 ? 'Sabah!' : `${diff} gün`;
      return `<div class="db-dl-item ${cls}">
        <span class="db-dl-emoji">${e.emoji}</span>
        <span class="db-dl-name">${e.ad}</span>
        <span class="db-dl-date">${e.tarix.getDate()} ${AYLAR[e.tarix.getMonth()]}</span>
        <span class="db-dl-diff ${cls}">${diffStr}</span>
      </div>`;
    }).join('')}
  </div>
</div>` : '';

    const tarixHtml = tarixList.length ? `
<div class="db-section">
  <div class="db-section-title">🕐 Son hesablamalar</div>
  <div class="db-tarix-list">
    ${tarixList.map(e => {
      const d   = new Date(e.ts);
      const ts  = `${d.getDate().toString().padStart(2,'0')}.${(d.getMonth()+1).toString().padStart(2,'0')} ${d.getHours().toString().padStart(2,'0')}:${d.getMinutes().toString().padStart(2,'0')}`;
      const amt = e.amount != null ? (e.amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' ₼' : '';
      return `<div class="db-th-row" data-id="${e.taxId}" style="cursor:pointer" title="${e.detail || ''}">
        <span class="db-th-lbl">${e.label}</span>
        ${e.detail ? `<span class="db-th-detail">${e.detail}</span>` : ''}
        ${amt       ? `<span class="db-th-amt">${amt}</span>` : ''}
        <span class="db-th-ts">${ts}</span>
      </div>`;
    }).join('')}
  </div>
  <button class="db-link" onclick="App.openToolPub('tarix')">Hamısına bax →</button>
</div>` : '';

    const QUICK = [
      { id: 'gelir',      emoji: '💼', label: 'Gəlir Vergisi' },
      { id: 'sv',         emoji: '🛒', label: 'Sadələşdirilmiş V.' },
      { id: 'edv',        emoji: '🧾', label: 'ƏDV' },
      { id: 'menfeet',    emoji: '🏢', label: 'Mənfəət Vergisi' },
      { id: 'maas-cedvel',emoji: '👥', label: 'Maaş Cədvəli',   tool: true },
      { id: 'muqayise',   emoji: '⚖️', label: 'Rejim Müqayisəsi', tool: true },
      { id: 'amortz',     emoji: '📉', label: 'Amortizasiya',    tool: true },
      { id: 'teqvim',     emoji: '📅', label: 'Vergi Təqvimi',   tool: true },
    ];

    ws.innerHTML = `
<div class="db-shell">
  ${profilHtml}

  <div class="db-hero" id="db-hero">
    <div class="welcome-emoji">⚖️</div>
    <h1>Azərbaycan Vergi Bələdçisi</h1>
    <p>2026 Vergi Məcəlləsinə əsaslanan tam hesablama və bəyannamə platforması</p>
  </div>

  ${soonHtml}

  <div class="db-section">
    <div class="db-section-title">⚡ Tez keçid</div>
    <div class="db-quick">
      ${QUICK.map(q => `
      <button class="db-quick-btn" data-id="${q.id}" data-tool="${q.tool||false}">
        <span class="db-quick-emoji">${q.emoji}</span>
        <span class="db-quick-lbl">${q.label}</span>
      </button>`).join('')}
    </div>
  </div>

  ${tarixHtml}
</div>`;

    ws.querySelectorAll('.db-quick-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.dataset.tool === 'true') openTool(btn.dataset.id);
        else selectTax(btn.dataset.id);
      });
    });

    ws.querySelectorAll('.db-th-row[data-id]').forEach(row => {
      row.addEventListener('click', () => {
        const id = row.dataset.id;
        const isTool = ['amortz','muqayise','maas-cedvel','teqvim','tarix','profil'].includes(id);
        if (isTool) openTool(id); else selectTax(id);
      });
    });
  }

  function getUpcomingDeadlines(today, days) {
    const end = new Date(today); end.setDate(end.getDate() + days);
    const il  = today.getFullYear();
    const ev  = [];
    const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                   'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
    // ƏDV / DSMF — hər ay 20
    for (let m = 0; m < 12; m++) {
      const d = new Date(il, m, 20);
      if (d >= today && d <= end) {
        ev.push({ tarix:d, emoji:'🧾', ad:'ƏDV Forma 400' });
        ev.push({ tarix:d, emoji:'🏥', ad:'DSMF Forma 3-A' });
      }
    }
    // SV — rüblük ay 20
    [3,6,9,12].forEach(mon => {
      const d = new Date(il, mon, 20);
      if (d >= today && d <= end) ev.push({ tarix:d, emoji:'🛒', ad:'SV Bəyannaməsi' });
    });
    // MV / GV — mart 31
    const mv = new Date(il, 2, 31);
    if (mv >= today && mv <= end) {
      ev.push({ tarix:mv, emoji:'🏢', ad:'MV Forma 101' });
      ev.push({ tarix:mv, emoji:'💼', ad:'GV Forma 100' });
    }
    // Torpaq/Əmlak — iyul 15 + noyabr 15
    [new Date(il,6,15), new Date(il,10,15)].forEach(d => {
      if (d >= today && d <= end) {
        ev.push({ tarix:d, emoji:'🌱', ad:'Torpaq + Əmlak Vergisi' });
      }
    });
    return ev.sort((a,b) => a.tarix - b.tarix);
  }

  function buildSidebar() {
    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;

    const dovlet = VD.vergiler.filter(v => v.nov === 'dovlet');
    const yerli  = VD.vergiler.filter(v => v.nov === 'yerli');

    nav.innerHTML = `
      ${buildGroup('🏛 Dövlət Vergiləri', dovlet)}
      ${buildGroup('🏙 Yerli Vergilər', yerli)}
      <div class="nav-group">
        <div class="nav-group-label">🔧 Alətlər</div>
        <div class="nav-item tool-item" id="nav-maas-cedvel"><span class="nav-emoji">👥</span><span class="nav-label">Maaş Cədvəli</span></div>
        <div class="nav-item tool-item" id="nav-amortz"><span class="nav-emoji">📉</span><span class="nav-label">Amortizasiya</span></div>
        <div class="nav-item tool-item" id="nav-muqayise"><span class="nav-emoji">⚖️</span><span class="nav-label">Rejim Müqayisəsi</span></div>
        <div class="nav-item tool-item" id="nav-teqvim"><span class="nav-emoji">📅</span><span class="nav-label">Vergi Təqvimi</span></div>
        <div class="nav-item tool-item" id="nav-tarix"><span class="nav-emoji">🕐</span><span class="nav-label">Hesablama Tarixi</span></div>
        <div class="nav-item tool-item" id="nav-profil"><span class="nav-emoji">⚙️</span><span class="nav-label">Şirkət Profili</span></div>
      </div>
    `;

    nav.querySelectorAll('.nav-item:not(.solgun):not(.tool-item)').forEach(el => {
      el.addEventListener('click', () => selectTax(el.dataset.id));
    });

    ['maas-cedvel','amortz','muqayise','teqvim','tarix','profil'].forEach(t => {
      document.getElementById(`nav-${t}`)?.addEventListener('click', () => openTool(t));
    });
  }

  function openTool(tool) {
    hideAllScreens();
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    document.getElementById(`nav-${tool}`)?.classList.add('active');
    currentId = null;

    const screenId = `screen-${tool}`;
    const screen   = document.getElementById(screenId);
    if (screen) screen.style.display = 'block';

    const mountId = `${tool}-mount`;
    const mount   = document.getElementById(mountId);
    if (mount && !mount.dataset.mounted) {
      mount.dataset.mounted = '1';
      if (tool === 'maas-cedvel' && typeof MaasCedvel !== 'undefined') MaasCedvel.mount(mount);
      else if (tool === 'teqvim'    && typeof VergiTeqvimi !== 'undefined') VergiTeqvimi.mount(mount);
      else if (tool === 'amortz'    && typeof Amortizasiya !== 'undefined') Amortizasiya.mount(mount);
      else if (tool === 'muqayise'  && typeof Muqayise !== 'undefined') Muqayise.mount(mount);
      else if (tool === 'tarix'     && typeof Tarix !== 'undefined') Tarix.mount(mount);
      else if (tool === 'profil'    && typeof Profil !== 'undefined') Profil.mount(mount);
    } else if (mount && tool === 'tarix') {
      // Tarix hər açılışda yenilənir
      if (typeof Tarix !== 'undefined') Tarix.mount(mount);
    }

    if (window.innerWidth <= 560) closeSidebar();
  }

  function hideAllScreens() {
    ['welcome-screen','tax-detail',
     'screen-maas-cedvel','screen-teqvim','screen-amortz',
     'screen-muqayise','screen-tarix','screen-profil'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
  }

  function buildGroup(title, vergiler) {
    const items = vergiler.map(v => {
      const isActive = v.id === currentId;
      const isSolgun = !v.aktiv;
      return `
        <div class="nav-item ${isActive ? 'active' : ''} ${isSolgun ? 'solgun' : ''}"
             data-id="${v.id}" title="${isSolgun ? 'Hüquqi şəxslər üçün — bu platformada mövcud deyil' : v.qisa}">
          <span class="nav-emoji">${v.emoji}</span>
          <span class="nav-label">${v.ad}</span>
          ${isSolgun ? '<span class="nav-lock">🔒</span>' : ''}
          ${!isSolgun && v.nov === 'yerli' ? '<span class="nav-badge">yerli</span>' : ''}
        </div>`;
    }).join('');
    return `<div class="nav-group"><div class="nav-group-label">${title}</div>${items}</div>`;
  }

  // ── Select Tax ───────────────────────────────────────────────────────────
  function selectTax(id) {
    const v = VD.get(id);
    if (!v || !v.aktiv) return;

    currentId = id;
    location.hash = id;

    // Sidebar active state
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.id === id);
    });

    // Show detail, hide all other screens
    hideAllScreens();
    document.getElementById('tax-detail').style.display = 'block';

    // Header
    renderHeader(v);

    // İzahat tabına keç (beyanname panel-i silmə — hər verginin öz paneli var)
    switchTab('izahat', false);

    // Render content
    renderIzahat(v);
    renderHesabla(v);

    // Testler tab — reset so next click re-renders for this tax
    const testPanel = document.getElementById('tab-testler');
    if (testPanel) testPanel.innerHTML = '';
  }

  // ── Tab switch ───────────────────────────────────────────────────────────
  function switchTab(tabId, renderContent) {
    currentTab = tabId;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tabId));

    if (tabId === 'beyanname') {
      const panel = document.getElementById('tab-beyanname');
      if (!panel) return;

      const WIZARDS = {
        'gelir':       () => typeof Beyanname          !== 'undefined' && Beyanname.init,
        'sv':          () => typeof BeyannameSV         !== 'undefined' && BeyannameSV.init,
        'torpaq':      () => typeof BeyannameTorpaq     !== 'undefined' && BeyannameTorpaq.init,
        'emlak-illik': () => typeof BeyannameEmlakIllik !== 'undefined' && BeyannameEmlakIllik.init,
        'yol':         () => typeof BeyannameYolVergisi !== 'undefined' && BeyannameYolVergisi.init,
        'aksiz':       () => typeof BeyannameAksizAvto  !== 'undefined' && BeyannameAksizAvto.init,
        'edv':         () => typeof BeyannameEdv        !== 'undefined' && BeyannameEdv.init,
        'menfeet':     () => typeof BeyannameMenfeet    !== 'undefined' && BeyannameMenfeet.init,
      };

      panel.querySelectorAll('.bey-tax-panel, .bey-no-wizard').forEach(p => p.style.display = 'none');

      if (!currentId) return;

      if (!WIZARDS[currentId]) {
        let noPanel = panel.querySelector(`.bey-no-wizard[data-tax="${currentId}"]`);
        if (!noPanel) {
          noPanel = document.createElement('div');
          noPanel.className = 'bey-no-wizard';
          noPanel.dataset.tax = currentId;
          noPanel.innerHTML = buildNoWizardHTML(currentId);
          panel.appendChild(noPanel);
        }
        noPanel.style.display = '';
        return;
      }

      let taxPanel = panel.querySelector(`.bey-tax-panel[data-tax="${currentId}"]`);
      if (!taxPanel) {
        taxPanel = document.createElement('div');
        taxPanel.className = 'bey-tax-panel';
        taxPanel.dataset.tax = currentId;

        const banner = document.createElement('div');
        banner.innerHTML = buildDeadlineBanner(currentId);
        taxPanel.appendChild(banner);

        const wizardWrap = document.createElement('div');
        taxPanel.appendChild(wizardWrap);

        panel.appendChild(taxPanel);
        const initFn = WIZARDS[currentId]();
        if (initFn) initFn(wizardWrap);
      } else {
        taxPanel.style.display = '';
      }
    }
  }

  // ── Deadline banner ───────────────────────────────────────────────────────
  function buildDeadlineBanner(taxId) {
    const now = new Date();
    const year = now.getFullYear();

    const INFO = {
      'gelir':       { label: 'İllik GV bəyannaməsi', date: new Date(year + 1, 2, 31), note: 'Hər il 31 mart · VM m.150' },
      'sv':          { label: 'Rüblük SV bəyannaməsi', date: nextSvDeadline(now), note: 'Rüb bitəndən 20 gün sonra · VM m.220.6' },
      'torpaq':      { label: 'Torpaq vergisi I ödəniş', date: new Date(year, 7, 15), note: 'II ödəniş: 15 Noyabr · VM m.208' },
      'emlak-illik': { label: 'Əmlak vergisi I ödəniş', date: new Date(year, 7, 15), note: 'II ödəniş: 15 Noyabr · VM m.200' },
      'yol':         { label: 'Yanacaq aksizinə daxildir', date: null, note: 'Ayrıca bəyannamə tələb olunmur · VM m.205' },
      'aksiz':       { label: 'Gömrükdə, idxal anında', date: null, note: 'Hesabat wizardı istinad üçündür' },
      'emlak-satis': { label: 'Əqddən sonra', date: null, note: 'Notariat aktından 20 gün ərzində ödənilir' },
      'sabit':       { label: 'Bəyannamə tələb olunmur', date: null, note: 'Aylıq sabit ödəniş kifayətdir · VM m.218.4' },
    };

    const info = INFO[taxId];
    if (!info) return '';

    if (!info.date) {
      return `<div class="bey-deadline-card bey-dl-info">
        <div class="bey-dl-icon">📋</div>
        <div class="bey-dl-body">
          <div class="bey-dl-label">${info.label}</div>
          <div class="bey-dl-note">${info.note}</div>
        </div>
      </div>`;
    }

    const diff = Math.max(0, Math.ceil((info.date - now) / 86400000));
    const cls = diff <= 7 ? 'bey-dl-urgent' : diff <= 30 ? 'bey-dl-warn' : 'bey-dl-info';
    const icon = diff <= 7 ? '🚨' : diff <= 30 ? '⏰' : '📅';
    const dateStr = info.date.toLocaleDateString('az-AZ', { day: 'numeric', month: 'long', year: 'numeric' });

    return `<div class="bey-deadline-card ${cls}">
      <div class="bey-dl-icon">${icon}</div>
      <div class="bey-dl-body">
        <div class="bey-dl-label">${info.label}</div>
        <div class="bey-dl-date">${dateStr}</div>
        <div class="bey-dl-note">${info.note}</div>
      </div>
      <div class="bey-dl-counter">
        <span class="bey-dl-days">${diff}</span>
        <span class="bey-dl-lbl">gün qaldı</span>
      </div>
    </div>`;
  }

  function nextSvDeadline(now) {
    const m = now.getMonth(); // 0-based
    // Q1→Apr20, Q2→Jul20, Q3→Oct20, Q4→Jan20(+1)
    const deadlines = [
      new Date(now.getFullYear(), 3, 20),
      new Date(now.getFullYear(), 6, 20),
      new Date(now.getFullYear(), 9, 20),
      new Date(now.getFullYear() + 1, 0, 20),
    ];
    for (const d of deadlines) {
      if (d > now) return d;
    }
    return deadlines[3];
  }

  function buildNoWizardHTML(taxId) {
    const MSGS = {
      'sabit': {
        icon: '✅',
        title: 'Bəyannamə tələb olunmur',
        body: 'Sabit məbləğ vergisi rejiminin ən böyük üstünlüyü budur — vergi bəyannaməsi vermək lazım deyil. Hər ay sabit məbləği vergi orqanına ödəmək kifayətdir.',
        badge: 'VM m.218.4'
      },
      'emlak-satis': {
        icon: '🏷️',
        title: 'Əmlak satışı — birdəfəlik ödəniş',
        body: 'Mülk satıldıqda vergi notariat əqdi zamanı hesablanır və 20 gün ərzində ödənilir. Ayrıca illik bəyannamə tələb olunmur. Hesablamanı "Hesabla" tabında yoxlaya bilərsiniz.',
        badge: 'VM m.102'
      },
    };
    const m = MSGS[taxId] || {
      icon: '🚧', title: 'Bəyannamə wizardı hazırlanır',
      body: 'Bu vergi növü üçün bəyannamə wizard modulu hazırlanır.', badge: ''
    };
    return `<div class="bey-no-wizard-card">
      <div class="bey-nw-icon">${m.icon}</div>
      <h3>${m.title}</h3>
      <p>${m.body}</p>
      ${m.badge ? `<span class="bey-nw-badge">${m.badge}</span>` : ''}
    </div>`;
  }

  // ── Render Header ─────────────────────────────────────────────────────────
  function renderHeader(v) {
    document.getElementById('tax-header').innerHTML = `
      <div class="tax-header-top">
        <span class="tax-big-emoji">${v.emoji}</span>
        <div class="tax-title-wrap">
          <h2>${v.ad}</h2>
          <div class="tax-madde">${v.madde}</div>
        </div>
      </div>
      <p class="tax-qisa">${v.qisa}</p>
      <span class="tax-nov-badge ${v.nov}">${v.nov === 'dovlet' ? '🏛 Dövlət vergisi' : '🏙 Yerli vergi'}</span>
    `;
  }

  // ── Render İzahat ─────────────────────────────────────────────────────────
  function renderIzahat(v) {
    const iz = v.izahat || {};
    let html = '<div class="izahat-grid">';

    // Nədir + Kim ödəyir
    if (iz.neDir) {
      html += `<div class="iz-card"><h4>📖 Bu vergi nədir?</h4><p>${iz.neDir}</p></div>`;
    }
    if (iz.kimOdeyir) {
      html += `<div class="iz-card"><h4>👤 Kim ödəyir?</h4><p>${iz.kimOdeyir}</p></div>`;
    }

    // Nə zaman tətbiq
    if (iz.neZamanTetbiq || iz.nəZamanTətbiq) {
      html += `<div class="iz-card"><h4>📅 Nə zaman tətbiq edilir?</h4><p>${iz.neZamanTetbiq || iz.nəZamanTətbiq}</p></div>`;
    }

    // Formula
    if (iz.formula) {
      html += `<div class="iz-card"><h4>🔢 Hesablama formulu</h4><p>${iz.formula}</p></div>`;
    }

    // Dərəcələr
    const dereceleri = iz.dərəcələr || iz.dereceleri || [];
    if (dereceleri.length) {
      html += `<div class="iz-card full"><h4>📊 Vergi dərəcələri</h4>
        <table class="derece-table">
          <thead><tr><th>Ad / Hal</th><th>Şərt</th><th>Dərəcə</th></tr></thead>
          <tbody>${dereceleri.map(d => `
            <tr><td>${d.ad}</td><td>${d.sert || d.şərt || '—'}</td><td>${d.dərəcə || d.derece || ''}</td></tr>
          `).join('')}</tbody>
        </table>
      </div>`;
    }

    html += '</div>'; // end grid

    // Güzəştlər
    const guzestler = iz.güzəştlər || iz.guzestler || [];
    if (guzestler.length) {
      html += `<div class="iz-card" style="margin-bottom:16px"><h4>✅ Güzəştlər və azadolmalar</h4>
        <div class="guzest-list">
          ${guzestler.map(g => `
            <div class="guzest-item">
              <div class="guzest-info">
                <div class="guzest-ad">${g.ad}</div>
                ${g.şərt || g.sert ? `<div class="guzest-sert">${g.şərt || g.sert} · ${g.maddə || g.madde || ''}</div>` : ''}
              </div>
              ${g.məbləğ || g.meblug ? `<span class="guzest-meblug">${g.məbləğ || g.meblug} AZN/ay</span>` : ''}
              ${g.növ || g.nov ? `<span class="guzest-nov-badge">${g.növ || g.nov}</span>` : ''}
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    // Nümunələr
    const numuneler = iz.nümunələr || iz.numuneler || [];
    if (numuneler.length) {
      html += `<div class="iz-card" style="margin-bottom:16px"><h4>💡 Praktiki nümunələr</h4>
        <div class="numune-list">
          ${numuneler.map(n => `
            <div class="numune-item">
              <h5>${n.başlıq || n.bashliq || n.basliq || ''}</h5>
              <p>${n.izah}</p>
            </div>
          `).join('')}
        </div>
      </div>`;
    }

    // Tələlər
    const teleler = iz.tələlər || iz.teleler || [];
    if (teleler.length) {
      html += `<div class="iz-card" style="margin-bottom:16px"><h4>⚠️ Ümumi tələlər və xəbərdarlıqlar</h4>
        <div class="teleler-list">
          ${teleler.map(t => `
            <div class="tele-item"><span class="tele-icon">⚠️</span>${t}</div>
          `).join('')}
        </div>
      </div>`;
    }

    // Faydalı məlumat
    if (iz.faydalıMəlumat || iz.faydalimolumat) {
      html += `<div class="iz-card" style="margin-bottom:16px"><h4>💼 Praktiki məsləhət</h4><p>${iz.faydalıMəlumat || iz.faydalimolumat}</p></div>`;
    }

    document.getElementById('tab-izahat').innerHTML = html;
  }

  // ── Render Hesabla ────────────────────────────────────────────────────────
  function renderHesabla(v) {
    const panel = document.getElementById('tab-hesabla');
    if (v.id === 'menfeet' || v.id === 'edv' || !v.aktiv) {
      panel.innerHTML = '<div class="coming-soon"><div class="cs-icon">🔒</div><h3>Bu vergi hüquqi şəxslər üçündür</h3><p>Bu platforma fiziki şəxslər üçün nəzərdə tutulmuşdur.</p></div>';
      return;
    }
    panel.innerHTML = `<div class="calc-form" id="calc-form-${v.id}"><div id="result-${v.id}"></div></div>`;
    buildCalcForm(v);
  }

  function buildCalcForm(v) {
    const form = document.getElementById(`calc-form-${v.id}`);
    const resultEl = document.getElementById(`result-${v.id}`);
    if (!form) return;

    let inputsHtml = '';
    const options = v.options || [];

    for (const opt of options) {
      inputsHtml += renderOption(opt);
    }

    const wrapper = document.createElement('div');
    wrapper.id = `inputs-${v.id}`;
    wrapper.innerHTML = inputsHtml;
    form.insertBefore(wrapper, resultEl);

    wireEvents(v);
    runCalc(v.id);
  }

  function renderOption(opt) {
    if (opt.tip === 'section') {
      return `
        <div class="form-group status-section" id="grp-${opt.id}">
          <div class="status-section-header" onclick="this.nextElementSibling.classList.toggle('open');this.querySelector('.sec-arrow').textContent=this.nextElementSibling.classList.contains('open')?'▲':'▼'">
            ${opt.label} <span class="sec-arrow">▼</span>
          </div>
          <div class="status-section-body">
            ${(opt.children || []).map(c => renderOption(c)).join('')}
            ${opt.qeyd ? `<div class="status-note">${opt.qeyd}</div>` : ''}
          </div>
        </div>`;
    }

    const qrupAttr  = opt.qrup  ? `data-qrup="${opt.qrup}"` : '';
    const novlarAttr = opt.novlar ? `data-novlar="${opt.novlar.join(',')}"` : '';
    const hiddenClass = (opt.qrup && opt.qrup !== 'always') ? 'form-group-hidden' : 'form-group';

    if (opt.tip === 'number') {
      return `<div class="${hiddenClass}" id="grp-${opt.id}" ${qrupAttr} ${novlarAttr}>
        <label class="form-label" for="${opt.id}">${opt.label}</label>
        <input type="number" id="${opt.id}" class="form-input" placeholder="${opt.placeholder || ''}" min="${opt.min || 0}" ${opt.step ? `step="${opt.step}"` : ''}${opt.max ? ` max="${opt.max}"` : ''}/>
      </div>`;
    }

    if (opt.tip === 'select') {
      const opts = (opt.choices || []).map(c => `<option value="${c.value}">${c.label}</option>`).join('');
      return `<div class="${hiddenClass}" id="grp-${opt.id}" ${qrupAttr}>
        <label class="form-label" for="${opt.id}">${opt.label}</label>
        <select id="${opt.id}" class="form-input">${opts}</select>
      </div>`;
    }

    if (opt.tip === 'radio') {
      const defaultVal = opt.default || (opt.choices && opt.choices[0] ? opt.choices[0].value : '');
      const cards = (opt.choices || []).map(c => `
        <label class="radio-card ${c.value === defaultVal ? 'checked' : ''}" id="rc-${opt.id}-${c.value}">
          <input type="radio" name="${opt.id}" value="${c.value}" ${c.value === defaultVal ? 'checked' : ''}>
          <span class="radio-card-label">${c.label}</span>
          ${c.aciq ? `<span class="radio-card-sub">${c.aciq}</span>` : ''}
        </label>`).join('');
      return `<div class="${hiddenClass}" id="grp-${opt.id}" ${qrupAttr} ${novlarAttr}>
        <div class="form-label">${opt.label}</div>
        <div class="radio-group">${cards}</div>
      </div>`;
    }

    if (opt.tip === 'checkbox') {
      const checked = opt.default ? 'checked' : '';
      return `<label class="checkbox-label" id="grp-${opt.id}" ${qrupAttr} ${novlarAttr}>
        <input type="checkbox" id="${opt.id}" ${checked}>
        ${opt.label}
      </label>`;
    }

    return '';
  }

  // ── Wire Events ──────────────────────────────────────────────────────────
  function wireEvents(v) {
    const id = v.id;
    const form = document.getElementById(`inputs-${id}`);
    if (!form) return;

    form.querySelectorAll('input[type="radio"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const name = radio.name;
        form.querySelectorAll(`input[name="${name}"]`).forEach(r => {
          r.closest('.radio-card')?.classList.toggle('checked', r.checked);
        });
        updateVisibility(id, form);
        runCalc(id);
      });
    });

    form.querySelectorAll('select').forEach(sel => {
      sel.addEventListener('change', () => {
        updateVisibility(id, form);
        runCalc(id);
      });
    });

    form.querySelectorAll('input[type="number"]').forEach(inp => {
      inp.addEventListener('input', () => runCalc(id));
    });

    form.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener('change', () => runCalc(id));
    });

    updateVisibility(id, form);
  }

  function updateVisibility(id, form) {
    const vals = {};

    const gelirNov = form.querySelector('#gelir-nov');
    if (gelirNov) vals['gelir-nov'] = gelirNov.value;

    const aksizKat = form.querySelector('#aksiz-kat');
    if (aksizKat) vals['aksiz-kat'] = aksizKat.value;

    const avtoNov = form.querySelector('input[name="avto-nov"]:checked');
    if (avtoNov) vals['avto-nov'] = avtoNov.value;

    const svNov = form.querySelector('#sv-nov');
    if (svNov) vals['sv-nov'] = svNov.value;

    const sabitFeal = form.querySelector('#sabit-feal');
    if (sabitFeal) vals['sabit-feal'] = sabitFeal.value;

    const yolNov = form.querySelector('input[name="yol-nov"]:checked');
    if (yolNov) vals['yol-nov'] = yolNov.value;

    form.querySelectorAll('[data-qrup]').forEach(el => {
      const q = el.dataset.qrup;
      let show = false;

      if (['muzdu', 'icare', 'dividend'].includes(q)) {
        show = vals['gelir-nov'] === q;
      }
      else if (['avto', 'yanacaq', 'tutun', 'spirt'].includes(q)) {
        show = vals['aksiz-kat'] === q;
      }
      else if (['benzin', 'dizel', 'hibrid'].includes(q)) {
        const nov = vals['avto-nov'];
        show = nov && nov !== 'elektrik';
      }
      else if (['umumi', 'iase'].includes(q)) {
        show = vals['sv-nov'] === q;
      }
      else if (['avtobus', 'yukmasin'].includes(q)) {
        show = ['avtobus', 'yukmasin'].includes(vals['sabit-feal']) && vals['sabit-feal'] === q;
      }
      else if (['minik', 'yuk'].includes(q) && id === 'yol') {
        show = vals['yol-nov'] === q;
      }
      else if (q === 'baki') {
        const eraziSel = form.querySelector('#ei-erazi');
        show = eraziSel && eraziSel.value === 'baki';
      }
      else if (q === 'yasayis' && id === 'emlak-satis') {
        const nov = form.querySelector('input[name="es-nov"]:checked');
        show = nov && nov.value === 'yasayis';
      }

      if (el.tagName === 'LABEL') {
        el.style.display = show ? '' : 'none';
      } else {
        el.classList.toggle('form-group-hidden', !show);
      }
    });

    const eiErazi = form.querySelector('#ei-erazi');
    const eiZona  = document.getElementById('grp-ei-zona');
    if (eiErazi && eiZona) {
      eiZona.classList.toggle('form-group-hidden', eiErazi.value !== 'baki');
    }
  }

  // ── fmt helper ───────────────────────────────────────────────────────────
  const fmt = n => {
    if (n == null || isNaN(n)) n = 0;
    return n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₼';
  };

  function _v(id)    { const el = document.getElementById(id); return el ? +el.value || 0 : 0; }
  function _cb(id)   { const el = document.getElementById(id); return el ? el.checked : false; }
  function _rv(name) { const el = document.querySelector(`input[name="${name}"]:checked`); return el ? el.value : null; }
  function _sv(id)   { const el = document.getElementById(id); return el ? el.value : null; }

  // ── Run Calc ─────────────────────────────────────────────────────────────
  function runCalc(id) {
    if (typeof VC === 'undefined') return;
    const resultEl = document.getElementById(`result-${id}`);
    if (!resultEl) return;

    try {
      let html = '';
      switch (id) {
        case 'gelir':       html = calcGelir();      break;
        case 'sv':          html = calcSv();          break;
        case 'aksiz':       html = calcAksiz();       break;
        case 'yol':         html = calcYol();         break;
        case 'emlak-satis': html = calcEmlakSatis();  break;
        case 'sabit':       html = calcSabit();       break;
        case 'torpaq':      html = calcTorpaq();      break;
        case 'emlak-illik': html = calcEmlakIllik();  break;
        case 'edv':         html = calcEdvUI();        break;
        case 'menfeet':     html = calcMenfeetUI();   break;
      }
      resultEl.innerHTML = html;

      // Tarixə yaz (ilk nəticə elementi varsa, məbləği çıxar)
      if (html && typeof Tarix !== 'undefined') {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        const netEl = tmp.querySelector('.r-row.net span:last-child, .r-row.total span:last-child');
        if (netEl) {
          const amtStr = netEl.textContent.replace(/[^\d.,]/g, '').replace(' ', '');
          const amt    = parseFloat(amtStr.replace(',', '.')) || null;
          const LABELS = {
            gelir:'💼 GV', sv:'🛒 SV', aksiz:'🚗 Aksiz', yol:'🛣 Yol',
            'emlak-satis':'🏠 Əmlak Satışı', sabit:'✂️ Sabit',
            torpaq:'🌱 Torpaq', 'emlak-illik':'🏠 Əmlak İllik',
            edv:'🧾 ƏDV', menfeet:'🏢 Mənfəət',
          };
          Tarix.push(id, LABELS[id] || id, amt, null);
          buildDashboard();
        }
      }
    } catch (e) {
      resultEl.innerHTML = `<div class="alert alert-warn">⚠️ Hesablama xətası: ${e.message}</div>`;
    }
  }

  // ── GƏLİR VERGİSİ ─────────────────────────────────────────────────────────
  function calcGelir() {
    const nov = _sv('gelir-nov') || 'muzdu';

    if (nov === 'muzdu') {
      const brut = _v('brut');
      if (!brut) return '<div class="calc-placeholder">💡 Brüt maaş daxil edin — nəticə avtomatik hesablanacaq</div>';
      const rejim    = _rv('rejim') || 'A';
      const esasIs   = _cb('esas-is');
      const qeyriRez = _cb('qeyri-rez');
      const statuslar = {
        sehid:   _cb('st-sehid'),
        qahraman: _cb('st-qahraman'),
        elil:    _cb('st-elil'),
        kocgun:  _cb('st-kocgun'),
        himaye:  _cb('st-himaye')
      };
      const isgGoster = _cb('isgoturen-goster');
      const r = VC.calcMaas({ brut, rejim, esasIs, qeyriRez, statuslar });
      return renderMaas(r, isgGoster);
    }

    if (nov === 'icare') {
      const meblug     = _v('ic-meblug');
      if (!meblug) return '<div class="calc-placeholder">💡 Aylıq icarə məbləğini daxil edin</div>';
      const mulkNov    = _rv('mulk-nov') || 'yasayis';
      const icereciNov = _rv('icareci-nov') || 'fiziki';
      const r = VC.calcIcare({ meblug, mulkNov, icereciNov });
      return renderIcare(r);
    }

    if (nov === 'dividend') {
      const meblug = _v('dividend-meblug');
      if (!meblug) return '<div class="calc-placeholder">💡 Dividend məbləğini daxil edin</div>';
      const divNov = _rv('dividend-nov') || 'yerli';
      const r = VC.calcDividend({ meblug, nov: divNov });
      return `<div class="result-box"><h4>📊 Dividend Vergisi</h4>
        <div class="r-row"><span>Dividend məbləği</span><span>${fmt(r.meblug)}</span></div>
        <div class="r-row red"><span>Vergi (5% · VM m.123)</span><span>− ${fmt(r.vergi)}</span></div>
        <div class="r-row net"><span>Əldə qalan</span><span>${fmt(r.net)}</span></div>
      </div><p class="disclaimer">ℹ️ Həm yerli həm xarici dividenddə 5% tətbiq edilir (2024-dən endirildi).</p>`;
    }

    return '';
  }

  // ── SV ─────────────────────────────────────────────────────────────────────
  function calcSv() {
    const nov = _sv('sv-nov') || 'umumi';

    if (nov === 'topdan') {
      return `<div class="topdan-warn">⚠️ <strong>Topdan ticarət</strong> sadələşdirilmiş vergi rejiminə DAXİL DEYİL (VM m.218.5.9). ƏDV qeydiyyatı və ümumi vergi rejimi tətbiq edilir. Mütəxəssis məsləhəti alın.</div>`;
    }

    let dovriyye = 0, nagd = 0, posMeblug = 0, posVar = false;

    if (nov === 'umumi') {
      dovriyye = _v('sv-dovriyye');
      posVar   = _cb('sv-pos');
      if (!dovriyye) return '<div class="calc-placeholder">💡 Aylıq dövriyyəni daxil edin</div>';
    } else {
      nagd      = _v('sv-nagd');
      posMeblug = _v('sv-pos-amt');
      if (!nagd && !posMeblug) return '<div class="calc-placeholder">💡 Nağd və ya POS dövriyyəsini daxil edin</div>';
    }

    const r = VC.calcSv({ nov, dovriyye, posVar, nagd, posMeblug });

    let html = `<div class="result-box"><h4>📊 Fərdi Sahibkar Vergisi</h4>`;
    if (nov === 'umumi') {
      html += `<div class="r-row"><span>Aylıq dövriyyə</span><span>${fmt(dovriyye)}</span></div>
               <div class="r-row red"><span>Sadələşdirilmiş vergi (2%)</span><span>− ${fmt(r.svVergi)}</span></div>`;
    } else {
      html += `<div class="r-row red"><span>SV (nağd 8% + POS 6%)</span><span>− ${fmt(r.svVergi)}</span></div>`;
    }
    html += `<div class="r-row red"><span>DSMF (aylıq)</span><span>− ${fmt(r.dsmf)}</span></div>
             <div class="r-row red"><span>İTS (sabit)</span><span>− ${fmt(r.its)}</span></div>
             <div class="r-row total"><span>Cəmi aylıq yük</span><span>− ${fmt(r.cumle)}</span></div>
             <div class="r-row net"><span>İllik ödəniş</span><span>${fmt(r.cumle * 12)}</span></div>
             </div>`;

    if (r.edvXeberdariq) {
      html += `<div class="alert alert-danger">⚠️ Dövriyyə 200 000 AZN-i keçir — ƏDV qeydiyyatı öhdəliyi yaranır (VM m.155)!</div>`;
    }
    return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi. <a href="https://e-taxes.gov.az">e-taxes.gov.az</a></p>`;
  }

  // ── AKSİZ ────────────────────────────────────────────────────────────────
  function calcAksiz() {
    const kat = _sv('aksiz-kat') || 'avto';

    if (kat === 'avto') {
      const avtoNov = _rv('avto-nov') || 'benzin';

      if (avtoNov === 'elektrik') {
        return `<div class="result-box"><h4>⚡ Elektrik Avtomobil</h4>
          <div class="r-row free"><span>Aksiz</span><span>0,00 ₼ (TAM AZAD)</span></div>
          <div class="r-row free"><span>Gömrük rüsumu</span><span>0,00 ₼ (TAM AZAD)</span></div>
          <div class="r-row free"><span>ƏDV</span><span>0,00 ₼ (TAM AZAD)</span></div>
          </div>
          <div class="alert alert-success">⚡ Elektrik avtomobillər aksiz, gömrük və ƏDV-dən TAM azaddır (VM m.191.1). 2026-cı il üçün keçərlidir.</div>`;
      }

      const sm3   = _v('avto-sm3');
      if (!sm3) return '';
      const yasIl = _v('avto-yas') || 2020;
      const cif   = _v('avto-cif');
      const r = VC.calcAksizAvto({ avtoNov, sm3, yasIl, cif });

      let html = `<div class="result-box"><h4>📊 Avtomobil Aksizi</h4>
        <div class="r-row"><span>Mühərrik həcmi</span><span>${sm3} sm³</span></div>
        <div class="r-row"><span>İstehsal ili / yaşı</span><span>${yasIl} (${2026 - yasIl} il)</span></div>
        ${r.yasEmsali !== 1 ? `<div class="r-row"><span>Yaş əmsalı</span><span>×${r.yasEmsali}</span></div>` : ''}
        <div class="r-row red"><span>Aksiz məbləği</span><span>− ${fmt(r.aksiz)}</span></div>`;

      if (cif > 0) {
        html += `<div class="r-row"><span>CIF dəyəri</span><span>${fmt(cif)}</span></div>
                 ${r.gomruk > 0 ? `<div class="r-row red"><span>Gömrük rüsumu (15%)</span><span>− ${fmt(r.gomruk)}</span></div>` : ''}
                 ${r.edv > 0    ? `<div class="r-row red"><span>ƏDV (18%)</span><span>− ${fmt(r.edv)}</span></div>`              : ''}
                 <div class="r-row total"><span>Cəmi ödəniş</span><span>${fmt(r.cemi)}</span></div>`;
      } else {
        html += `<div class="r-row total"><span>Cəmi aksiz</span><span>${fmt(r.cemi)}</span></div>`;
      }
      html += '</div>';
      if (r.hibridXeberdarlig) html += `<div class="alert alert-warn">⚠️ Hibrid avtomobillər 2026-dan aksiz güzəştindən xaric edilmişdir.</div>`;
      return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
    }

    if (kat === 'yanacaq') {
      const nov = _sv('yanacaq-nov') || 'benzin95';
      const ton = _v('yanacaq-ton') || 1;
      const r   = VC.calcAksizYanacaq({ nov, ton });
      return `<div class="result-box"><h4>📊 Yanacaq Aksizi</h4>
        <div class="r-row"><span>Miqdar</span><span>${ton} ton</span></div>
        <div class="r-row"><span>Dərəcə</span><span>${r.derece} AZN/ton</span></div>
        <div class="r-row total"><span>Aksiz məbləği</span><span>${fmt(r.vergi)}</span></div>
        </div><p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
    }

    if (kat === 'tutun') {
      const eded   = _v('tutun-eded')   || 1000;
      const qiymet = _v('tutun-qiymet') || 10;
      const r = VC.calcAksizTutun({ eded, qiymet });
      return `<div class="result-box"><h4>📊 Tütün Aksizi</h4>
        <div class="r-row red"><span>Kvant aksiz (0.20 qəp/ədəd)</span><span>${fmt(r.kvantAksiz)}</span></div>
        <div class="r-row red"><span>Ad valorem (15%)</span><span>${fmt(r.adValoremAksiz)}</span></div>
        <div class="r-row total"><span>Cəmi aksiz</span><span>${fmt(r.vergi)}</span></div>
        </div><p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
    }

    if (kat === 'spirt') {
      const litr = _v('spirt-litr') || 100;
      const r    = VC.calcAksizSpirt({ litr });
      return `<div class="result-box"><h4>📊 Spirt Aksizi</h4>
        <div class="r-row"><span>Etanol miqdarı</span><span>${litr} litr</span></div>
        <div class="r-row"><span>Dərəcə</span><span>3 AZN/litr</span></div>
        <div class="r-row total"><span>Aksiz məbləği</span><span>${fmt(r.vergi)}</span></div>
        </div>`;
    }

    return '';
  }

  // ── YOL VERGİSİ ─────────────────────────────────────────────────────────
  function calcYol() {
    const nov      = _rv('yol-nov') || 'minik';
    const sm3      = _v('yol-sm3');
    const ton      = _v('yol-ton');
    const oturacaq = _v('yol-oturacaq');

    if (nov === 'minik'   && !sm3)      return '';
    if (nov === 'yuk'     && !ton)      return '';
    if (nov === 'avtobus' && !oturacaq) return '';

    const r = VC.calcYolVergisi({ nov, sm3, ton, oturacaq });
    return `<div class="result-box"><h4>📊 Yol Vergisi</h4>
      <div class="r-row"><span>Aylıq vergi</span><span>${fmt(r.aylik)}</span></div>
      <div class="r-row total"><span>İllik vergi</span><span>${fmt(r.illik)}</span></div>
      </div>
      <div class="alert alert-info">ℹ️ Yanacaqda ödənilən yol vergisi bu məbləğdən ayrı hesablanır.</div>
      <p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  // ── ƏMLAK SATIŞI ─────────────────────────────────────────────────────────
  function calcEmlakSatis() {
    const nov     = _rv('es-nov')    || 'yasayis';
    const muddet  = _rv('es-muddet') || '3plus';

    if (nov === 'yasayis' && muddet === '3plus') {
      return `<div class="result-box"><h4>📊 Əmlak Satışı Vergisi</h4>
        <div class="r-row free"><span>Vergi məbləği</span><span>TAM AZAD — 0,00 ₼</span></div>
        </div>
        <div class="alert alert-success">✅ 3 il yaşayış qeydiyyatı şərti yerinə yetirildiyi üçün vergi tətbiq edilmir (VM m.102.1.22).</div>
        <p class="disclaimer">ℹ️ Diqqət: bu MÜLKİYYƏT deyil, YAŞAYIŞ QEYDİYYATI müddətidir.</p>`;
    }

    const sahe = _v('es-sahe');
    const zona = _v('es-zona') || 1.0;
    if (!sahe) return '';

    const r = VC.calcEmlakSatis({ nov, muddet, sahe, zona });
    return `<div class="result-box"><h4>📊 Əmlak Satışı Vergisi</h4>
      <div class="r-row"><span>Ümumi sahə</span><span>${sahe} m²</span></div>
      ${r.azadSahe > 0    ? `<div class="r-row green"><span>Vergisiz sahə (ilk 30 m²)</span><span>${r.azadSahe} m²</span></div>` : ''}
      ${r.vergiliSahe > 0 ? `<div class="r-row"><span>Vergiləndirilən sahə</span><span>${r.vergiliSahe} m²</span></div>`         : ''}
      <div class="r-row total"><span>Vergi məbləği</span><span>${fmt(r.vergi)}</span></div>
      </div>
      ${r.izah ? `<div class="alert alert-info">ℹ️ ${r.izah}</div>` : ''}
      <p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  // ── SABİT MƏBLƏĞ ─────────────────────────────────────────────────────────
  function calcSabit() {
    const feal     = _sv('sabit-feal') || 'berber';
    const zona     = _sv('sabit-zona') || 'orta';
    const oturacaq = _v('sabit-oturacaq');
    const ton      = _v('sabit-ton');
    const r = VC.calcSabitMeblег({ feal, zona, oturacaq, ton });
    return `<div class="result-box"><h4>📊 Sabit Məbləğ Vergisi</h4>
      <div class="r-row total"><span>Aylıq vergi</span><span>${fmt(r.vergi)}</span></div>
      <div class="r-row red"><span>DSMF (sabit)</span><span>− ${fmt(r.dsmf)}</span></div>
      <div class="r-row red"><span>İTS (sabit)</span><span>− ${fmt(r.its)}</span></div>
      <div class="r-row net"><span>Cəmi aylıq yük</span><span>${fmt(r.cumle)}</span></div>
      <div class="r-row"><span>İllik ödəniş</span><span>${fmt(r.illik)}</span></div>
      </div>
      <div class="alert alert-info">ℹ️ Bəyannamə tələb etmir. Ən sadə vergi rejimi.</div>
      <p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  // ── TORPAQ ───────────────────────────────────────────────────────────────
  function calcTorpaq() {
    const torpaqNov = _sv('torpaq-nov')   || 'senaye';
    const erazi     = _sv('torpaq-erazi') || 'baki';
    const sahe      = _v('torpaq-sahe');
    if (!sahe) return '';
    const r = VC.calcTorpaq({ torpaqNov, erazi, sahe });
    return `<div class="result-box"><h4>📊 Torpaq Vergisi (İllik)</h4>
      <div class="r-row"><span>Sahə</span><span>${sahe} m²</span></div>
      <div class="r-row"><span>Dərəcə</span><span>${r.derece} AZN/m²/il</span></div>
      <div class="r-row total"><span>İllik vergi</span><span>${fmt(r.illik)}</span></div>
      <div class="r-row"><span>I ödəniş (15 avqust)</span><span>${fmt(r.pay1)}</span></div>
      <div class="r-row"><span>II ödəniş (15 noyabr)</span><span>${fmt(r.pay2)}</span></div>
      </div><p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  // ── ƏMLAK İLLİK ──────────────────────────────────────────────────────────
  function calcEmlakIllik() {
    const emlakNov  = _sv('ei-nov')   || 'menzil';
    const erazi     = _sv('ei-erazi') || 'baki';
    let zonaEmsali  = 1.0;
    if (erazi === 'baki') {
      const zonaVal = _sv('ei-zona');
      if      (zonaVal === 'atraf')  zonaEmsali = 0.7;
      else if (zonaVal === 'merkez') zonaEmsali = 1.5;
      else                           zonaEmsali = 1.0;
    }
    const sahe   = _v('ei-sahe');
    const guzest = _cb('ei-guzest');
    if (!sahe) return '';
    const r = VC.calcEmlakIllik({ emlakNov, erazi, zonaEmsali, sahe, guzest });
    return `<div class="result-box"><h4>📊 Əmlak Vergisi (İllik)</h4>
      <div class="r-row"><span>Ümumi sahə</span><span>${sahe} m²</span></div>
      ${r.azadSahe > 0 ? `<div class="r-row green"><span>Vergisiz sahə (ilk 30 m²)</span><span>${r.azadSahe} m²</span></div>` : ''}
      <div class="r-row"><span>Vergiləndirilən sahə</span><span>${r.vergiliSahe} m²</span></div>
      <div class="r-row"><span>Dərəcə</span><span>${r.derece} AZN/m²/il</span></div>
      <div class="r-row total"><span>İllik vergi</span><span>${fmt(r.illik)}</span></div>
      <div class="r-row"><span>I ödəniş (15 avqust)</span><span>${fmt(r.pay1)}</span></div>
      <div class="r-row"><span>II ödəniş (15 noyabr)</span><span>${fmt(r.pay2)}</span></div>
      </div><p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  // ── ƏDV ─────────────────────────────────────────────────────────────────
  function calcEdvUI() {
    const satislar18  = _v('edv-satis18');
    const satislar0   = _v('edv-satis0');
    const satislarAzad = _v('edv-azad');
    const alislar18   = _v('edv-alis18');
    const artiqOdenis = _v('edv-artiq');

    if (!satislar18 && !satislar0 && !satislarAzad && !alislar18) {
      return '<div class="calc-placeholder">💡 Aylıq satış və alış məbləğlərini daxil edin</div>';
    }

    const r = VC.calcEdv({ satislar18, satislar0, satislarAzad, alislar18, artiqOdenis });

    let html = `<div class="result-box"><h4>📊 ƏDV Hesablaması (Forma 400)</h4>
      <div class="r-section-label">SATIŞLAR</div>
      ${satislar18  > 0 ? `<div class="r-row"><span>18%-li satışlar</span><span>${fmt(r.satislar18)}</span></div>` : ''}
      ${satislar0   > 0 ? `<div class="r-row"><span>0% ixrac satışları</span><span>${fmt(r.satislar0)}</span></div>` : ''}
      ${satislarAzad > 0 ? `<div class="r-row"><span>Azad satışlar</span><span>${fmt(r.satislarAzad)}</span></div>` : ''}
      <div class="r-row"><span>Ümumi dövriyyə</span><span>${fmt(r.umumDovriyye)}</span></div>
      <div class="r-row red"><span>Çıxış ƏDV (18%)</span><span>${fmt(r.cixisEdv)}</span></div>
      <div class="r-divider"></div>
      <div class="r-section-label">ALIŞLAR</div>
      <div class="r-row green"><span>Giriş ƏDV (kredit)</span><span>− ${fmt(r.girisEdv)}</span></div>
      ${artiqOdenis > 0 ? `<div class="r-row green"><span>Əvvəlki dövr artığı</span><span>− ${fmt(r.artiqOdenis)}</span></div>` : ''}
      <div class="r-divider"></div>`;

    if (r.odenilesek > 0) {
      html += `<div class="r-row total"><span>Ödəniləcək ƏDV</span><span>${fmt(r.odenilesek)}</span></div>
      </div>
      <div class="alert alert-warn">📅 Forma 400 — növbəti ayın <strong>20-nə qədər</strong> DVX-ə təqdim edin və ödəyin.</div>`;
    } else if (r.artiq > 0) {
      html += `<div class="r-row net"><span>Artıq ödəniş (keçirilir)</span><span>${fmt(r.artiq)}</span></div>
      </div>
      <div class="alert alert-success">✅ Bu ay ödəmə yoxdur — ${fmt(r.artiq)} gələn aya keçirilir (VM m.175).</div>`;
    } else {
      html += `<div class="r-row net"><span>Ödəniləcək ƏDV</span><span>0,00 ₼</span></div>
      </div>`;
    }

    return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi · VM m.168 · <a href="https://e-taxes.gov.az">e-taxes.gov.az</a></p>`;
  }

  // ── calcMenfeetUI ─────────────────────────────────────────────────────────
  function calcMenfeetUI() {
    const gelir   = _v('mf-gelir');
    const xercler = _v('mf-xercler');
    const amortz  = _v('mf-amortz');
    const nov     = _sv('mf-nov') || 'umumi';
    const cari    = _v('mf-cari');
    const menbe   = _v('mf-menbe');

    if (!gelir) {
      return '<div class="calc-placeholder">💡 Ümumi gəliri daxil edin</div>';
    }

    const r = VC.calcMenfeet({ gelir, xercler, amortz, nov, cari, menbe });
    const derecePct = (r.derece * 100).toFixed(0);
    const effStr    = r.effPct.toFixed(1);

    let html = `<div class="result-box"><h4>📊 Mənfəət Vergisi — ${nov === 'bank' ? 'Bank/Sığorta (30%)' : 'Ümumi (20%)'}</h4>
      <div class="r-section-label">GƏLİR VƏ XƏRCLƏR</div>
      <div class="r-row"><span>Ümumi gəlir</span><span>${fmt(r.gelir)}</span></div>
      ${r.xercler > 0 ? `<div class="r-row green"><span>Gəlirdən çıxılan xərclər</span><span>− ${fmt(r.xercler)}</span></div>` : ''}
      ${r.amortz  > 0 ? `<div class="r-row green"><span>Amortizasiya xərcləri</span><span>− ${fmt(r.amortz)}</span></div>` : ''}
      <div class="r-row"><span>Vergitutma bazası</span><span><strong>${fmt(r.baza)}</strong></span></div>
      <div class="r-divider"></div>
      <div class="r-section-label">VERGİ HESABLAMASI</div>
      <div class="r-row red"><span>Mənfəət vergisi (${derecePct}%)</span><span>${fmt(r.hesablanmis)}</span></div>`;

    if (r.cari > 0)  html += `<div class="r-row green"><span>Cari ödənişlər (il ərzində)</span><span>− ${fmt(r.cari)}</span></div>`;
    if (r.menbe > 0) html += `<div class="r-row green"><span>Mənbədə tutulmuş vergi</span><span>− ${fmt(r.menbe)}</span></div>`;

    html += '<div class="r-divider"></div>';

    if (r.odenilesek > 0) {
      html += `<div class="r-row total"><span>Ödəniləcək (mart 31-nə qədər)</span><span>${fmt(r.odenilesek)}</span></div>
      <div class="r-row"><span>Effektiv vergi yükü</span><span>${effStr}%</span></div>
      </div>
      <div class="alert alert-warn">📅 Forma 101 — <strong>31 mart</strong>-a qədər e-taxes.gov.az vasitəsilə təqdim edin və ödəyin.</div>`;
    } else if (r.artiq > 0) {
      html += `<div class="r-row net"><span>Artıq ödəniş (geri qaytarılır)</span><span>${fmt(r.artiq)}</span></div>
      </div>
      <div class="alert alert-success">✅ Artıq ödəniş var — ${fmt(r.artiq)} geri qaytarılması tələb oluna bilər (VM m.87).</div>`;
    } else {
      html += `<div class="r-row net"><span>Ödəniləcək</span><span>0,00 ₼</span></div></div>`;
    }

    if (r.baza === 0 && r.gelir > 0) {
      html += `<div class="alert alert-warn">⚠️ Xərclər gəlirdən artıqdır — zərər yaranıb. Bu zərər növbəti 5 il ərzinə keçirilə bilər (VM m.130).</div>`;
    }

    return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi · VM m.104–133 · <a href="https://e-taxes.gov.az">e-taxes.gov.az</a></p>`;
  }

  // ── renderMaas ───────────────────────────────────────────────────────────
  function renderMaas(r, showIsg) {
    const rejimLabel = r.rejim === 'B' ? 'Rejim B (Dövlət/Neft-qaz)' : 'Rejim A (Özəl sektor)';
    const pct = r.brut > 0 ? (r.cumle / r.brut * 100).toFixed(1) : '0.0';
    let html = `<div class="result-box"><h4>📊 Maaş Vergisi · ${rejimLabel}</h4>
      <div class="r-row"><span>Brüt maaş</span><span>${fmt(r.brut)}</span></div>`;
    if (r.guzest   > 0) html += `<div class="r-row green"><span>Standart güzəşt (m.102.1.1)</span><span>− ${fmt(r.guzest)}</span></div>`;
    if (r.stMax    > 0) html += `<div class="r-row green"><span>Status güzəşti — MAX qrupu (m.102.7)</span><span>− ${fmt(r.stMax)}</span></div>`;
    if (r.stHimaye > 0) html += `<div class="r-row green"><span>Himayə güzəşti (m.102.5)</span><span>− ${fmt(r.stHimaye)}</span></div>`;
    html += `<div class="r-row"><span>Vergi bazası</span><span><strong>${fmt(r.baza)}</strong></span></div>
      <div class="r-row red"><span>Gəlir vergisi</span><span>− ${fmt(r.gv)}</span></div>
      <div class="r-row red"><span>DSMF (işçi)</span><span>− ${fmt(r.dsmf)}</span></div>
      <div class="r-row red"><span>İşsizlik sığortası</span><span>− ${fmt(r.issizlik)}</span></div>
      <div class="r-row red"><span>İTS</span><span>− ${fmt(r.its)}</span></div>
      <div class="r-row total"><span>Cəmi tutulma (${pct}%)</span><span>− ${fmt(r.cumle)}</span></div>
      <div class="r-row net"><span>Əldə qalan (net maaş)</span><span>${fmt(r.net)}</span></div>
      </div>`;
    if (showIsg && r.isgDsmf != null) {
      html += `<div class="isg-block"><h5>🏢 İşəgötürənin əlavə yükü</h5>
        <div class="r-row red"><span>DSMF (işəgötürən)</span><span>+ ${fmt(r.isgDsmf)}</span></div>
        <div class="r-row red"><span>İşsizlik</span><span>+ ${fmt(r.isgIssizlik)}</span></div>
        <div class="r-row red"><span>İTS</span><span>+ ${fmt(r.isgIts)}</span></div>
        <div class="r-row total"><span>Əlavə yük</span><span>+ ${fmt(r.isgCumle)}</span></div>
        <div class="r-row net"><span>Ümumi işəgötürən xərci</span><span>${fmt(r.totalXerc)}</span></div>
        </div>`;
    }
    if (r.brut < 400) html += `<div class="alert alert-warn">⚠️ Brüt maaş minimum əmək haqqından (400 AZN) aşağıdır.</div>`;
    return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi. <a href="https://e-taxes.gov.az">e-taxes.gov.az</a></p>`;
  }

  // ── renderIcare ──────────────────────────────────────────────────────────
  function renderIcare(r) {
    const pct = (r.derece * 100).toFixed(0);
    let html = `<div class="result-box"><h4>📊 İcarə Vergisi</h4>
      <div class="r-row"><span>Aylıq icarə</span><span>${fmt(r.meblug)}</span></div>
      <div class="r-row"><span>Vergi dərəcəsi</span><span>${pct}%</span></div>
      <div class="r-row red"><span>Aylıq vergi</span><span>− ${fmt(r.vergi)}</span></div>
      <div class="r-row net"><span>Əldə qalan (aylıq)</span><span>${fmt(r.net)}</span></div>
      <div class="r-row"><span>İllik vergi</span><span>${fmt(r.vergIllik)}</span></div>
      <div class="r-row"><span>İllik əldə qalan</span><span>${fmt(r.netIllik)}</span></div>
      </div>`;
    if (r.menbedetutur) {
      html += `<div class="alert alert-success">✅ Hüquqi icarəçi vergini mənbədə tutur — bəyannamə lazım deyil.</div>`;
    } else {
      html += `<div class="alert alert-warn">⚠️ Fiziki şəxs icarəçi ilə müqavilədə vergi il sonunda bəyannamə ilə ödənilir.</div>`;
    }
    return html + `<p class="disclaimer">ℹ️ 2026 Vergi Məcəlləsi.</p>`;
  }

  return {
    init,
    getCurrentId: () => currentId,
    selectById:   (id) => selectTax(id),
    openToolPub:  (t)  => openTool(t),
  };
})();

document.addEventListener('DOMContentLoaded', App.init);
