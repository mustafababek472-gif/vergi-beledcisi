'use strict';
// ═══════════════════════════════════════════════════════════════════════════
// Şirkət / Sahibkar Profili — localStorage
// ═══════════════════════════════════════════════════════════════════════════
const Profil = (() => {

  const KEY = 'vb3_profil';

  const DEFAULT = {
    tip:        'sirket',  // sirket | sahib
    ad:         '',
    voen:       '',
    unvan:      '',
    email:      '',
    telefon:    '',
    vergiNovu:  'umumi',   // umumi | bank | sv | sabit
    isciSayi:   '',
    logo:       '',
  };

  let data = load();

  function load() {
    try {
      return Object.assign({}, DEFAULT, JSON.parse(localStorage.getItem(KEY) || '{}'));
    } catch { return { ...DEFAULT }; }
  }

  function save(obj) {
    data = Object.assign({}, data, obj);
    localStorage.setItem(KEY, JSON.stringify(data));
    document.dispatchEvent(new CustomEvent('profil-updated', { detail: data }));
  }

  function get() { return { ...data }; }

  function mount(container) {
    render(container);
  }

  function render(container) {
    const d = data;
    container.innerHTML = `
<div class="pr-shell">
  <div class="pr-header">
    <h2 class="pr-title">⚙️ Şirkət / Sahibkar Profili</h2>
    <p class="pr-sub">Məlumatlar yalnız bu cihazda saxlanılır — serverə göndərilmir.</p>
  </div>

  <div class="pr-card">
    <div class="pr-section-title">Əsas məlumatlar</div>
    <div class="pr-grid">
      <div class="pr-field pr-span2">
        <label>Növ</label>
        <div class="pr-radio-row">
          <label class="pr-radio ${d.tip==='sirket'?'sel':''}">
            <input type="radio" name="pr-tip" value="sirket" ${d.tip==='sirket'?'checked':''}>
            🏢 Hüquqi şəxs (MMC/ASC)
          </label>
          <label class="pr-radio ${d.tip==='sahib'?'sel':''}">
            <input type="radio" name="pr-tip" value="sahib" ${d.tip==='sahib'?'checked':''}>
            👤 Fərdi sahibkar
          </label>
        </div>
      </div>
      <div class="pr-field">
        <label>Şirkət / Sahibkar adı</label>
        <input id="pr-ad" class="bey-input" value="${esc(d.ad)}" placeholder="ABC MMC">
      </div>
      <div class="pr-field">
        <label>VÖEN</label>
        <input id="pr-voen" class="bey-input" value="${esc(d.voen)}" placeholder="1234567890" maxlength="10">
      </div>
      <div class="pr-field">
        <label>Hüquqi ünvan</label>
        <input id="pr-unvan" class="bey-input" value="${esc(d.unvan)}" placeholder="Bakı, Nərimanov r., ...">
      </div>
      <div class="pr-field">
        <label>Vergi orqanı / növü</label>
        <select id="pr-vergiNovu" class="bey-input">
          <option value="umumi"  ${d.vergiNovu==='umumi' ?'selected':''}>Ümumi vergi rejimi (GV + ƏDV)</option>
          <option value="bank"   ${d.vergiNovu==='bank'  ?'selected':''}>Bank / Sığorta (30%)</option>
          <option value="sv"     ${d.vergiNovu==='sv'    ?'selected':''}>Sadələşdirilmiş vergi rejimi</option>
          <option value="sabit"  ${d.vergiNovu==='sabit' ?'selected':''}>Sabit məbləğ vergisi</option>
        </select>
      </div>
    </div>
  </div>

  <div class="pr-card">
    <div class="pr-section-title">Əlaqə</div>
    <div class="pr-grid">
      <div class="pr-field">
        <label>E-poçt</label>
        <input id="pr-email" class="bey-input" type="email" value="${esc(d.email)}" placeholder="info@sirket.az">
      </div>
      <div class="pr-field">
        <label>Telefon</label>
        <input id="pr-telefon" class="bey-input" value="${esc(d.telefon)}" placeholder="+994 50 000 00 00">
      </div>
      <div class="pr-field">
        <label>İşçi sayı (təxmini)</label>
        <input id="pr-isci" class="bey-input" type="number" value="${esc(d.isciSayi)}" placeholder="10" min="0">
      </div>
    </div>
  </div>

  <div class="pr-actions">
    <button id="pr-save" class="pr-btn pr-btn-save">💾 Yadda saxla</button>
    <button id="pr-clear" class="pr-btn pr-btn-clear">🗑 Sıfırla</button>
  </div>

  <div id="pr-toast" class="pr-toast" style="display:none">✅ Profil yadda saxlandı!</div>
</div>`;

    // Radio tip
    container.querySelectorAll('input[name="pr-tip"]').forEach(r => {
      r.addEventListener('change', () => {
        container.querySelectorAll('.pr-radio').forEach(el => el.classList.remove('sel'));
        r.closest('.pr-radio').classList.add('sel');
      });
    });

    container.querySelector('#pr-save').addEventListener('click', () => {
      save({
        tip:        container.querySelector('input[name="pr-tip"]:checked')?.value || 'sirket',
        ad:         container.querySelector('#pr-ad').value.trim(),
        voen:       container.querySelector('#pr-voen').value.trim(),
        unvan:      container.querySelector('#pr-unvan').value.trim(),
        vergiNovu:  container.querySelector('#pr-vergiNovu').value,
        email:      container.querySelector('#pr-email').value.trim(),
        telefon:    container.querySelector('#pr-telefon').value.trim(),
        isciSayi:   container.querySelector('#pr-isci').value,
      });
      const toast = container.querySelector('#pr-toast');
      toast.style.display = 'block';
      setTimeout(() => { toast.style.display = 'none'; }, 2500);
    });

    container.querySelector('#pr-clear').addEventListener('click', () => {
      if (confirm('Profil məlumatları silinsin?')) {
        localStorage.removeItem(KEY);
        data = { ...DEFAULT };
        render(container);
      }
    });
  }

  function esc(s) {
    return (s || '').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }

  return { mount, get, save };
})();
