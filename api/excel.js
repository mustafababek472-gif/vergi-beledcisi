'use strict';

const XLSX = require('xlsx');

function generateBeyanname(data) {
  const {
    il = 2025, ad = '', soyad = '', ataAdi = '', fin = '', voen = '',
    vergiOrgani = '', rejim = 'A', esasIs = true, qeyriRez = false,
    statuslar = {}, muzdu = {}, icare = {}, dividend = {}, xidmet = {}
  } = data;

  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Bəyannamə ────────────────────────────────────────────────────
  const rows = [];
  const merge = [];     // birləşdirilən hücrələr
  const cols = [{ wch: 6 }, { wch: 52 }, { wch: 18 }, { wch: 18 }];

  function push(row) { rows.push(row); }
  function pushBlank() { rows.push([]); }

  function sectionHeader(title) {
    const r = rows.length;
    push([title, '', '', '']);
    merge.push({ s: { r, c: 0 }, e: { r, c: 3 } });
  }

  function tableHeader() {
    push(['Sıra №', 'Göstərici', `${il}-ci il (AZN)`, 'Qeyd']);
  }

  function row(sira, gosterici, meblug, qeyd = '') {
    push([sira, gosterici, meblug === 0 ? 0 : meblug || '', qeyd]);
  }

  // ─── Başlıq ───────────────────────────────────────────────────────────────
  const r0 = rows.length;
  push(['FİZİKİ ŞƏXSLƏR ÜÇÜN GƏLİR VERGİSİ BƏYANNAMƏSI', '', '', '']);
  merge.push({ s: { r: r0, c: 0 }, e: { r: r0, c: 3 } });

  const r1 = rows.length;
  push([`Hesabat ili: ${il}   |   Bəyannamənin növü: İllik`, '', '', '']);
  merge.push({ s: { r: r1, c: 0 }, e: { r: r1, c: 3 } });

  pushBlank();

  // ─── Şəxsi məlumatlar ────────────────────────────────────────────────────
  push(['Ad:', ad, 'Soyad:', soyad]);
  push(['Ata adı:', ataAdi, 'FIN:', fin]);
  push(['VÖEN:', voen, 'Vergi orqanı:', vergiOrgani]);
  push(['Vergi rejimi:', rejim === 'A' ? 'Rejim A (Özəl/Qeyri-neft)' : 'Rejim B (Dövlət/Neft-qaz)', 'Əsas iş yeri:', esasIs ? 'Bəli' : 'Xeyr']);
  pushBlank();

  // ── I. GƏLİRLƏR ───────────────────────────────────────────────────────────
  sectionHeader('I. GƏLİRLƏR (VM m.96–98)');
  tableHeader();

  const muzduIllik = (muzdu.aylar || []).reduce((s, v) => s + (+v || 0), 0);
  const icareIllik = (+icare.meblug || 0) * (+icare.ay || 0);
  const dividendIllik = +dividend.meblug || 0;
  const xidmetIllik = +xidmet.meblug || 0;
  const cemiGelir = muzduIllik + icareIllik + dividendIllik + xidmetIllik;

  row('010', 'Muzdlu işdən gəlir (illik brüt maaş)', muzduIllik);
  row('020', 'İcarə gəliri', icareIllik);
  row('030', 'Dividend gəliri', dividendIllik);
  row('040', 'Xidmət haqqı (mülki-hüquqi müqavilə)', xidmetIllik);
  row('050', 'Digər gəlirlər', 0);
  row('060', 'CƏMİ GƏLİR (010+020+030+040+050)', cemiGelir, '');
  pushBlank();

  // ── II. GÜZƏŞTLƏR ─────────────────────────────────────────────────────────
  sectionHeader('II. GÜZƏŞTLƏR VƏ AZADOLMALAR (VM m.102)');
  tableHeader();

  // Standart güzəşt: yalnız muzdu üçün, hər ay brüt ≤ 2500 olan aylar
  const muzduAylar = muzdu.aylar || [];
  const standartAylar = esasIs && !qeyriRez
    ? muzduAylar.filter(b => (+b || 0) <= 2500).length
    : 0;
  const standartGuzest = standartAylar * 200;

  const { sehid = false, qahraman = false, elil = false, kocgun = false, himaye = false } = statuslar;
  const stMax = qeyriRez ? 0 : Math.max(
    sehid ? 800 : 0,
    qahraman ? 400 : 0,
    elil ? 200 : 0,
    kocgun ? 100 : 0
  );

  // Status güzəşti: hər ay tətbiq olunur (muzdu olan ay sayı)
  const muzduAySayi = muzduAylar.filter(b => (+b || 0) > 0).length || 0;
  const statusGuzest = stMax * muzduAySayi;
  const himayeGuzest = (!qeyriRez && himaye) ? 50 * muzduAySayi : 0;
  const cemiGuzest = standartGuzest + statusGuzest + himayeGuzest;

  row('070', `Standart güzəşt (200 AZN × ${standartAylar} ay) — VM m.102.1.1`, standartGuzest,
    standartAylar > 0 ? '' : 'Şərt ödənilmir');
  row('080', `Status güzəşti (${stMax} AZN × ${muzduAySayi} ay) — VM m.102.2-4`, statusGuzest,
    stMax > 0 ? `MAX: ${stMax} AZN/ay` : 'Status yoxdur');
  row('090', `Himayə güzəşti (50 AZN × ${muzduAySayi} ay) — VM m.102.5`, himayeGuzest);
  row('100', 'CƏMİ GÜZƏŞT (070+080+090)', cemiGuzest);
  pushBlank();

  // ── III. VERGİ BAZASI VƏ HESABLANMIŞ VERGİ ───────────────────────────────
  sectionHeader('III. VERGİ BAZASI VƏ HESABLANMIŞ VERGİ');
  tableHeader();

  const vergiBazasi = Math.max(0, cemiGelir - cemiGuzest);
  row('110', 'VERGİ BAZASI (060 − 100)', vergiBazasi);

  // Gəlir vergisi hesablaması (illik baza üzrə)
  let hesabGV = 0;
  if (rejim === 'A') {
    if (vergiBazasi <= 2500) {
      hesabGV = vergiBazasi * 0.03;
    } else if (vergiBazasi <= 8000) {
      hesabGV = 75 + (vergiBazasi - 2500) * 0.10;
    } else {
      hesabGV = 625 + (vergiBazasi - 8000) * 0.14;
    }
  } else {
    if (vergiBazasi <= 2500) {
      hesabGV = vergiBazasi * 0.14;
    } else {
      hesabGV = 350 + (vergiBazasi - 2500) * 0.25;
    }
  }

  // İcarə vergisi
  const icareVergi = icareIllik * (
    (icare.mulkNov === 'yasayis' && icare.icereciNov === 'fiziki') ? 0.10 : 0.14
  );
  const dividendVergi = dividendIllik * 0.10;
  const xidmetVergi = xidmetIllik * (qeyriRez ? 0.25 : (rejim === 'A' ? 0.10 : 0.14));

  row('120', 'Hesablanmış gəlir vergisi (muzdlu iş)', +hesabGV.toFixed(2));
  row('125', 'Hesablanmış icarə vergisi', +icareVergi.toFixed(2));
  row('126', 'Hesablanmış dividend vergisi', +dividendVergi.toFixed(2));
  row('127', 'Hesablanmış xidmət haqqı vergisi', +xidmetVergi.toFixed(2));
  const cemiHesab = hesabGV + icareVergi + dividendVergi + xidmetVergi;
  row('130', 'CƏMİ HESABLANMIŞ VERGİ (120+125+126+127)', +cemiHesab.toFixed(2));
  pushBlank();

  // ── IV. MƏNBƏDƏ TUTULAN VERGİLƏR ─────────────────────────────────────────
  sectionHeader('IV. MƏNBƏDƏ TUTULAN VERGİLƏR');
  tableHeader();

  // Muzdlu işdən mənbədə tutulan (işəgötürən tutmuşdur)
  let muzduMenbede = 0;
  muzduAylar.forEach(brut => {
    const b = +brut || 0;
    if (!b) return;
    const guzest = (b <= 2500 && esasIs && !qeyriRez) ? 200 : 0;
    const stAzad = qeyriRez ? 0 : stMax + (himaye ? 50 : 0);
    const baza = Math.max(0, b - guzest - stAzad);
    let gv = 0;
    if (rejim === 'A') {
      if (baza <= 2500) gv = baza * 0.03;
      else if (baza <= 8000) gv = 75 + (baza - 2500) * 0.10;
      else gv = 625 + (baza - 8000) * 0.14;
    } else {
      if (baza <= 2500) gv = baza * 0.14;
      else gv = 350 + (baza - 2500) * 0.25;
    }
    muzduMenbede += gv;
  });

  const icareMenbede = icare.icereciNov === 'huquqi' ? icareVergi : 0;
  const dividendMenbede = dividendVergi;
  const cemiMenbede = muzduMenbede + icareMenbede + dividendMenbede;

  row('140', 'Muzdlu işdən mənbədə tutulan vergi', +muzduMenbede.toFixed(2), 'İşəgötürən tutub');
  row('150', 'İcarədən mənbədə tutulan vergi', +icareMenbede.toFixed(2),
    icare.icereciNov === 'huquqi' ? 'Hüquqi şəxs icarəçi tutub' : 'Fiziki şəxs — mənbədə tutulmayıb');
  row('155', 'Dividenddən mənbədə tutulan vergi', +dividendMenbede.toFixed(2), 'Şirkət tutub');
  row('160', 'CƏMİ MƏNBƏDƏ TUTULAN (140+150+155)', +cemiMenbede.toFixed(2));
  pushBlank();

  // ── V. NƏTİCƏ ─────────────────────────────────────────────────────────────
  sectionHeader('V. NƏTİCƏ');
  tableHeader();

  const ferq = cemiHesab - cemiMenbede;
  row('170', 'Əlavə ödənilməli vergi (130 − 160)', ferq > 0 ? +ferq.toFixed(2) : 0,
    ferq > 0 ? '⚠️ Ödəmə tələb olunur' : '');
  row('180', 'Artıq ödənilmiş vergi (160 − 130)', ferq < 0 ? +(-ferq).toFixed(2) : 0,
    ferq < 0 ? '✅ Geri qaytarma tələb oluna bilər' : '');
  pushBlank();

  push(['Bəyannaməni verən şəxs:', `${ad} ${soyad}`, 'Tarix:', new Date().toLocaleDateString('az-AZ')]);
  pushBlank();
  push(['', 'Bu bəyannamə "Vergi Bələdçisi" proqramı vasitəsilə hazırlanmışdır.', '', '']);
  push(['', 'Rəsmi təqdim üçün DVX elektron kabinetindən istifadə edin: e-taxes.gov.az', '', '']);

  // ─── Vərəq yarat ─────────────────────────────────────────────────────────
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = cols;
  ws['!merges'] = merge;

  // Stil üçün genişliklər
  applyStyles(ws, rows);

  XLSX.utils.book_append_sheet(wb, ws, 'Bəyannamə');

  // ── Sheet 2: Aylıq Maaş Cədvəli ──────────────────────────────────────────
  if (muzduAylar.some(b => (+b || 0) > 0)) {
    const aylar = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                   'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];

    const mRows = [
      [`${il}-ci il Aylıq Maaş Hesablaması`, '', '', '', '', '', '', ''],
      ['Ay', 'Brüt (AZN)', 'Güzəşt', 'Vergi bazası', 'GV', 'DSMF', 'İTS', 'İşsizlik', 'Net'],
    ];

    let totBrut = 0, totGV = 0, totDSMF = 0, totITS = 0, totIss = 0, totNet = 0;

    muzduAylar.forEach((brut, i) => {
      const b = +brut || 0;
      if (!b) { mRows.push([aylar[i], 0, 0, 0, 0, 0, 0, 0, 0]); return; }

      const guzest = (b <= 2500 && esasIs && !qeyriRez) ? 200 : 0;
      const stAzad = qeyriRez ? 0 : stMax + (himaye ? 50 : 0);
      const baza = Math.max(0, b - guzest - stAzad);

      let gv = 0;
      if (rejim === 'A') {
        if (baza <= 2500) gv = baza * 0.03;
        else if (baza <= 8000) gv = 75 + (baza - 2500) * 0.10;
        else gv = 625 + (baza - 8000) * 0.14;
      } else {
        if (baza <= 2500) gv = baza * 0.14;
        else gv = 350 + (baza - 2500) * 0.25;
      }

      let dsmf = 0;
      if (rejim === 'A') {
        if (b <= 200) dsmf = b * 0.03;
        else if (b <= 8000) dsmf = 6 + (b - 200) * 0.10;
        else dsmf = 786 + (b - 8000) * 0.10;
      } else {
        dsmf = b * 0.03;
      }

      const its = b <= 2500 ? b * 0.02 : 50 + (b - 2500) * 0.005;
      const iss = b * 0.005;
      const net = b - gv - dsmf - its - iss;

      totBrut += b; totGV += gv; totDSMF += dsmf; totITS += its; totIss += iss; totNet += net;
      mRows.push([aylar[i], b, guzest + stAzad, +baza.toFixed(2), +gv.toFixed(2),
                  +dsmf.toFixed(2), +its.toFixed(2), +iss.toFixed(2), +net.toFixed(2)]);
    });

    mRows.push(['CƏMİ', +totBrut.toFixed(2), '', '', +totGV.toFixed(2),
                +totDSMF.toFixed(2), +totITS.toFixed(2), +totIss.toFixed(2), +totNet.toFixed(2)]);

    const ws2 = XLSX.utils.aoa_to_sheet(mRows);
    ws2['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 14 },
                    { wch: 10 }, { wch: 10 }, { wch: 8 }, { wch: 12 }, { wch: 12 }];
    ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Aylıq Maaş');
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

function applyStyles(ws) {
  // SheetJS Community Edition stilləri dəstəkləmir — sadə format
  // Pro versiyada cell.s.fill, .font, .border işləyir
}

module.exports = { generateBeyanname };
