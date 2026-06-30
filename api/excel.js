'use strict';

const XLSX = require('xlsx');

function generateBeyanname(data) {
  const {
    il = 2025, ad = '', soyad = '', ataAdi = '', fin = '', voen = '',
    vergiOrgani = '', rejim = 'A', esasIs = true, qeyriRez = false,
    statuslar = {}, muzdu = {}, icare = {}, dividend = {}, xidmet = {}
  } = data;

  const wb = XLSX.utils.book_new();

  // ── Hesablamalar ──────────────────────────────────────────────────────────
  const muzduAylar = muzdu.aylar || [];
  const muzduIllik = muzduAylar.reduce((s, v) => s + (+v || 0), 0);

  // İcarə
  const icareIllik = (+icare.meblug || 0) * (+icare.ay || 0);
  const icareYasayis = icare.mulkNov === 'yasayis' && icare.icereciNov === 'fiziki';
  const icareHuquqi  = icare.icereciNov === 'huquqi';
  const icareVergisi = icareIllik * (icareYasayis ? 0.10 : 0.14);
  // Mənbədə tutulmuş icarə: yalnız hüquqi şəxs icarəçi tutub
  const icareMenbede = icareHuquqi ? icareVergisi : 0;

  // Dividend
  const dividendAZ   = +dividend.meblug || 0;
  const dividendVergi = dividendAZ * 0.05;   // 5% mənbədə tutulur (VM 101.5)
  // Dividend çıxılmada da eyni məbləğ — AZ-da alınmış, mənbədə tutulmuş
  const dividendMenbede = dividendVergi;

  // Xidmət haqqı (MHM)
  const xidmetIllik = +xidmet.meblug || 0;
  const xidmetVergi = xidmetIllik * (qeyriRez ? 0.25 : (rejim === 'A' ? 0.10 : 0.14));

  // 1223 — ÜMUMİ GƏLİR
  // Muzdlu iş: mənbədə tutulmayan (xarici işəgötürən) kimi göstərilir (1220)
  // AZ işəgötürən — onsuz da sistem bilir, bəyannamə üçün informativ qeyd edilir
  const cem1203  = icareIllik;
  const cem1210  = dividendAZ;
  const cem1220  = esasIs ? 0 : muzduIllik;  // yalnız xarici işəgötürən varsa
  const cem1222  = xidmetIllik;
  const cem1223  = cem1203 + cem1210 + cem1220 + cem1222;

  // 1224 — Ümumi gəlirdən çıxılmalar (mənbədə tutulan)
  // 1224.1: Dividendlər mənbədə tutulmuş — bütün AZ-da alınmış dividend çıxılır
  const cem12241 = dividendMenbede;
  // 1224.2: İcarə mənbədə tutulmuş (hüquqi icarəçi)
  const cem12242 = icareMenbede;
  const cem1224  = cem12241 + cem12242;

  // 1225 — Çıxılmalardan sonra ümumi gəlir
  const cem1225  = Math.max(0, cem1223 - cem1224);

  // 1241 — Vergiyə cəlb olunan gəlir (qeyri-sahib üçün 1240 = 0)
  const cem1241  = cem1225;

  // 1242 — Güzəştlər (VM m.102) — Əlavə 3
  const { sehid = false, qahraman = false, elil = false, kocgun = false, himaye = false } = statuslar;
  const standartAylar = esasIs && !qeyriRez
    ? muzduAylar.filter(b => (+b || 0) > 0 && (+b || 0) <= 2500).length
    : 0;
  const standart1242 = standartAylar * 200;

  const stMax = qeyriRez ? 0 : Math.max(
    sehid    ? 800 : 0,
    qahraman ? 400 : 0,
    elil     ? 200 : 0,
    kocgun   ? 100 : 0
  );
  const muzduAySayi  = muzduAylar.filter(b => (+b || 0) > 0).length || 0;
  const status1242   = stMax * muzduAySayi;
  const himaye1242   = (!qeyriRez && himaye) ? 50 * muzduAySayi : 0;
  const cem1242      = standart1242 + status1242 + himaye1242;

  // 1245 — Güzəştdən sonra vergiyə cəlb olunan gəlir
  const cem1245 = Math.max(0, cem1241 - cem1242);

  // 1246 — GƏLİR VERGİSİ (VM m.101, qeyri-sahibkarlıq dərəcəsi)
  // Muzdlu iş + digər gəlirlər üzrə ümumi vergi
  const muzduVergiBaza = Math.max(0, muzduIllik - standart1242 - status1242 - himaye1242);
  let muzduGV = 0;
  if (rejim === 'A') {
    if (muzduVergiBaza <= 2500)       muzduGV = muzduVergiBaza * 0.03;
    else if (muzduVergiBaza <= 8000)  muzduGV = 75  + (muzduVergiBaza - 2500) * 0.10;
    else                               muzduGV = 625 + (muzduVergiBaza - 8000) * 0.14;
  } else {
    if (muzduVergiBaza <= 2500)       muzduGV = muzduVergiBaza * 0.14;
    else                               muzduGV = 350 + (muzduVergiBaza - 2500) * 0.25;
  }
  // İcarə vergisi (mənbədə tutulmamış hissə üzrə)
  const icareGV = icareVergisi - icareMenbede;
  // Dividend artıq 5% mənbədə tutulub → 1224.1-də çıxıldı, bəyannamədə əlavə GV yoxdur
  // Xidmət haqqı
  const xidmetGV = xidmetVergi;
  const cem1246  = +(muzduGV + icareGV + xidmetGV).toFixed(2);

  // 1247 — Azaldılmalı vergi (standart xarici krediт — istifadəçi doldurmur, 0)
  const cem1247 = 0;

  // 1248 — Ödənilməli gəlir vergisi (1246 - 1247)
  const cem1248 = Math.max(0, cem1246 - cem1247);

  // 1248-1 — Vergi agenti (işəgötürən) tərəfindən tutulmuş
  let cem12481 = 0;
  muzduAylar.forEach(brut => {
    const b = +brut || 0;
    if (!b) return;
    const guz = (b <= 2500 && esasIs && !qeyriRez) ? 200 : 0;
    const st  = qeyriRez ? 0 : stMax + (himaye ? 50 : 0);
    const baza = Math.max(0, b - guz - st);
    let gv = 0;
    if (rejim === 'A') {
      if (baza <= 2500)      gv = baza * 0.03;
      else if (baza <= 8000) gv = 75  + (baza - 2500) * 0.10;
      else                   gv = 625 + (baza - 8000) * 0.14;
    } else {
      if (baza <= 2500) gv = baza * 0.14;
      else              gv = 350 + (baza - 2500) * 0.25;
    }
    cem12481 += gv;
  });
  cem12481 = +cem12481.toFixed(2);

  // Final nəticə
  const farkOdenil = +(cem1248 - cem12481).toFixed(2);

  // ── Sheet 1: DVX Bəyannaməsi ──────────────────────────────────────────────
  const rows = [];
  const merge = [];
  const cols = [{ wch: 8 }, { wch: 58 }, { wch: 20 }, { wch: 22 }];

  function push(r) { rows.push(r); }
  function blank() { rows.push([]); }

  function hdr(text) {
    const r = rows.length;
    push([text, '', '', '']);
    merge.push({ s: { r, c: 0 }, e: { r, c: 3 } });
  }

  function tblHdr() {
    push(['Sıra kodu', 'Göstərici', 'Məbləğ (AZN)', 'Qeyd']);
  }

  function r(kod, ad2, meblug, qeyd = '') {
    push([kod, ad2, meblug === 0 ? 0 : (meblug || ''), qeyd]);
  }

  // ── Başlıq ───────────────────────────────────────────────────────────────
  const t0 = rows.length;
  push(['FİZİKİ ŞƏXSLƏR ÜÇÜN GƏLİR VERGİSİNİN BƏYANNAMƏSI', '', '', '']);
  merge.push({ s: { r: t0, c: 0 }, e: { r: t0, c: 3 } });
  const t1 = rows.length;
  push([`Hesabat ili: ${il}   |   Bəyannamənin növü: Cari`, '', '', '']);
  merge.push({ s: { r: t1, c: 0 }, e: { r: t1, c: 3 } });
  blank();

  // ── Bölmə 1: Şəxsi məlumat ───────────────────────────────────────────────
  hdr('BÖLMƏ 1. VERGİ ÖDƏYİCİSİ HAQQINDA ÜMUMI MƏLUMAT');
  push(['Ad:', ad,     'Soyad:',     soyad]);
  push(['Ata adı:', ataAdi, 'FİN:', fin]);
  push(['VÖEN:', voen, 'Vergi orqanı:', vergiOrgani]);
  push(['Vergi rejimi:',
    rejim === 'A' ? 'Rejim A (Özəl/Qeyri-neft)' : 'Rejim B (Dövlət/Neft-qaz)',
    'Əsas iş yeri:', esasIs ? 'Bəli' : 'Xeyr']);
  blank();

  // ── Bölmə 2: Verginin hesablanması ───────────────────────────────────────
  hdr('BÖLMƏ 2. VERGİNİN HESABLANMASI (Qeyri-sahibkarlıq fəaliyyəti üzrə, manatla)');
  blank();

  // 2.1 — Gəlirlər
  hdr('2.1. HESABAT DÖVRÜNİN GƏLİRLƏRİ');
  tblHdr();

  r('1203',   'Əmlakın icarəyə (kirayə) verilməsindən gəlir', cem1203);
  r('1203.1', '  Daşınan əmlakın icarəyə verilməsindən gəlir',
    icare.mulkNov === 'dasinan' ? icareIllik : 0);
  r('1203.2', '  Daşınmaz əmlakın icarəyə (kirayə) verilməsindən gəlir',
    icare.mulkNov !== 'dasinan' ? icareIllik : 0);
  r('1203.2.1', '    Daşınmaz əmlakın icarəyə verilməsindən gəlir (ümumi)',
    (!icareYasayis && icare.mulkNov !== 'dasinan') ? icareIllik : 0);
  r('1203.2.2', '    Yaşayış sahəsinin fiziki şəxslərə kirayə verilməsindən gəlir (10%)',
    icareYasayis ? icareIllik : 0,
    icareYasayis ? 'VM m.101.5 — 10%' : '');

  r('1210',   'Dividendlər', cem1210);
  r('1210.1', '  Azərbaycan Respublikasında alınmış dividendlər', dividendAZ,
    'VM m.101.5 — 5% mənbədə tutulur');
  r('1210.2', '  Azərbaycan Respublikasının hüdudlarından kənarda alınmış dividendlər', 0);

  r('1220',   'Ödəmə mənbəyində vergi tutulmayan muzdlu işdən əldə edilən gəlir', cem1220,
    cem1220 === 0 ? 'AZ işəgötürən mənbədə tutur (1248-1-də)' : 'Xarici işəgötürən');

  r('1222',   'Digər gəlirlər', cem1222);
  r('1222.1', '  Mülki-hüquqi müqavilə üzrə xidmət haqqı', xidmetIllik,
    qeyriRez ? 'Qeyri-rezident — 25%' : (rejim === 'A' ? '10%' : '14%'));

  r('1223',   'ÜMUMİ GƏLİRLƏR  (1203 + 1210 + 1220 + 1222)', cem1223);
  blank();

  // 2.2 — Çıxılmalar
  hdr('2.2. ÜMUMİ GƏLİRDƏN ÇIXILMALAR');
  tblHdr();

  r('1224',   'Ümumi gəlirdən çıxılmalar', cem1224,
    'Mənbədə tutulmuş gəlirlər');
  r('1224.1', '  Dividendlər üzrə mənbədə tutulmuş vergi (5%)', cem12241,
    'VM m.101.5, 1210.1-ə uyğun');
  r('1224.2', '  İcarə haqqı üzrə mənbədə tutulmuş (hüquqi icarəçi)', cem12242,
    icareHuquqi ? 'Hüquqi şəxs icarəçi tutub' : 'Fiziki şəxs — tutulmayıb');

  r('1225',   'Çıxılmalardan sonra ümumi gəlir  (1223 − 1224)', cem1225);
  blank();

  // 2.3 — Verginin hesablanması
  hdr('2.3. HESABAT DÖVRÜ ÜÇÜN VERGİNİN HESABLANMASI');
  tblHdr();

  r('1241',   'Vergiyə cəlb olunan gəlir  (1225 − 1240)', cem1241,
    'Qeyri-sahib. üçün 1240 = 0');

  r('1242',   'Vergiyə cəlb olunan gəlir üzrə güzəştlər  (VM m.102, Əlavə 3)', cem1242);
  r('1242.1', `  Standart güzəşt — 200 AZN × ${standartAylar} ay  (VM m.102.1.1)`,
    standart1242,
    standartAylar > 0 ? 'Brüt ≤ 2500 AZN, əsas iş yeri' : 'Şərt ödənilmir');
  r('1242.2', `  Status güzəşti — ${stMax} AZN × ${muzduAySayi} ay  (VM m.102.2-4)`,
    status1242,
    stMax > 0
      ? (sehid ? 'Şəhid ailəsi: 800' : qahraman ? 'Qahraman: 400' : elil ? 'Əlil: 200' : 'Köçkün: 100')
      : 'Status yoxdur');
  r('1242.3', `  Himayəçilik güzəşti — 50 AZN × ${muzduAySayi} ay  (VM m.102.5)`,
    himaye1242,
    himaye ? 'Tətbiq olunur' : 'Yoxdur');

  r('1245',   'Güzəşt və azadolmalar çıxılmaqla vergiyə cəlb olunan gəlir  (1241 − 1242)',
    cem1245);

  r('1246',   'GƏLİR VERGİSİ  (VM m.101.2 / 101.3)', cem1246,
    rejim === 'A' ? '≤2500:3%, 2501-8000:10%, >8000:14%' : '≤2500:14%, >2500:25%');

  r('1247',   'Azaldılmalı verginin məbləği  (VM m.127)', cem1247,
    'Xarici ölkədə ödənilmiş vergi (varsa)');
  r('1247.1', '  Xarici ölkədə ödənilmiş və nəzərə alınan GV', 0,
    'Beynəlxalq müqavilə əsasında');

  r('1248',   'Ödənilməli gəlir vergisi  (1246 − 1247)', cem1248);
  blank();

  // 2.4 — Vergi agenti tərəfindən tutulmuş
  hdr('2.4. VERGİ AGENTİ TƏRƏFİNDƏN TUTULMUŞ VERGİ');
  tblHdr();

  r('1248-1', 'Vergi agenti (işəgötürən) tərəfindən tutulmuş GV məbləği', cem12481,
    'Muzdlu iş üzrə aylıq tutulmuş cəmi');
  r('1248-1a','  İcarəçi hüquqi şəxs tərəfindən tutulmuş GV', icareMenbede,
    icareHuquqi ? '1224.2 ilə eyni' : 'Tutulmayıb');
  r('1248-1b','  Dividend üzrə tutulmuş GV (5%)', dividendMenbede,
    '1224.1 ilə eyni');
  blank();

  // 2.5 — Nəticə
  hdr('2.5. NƏTİCƏ');
  tblHdr();

  r('NƏTİCƏ', 'Ödənilməli vergi (1248 − 1248-1)',
    farkOdenil > 0 ? +farkOdenil.toFixed(2) : 0,
    farkOdenil > 0 ? '⚠️ Əlavə ödəmə tələb olunur' : '');
  r('NƏTİCƏ', 'Artıq ödənilmiş vergi (1248-1 − 1248)',
    farkOdenil < 0 ? +(-farkOdenil).toFixed(2) : 0,
    farkOdenil < 0 ? '✅ Geri qaytarma tələb oluna bilər' : '');
  blank();

  push(['Bəyannaməni verən:', `${ad} ${soyad}`, 'Tarix:', new Date().toLocaleDateString('az-AZ')]);
  blank();
  const fn = rows.length;
  push(['', '★ Bu sənəd "Vergi Bələdçisi" proqramı vasitəsilə hazırlanmışdır. Rəsmi təqdim üçün: e-taxes.gov.az', '', '']);
  merge.push({ s: { r: fn, c: 0 }, e: { r: fn, c: 3 } });

  // ─── Vərəq ───────────────────────────────────────────────────────────────
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols']   = cols;
  ws['!merges'] = merge;
  XLSX.utils.book_append_sheet(wb, ws, 'Bəyannamə (DVX)');

  // ── Sheet 2: Aylıq Maaş Cədvəli ──────────────────────────────────────────
  if (muzduAylar.some(b => (+b || 0) > 0)) {
    const AY_ADI = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                    'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];

    const mRows = [
      [`${il}-ci il — Aylıq Maaş Hesablaması (İnformasiya məqsədilə)`, '', '', '', '', '', '', '', ''],
      ['Ay', 'Brüt (AZN)', 'Güzəşt', 'Vergi bazası', 'GV', 'DSMF (işçi)', 'İTS', 'İşsizlik', 'Net'],
    ];
    let totBrut = 0, totGV = 0, totDSMF = 0, totITS = 0, totIss = 0, totNet = 0;

    muzduAylar.forEach((brut, i) => {
      const b = +brut || 0;
      if (!b) { mRows.push([AY_ADI[i], 0, 0, 0, 0, 0, 0, 0, 0]); return; }

      const guzest = (b <= 2500 && esasIs && !qeyriRez) ? 200 : 0;
      const stAzad = qeyriRez ? 0 : stMax + (himaye ? 50 : 0);
      const baza   = Math.max(0, b - guzest - stAzad);

      let gv = 0;
      if (rejim === 'A') {
        if (baza <= 2500)      gv = baza * 0.03;
        else if (baza <= 8000) gv = 75  + (baza - 2500) * 0.10;
        else                   gv = 625 + (baza - 8000) * 0.14;
      } else {
        if (baza <= 2500) gv = baza * 0.14;
        else              gv = 350 + (baza - 2500) * 0.25;
      }

      let dsmf = 0;
      if (rejim === 'A') {
        if (b <= 200)      dsmf = b * 0.03;
        else if (b <= 8000) dsmf = 6 + (b - 200) * 0.10;
        else               dsmf = 786 + (b - 8000) * 0.10;
      } else {
        dsmf = b * 0.03;
      }

      const its = b <= 2500 ? b * 0.02 : 50 + (b - 2500) * 0.005;
      const iss = b * 0.005;
      const net = b - gv - dsmf - its - iss;

      totBrut += b; totGV += gv; totDSMF += dsmf; totITS += its; totIss += iss; totNet += net;
      mRows.push([AY_ADI[i], b, guzest + stAzad, +baza.toFixed(2),
                  +gv.toFixed(2), +dsmf.toFixed(2), +its.toFixed(2), +iss.toFixed(2), +net.toFixed(2)]);
    });

    mRows.push(['CƏMİ', +totBrut.toFixed(2), '', '',
                +totGV.toFixed(2), +totDSMF.toFixed(2), +totITS.toFixed(2), +totIss.toFixed(2), +totNet.toFixed(2)]);

    const ws2 = XLSX.utils.aoa_to_sheet(mRows);
    ws2['!cols']   = [{ wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 14 },
                      { wch: 10 }, { wch: 14 }, { wch: 8  }, { wch: 12 }, { wch: 12 }];
    ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Aylıq Maaş');
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ─────────────────────────────────────────────────────────────────────────────
// TORPAQ VERGİSİ HESABATI
// ─────────────────────────────────────────────────────────────────────────────
function generateBeyannameTorpaq(data) {
  const { voen='', ad='', soyad='', ata='', il=2026, calc={} } = data;
  const { nov='', erazi='', sahe=0, tarif=0, guzestEmsali=1, bazaVergi=0, illik=0, avqust=0, noyabr=0 } = calc;
  const NOV_AD={ senaye:'Sənaye/ticarət', yasayis:'Yaşayış məhəlləsi', bag:'Bağ/bağça', kt:'Kənd təsərrüfatı' };
  const ERAZI_AD={ baki:'Bakı', gence:'Gəncə/Sumqayıt/Abşeron', diger:'Digər şəhər', rayon:'Rayon/kənd' };
  const wb = XLSX.utils.book_new();
  const fmt2 = n => (+n||0).toFixed(2);
  const rows = [
    ['TORPAQ VERGİSİ HESABATI', '', ''],
    [`${il}-ci il`, '', `Tarix: ${new Date().toLocaleDateString('az-AZ')}`],
    [],
    ['VERGİ ÖDƏYİCİSİ'],
    ['Ad Soyad Ata', `${ad} ${soyad} ${ata}`.trim()],
    ['VÖEN', voen],
    [],
    ['TORPAQ MƏLUMATı'],
    ['Torpaq növü', NOV_AD[nov]||nov],
    ['Ərazisi', ERAZI_AD[erazi]||erazi],
    ['Sahə (m²)', sahe],
    ['Vergi tarifi (AZN/m²/il)', tarif],
    nov==='kt' ? ['KT güzəşt əmsalı', '×0.5 (50% güzəşt)'] : ['Güzəşt', 'Yoxdur'],
    [],
    ['VERGİ HESABATı'],
    ['Baza vergi (sahə × tarif)', fmt2(bazaVergi)],
    nov==='kt' ? ['KT güzəşti (−50%)', fmt2(bazaVergi - illik)] : null,
    ['İLLİK TORPAQ VERGİSİ', fmt2(illik)],
    [],
    ['ÖDƏMƏ CƏDVƏLİ'],
    ['I ödəniş — 15 Avqust', fmt2(avqust)],
    ['II ödəniş — 15 Noyabr', fmt2(noyabr)],
    [],
    ['★ Bu sənəd "Vergi Bələdçisi" vasitəsilə hazırlanmışdır. Rəsmi forma: bələdiyyə bürosu', ''],
  ].filter(Boolean);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 35 }, { wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Torpaq Vergisi');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ─────────────────────────────────────────────────────────────────────────────
// ƏMLAK VERGİSİ (İLLİK) HESABATI
// ─────────────────────────────────────────────────────────────────────────────
function generateBeyannameEmlakIllik(data) {
  const { voen='', ad='', soyad='', ata='', il=2026, calc={} } = data;
  const { nov='menzil', erazi='baki', zona='orta', sahe=0, tarif=0, zonaEms=1, vergiSahe=0,
          bazaVergi=0, guzest=false, guzest30=0, illik=0, avqust=0, noyabr=0 } = calc;
  const NOV_AD={ menzil:'Mənzil', bag:'Bağ evi', qaraj:'Qaraj', qeyri:'Qeyri-yaşayış' };
  const ERAZI_AD={ baki:'Bakı', gence:'Gəncə/Sumqayıt', diger:'Digər şəhər', rayon:'Rayon/kənd' };
  const ZONA_AD={ etraf:'Ətraf (×0.7)', orta:'Orta (×1.0)', merkez:'Mərkəz (×1.5)' };
  const wb = XLSX.utils.book_new();
  const fmt2 = n => (+n||0).toFixed(2);
  const rows = [
    ['ƏMLAK VERGİSİ (İLLİK) HESABATI', '', ''],
    [`${il}-ci il`, '', `Tarix: ${new Date().toLocaleDateString('az-AZ')}`],
    [],
    ['VERGİ ÖDƏYİCİSİ'],
    ['Ad Soyad Ata', `${ad} ${soyad} ${ata}`.trim()],
    ['VÖEN', voen],
    [],
    ['ƏMLAK MƏLUMATı'],
    ['Əmlak növü', NOV_AD[nov]||nov],
    ['Ərazisi', ERAZI_AD[erazi]||erazi],
    erazi==='baki' ? ['Bakı zonası', ZONA_AD[zona]||zona] : null,
    ['Sahə (m²)', sahe],
    nov!=='qeyri' ? ['İlk 30 m² vergisiz', '−30 m²'] : null,
    ['Vergiyə cəlb olunan sahə (m²)', vergiSahe],
    ['Tarif (AZN/m²/il)', tarif],
    erazi==='baki' ? ['Zona əmsalı', zonaEms] : null,
    [],
    ['VERGİ HESABATı'],
    ['Baza vergi', fmt2(bazaVergi)],
    guzest ? ['Pensiyaçı/veteran güzəşti', '−30,00'] : null,
    ['İLLİK ƏMLAK VERGİSİ', fmt2(illik)],
    [],
    ['ÖDƏMƏ CƏDVƏLİ'],
    ['I ödəniş — 15 Avqust', fmt2(avqust)],
    ['II ödəniş — 15 Noyabr', fmt2(noyabr)],
    [],
    ['★ Bu sənəd "Vergi Bələdçisi" vasitəsilə hazırlanmışdır. Rəsmi forma: bələdiyyə bürosu', ''],
  ].filter(Boolean);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 35 }, { wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Əmlak Vergisi');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ─────────────────────────────────────────────────────────────────────────────
// YOL VERGİSİ HESABATI
// ─────────────────────────────────────────────────────────────────────────────
function generateBeyannameYol(data) {
  const { voen='', ad='', soyad='', il=2026, calc={} } = data;
  const { nov='minik', sm3=0, ton=0, oturacaq=0, aylik=0, illik=0, formula='' } = calc;
  const NOV_AD={ minik:'Minik avtomobil', yuk:'Yük maşını', avtobus:'Avtobus/mikroavtobus' };
  const wb = XLSX.utils.book_new();
  const fmt2 = n => (+n||0).toFixed(2);
  const rows = [
    ['YOL VERGİSİ HESABATI', '', ''],
    [`${il}-ci il`, '', `Tarix: ${new Date().toLocaleDateString('az-AZ')}`],
    [],
    ['VERGİ ÖDƏYİCİSİ'],
    ['Ad Soyad', `${ad} ${soyad}`.trim()],
    ['VÖEN', voen],
    [],
    ['NƏQLİYYAT MƏLUMATı'],
    ['Nəqliyyat növü', NOV_AD[nov]||nov],
    nov==='minik' ? ['Mühərrik həcmi (sm³)', sm3] : null,
    nov==='yuk' ? ['Yük tutumu (ton)', ton] : null,
    nov==='avtobus' ? ['Oturacaq sayı', oturacaq] : null,
    ['Hesablama', formula],
    [],
    ['YOL VERGİSİ'],
    ['Aylıq vergi (AZN)', fmt2(aylik)],
    ['İLLİK VERGİ (×12 AY)', fmt2(illik)],
    [],
    ['QEYD: 2025-dən yol vergisi yanacaq aksizinə inteqrasiya edilmişdir.'],
    ['★ Bu sənəd "Vergi Bələdçisi" vasitəsilə hazırlanmışdır.', ''],
  ].filter(Boolean);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 35 }, { wch: 25 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Yol Vergisi');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ─────────────────────────────────────────────────────────────────────────────
// AKSİZ — AVTOMOBİL İDXALI HESABATI
// ─────────────────────────────────────────────────────────────────────────────
function generateBeyannameAksizAvto(data) {
  const { voen='', ad='', soyad='', calc={} } = data;
  const { tamAzad=false, avtoNov='benzin', sm3=0, yas=0, yasIl=0, yasEmsali=1, bazaDerece=0,
          cif=0, aksiz=0, gomruk=0, edv=0, cemi=0 } = calc;
  const NOV_AD={ benzin:'Benzin', dizel:'Dizel', hibrid:'Hibrid', elektrik:'Elektrik' };
  const wb = XLSX.utils.book_new();
  const fmt2 = n => (+n||0).toFixed(2);
  const rows = tamAzad ? [
    ['AKSİZ VERGİSİ HESABATI', ''],
    [`Tarix: ${new Date().toLocaleDateString('az-AZ')}`, ''],
    [],
    ['VERGİ ÖDƏYİCİSİ'],
    ['Ad Soyad', `${ad} ${soyad}`.trim()],
    ['VÖEN', voen],
    [],
    ['Mühərrik növü', 'Elektrik'],
    ['NƏTİCƏ', 'Elektrik nəqliyyat vasitəsi aksiz vergisindən TAM AZADDIR (VM m.193)'],
    ['Aksiz vergisi', '0,00 AZN'],
    [],
    ['★ Bu sənəd "Vergi Bələdçisi" vasitəsilə hazırlanmışdır.'],
  ] : [
    ['AKSİZ VERGİSİ HESABATI — AVTOMOBIL İDXALI', '', ''],
    [`Tarix: ${new Date().toLocaleDateString('az-AZ')}`, '', ''],
    [],
    ['VERGİ ÖDƏYİCİSİ'],
    ['Ad Soyad', `${ad} ${soyad}`.trim()],
    ['VÖEN', voen],
    [],
    ['AVTOMOBIL MƏLUMATı'],
    ['Mühərrik növü', NOV_AD[avtoNov]||avtoNov],
    ['Mühərrik həcmi (sm³)', sm3],
    ['İstehsal ili', `${yasIl} (${yas} yaşında)`],
    ['Baza dərəcəsi', `${(bazaDerece*100)}%`],
    ['Yaş əmsalı', `×${yasEmsali}${yas>=7?' (köhnə)':''}`],
    [],
    ['VERGİ HESABATı'],
    ['Aksiz vergisi', fmt2(aksiz)],
    cif>0 ? ['Gömrük rüsumu (CIF × 15%)', fmt2(gomruk)] : null,
    cif>0 ? ['ƏDV ((CIF+gömrük+aksiz) × 18%)', fmt2(edv)] : null,
    ['CƏMİ İDXAL VERGİSİ', fmt2(cemi)],
    [],
    ['QEYD: Rəsmi bəyannamə: e-customs.gov.az'],
    ['★ Bu sənəd "Vergi Bələdçisi" vasitəsilə hazırlanmışdır.', ''],
  ].filter(Boolean);
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 40 }, { wch: 25 }, { wch: 15 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Aksiz Hesabatı');
  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ═══════════════════════════════════════════════════════════════════════════
// ƏDV — Forma 400
// ═══════════════════════════════════════════════════════════════════════════
function generateBeyannameEdv(data) {
  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
  const {
    voen = '', ad = '',
    ay = 1, il = new Date().getFullYear(),
    calc = {}
  } = data;

  const { s18=0, s0=0, sAzad=0, a18=0, artiq=0,
          cixis=0, giris=0, xalis=0, odenilesek=0, artiqMeblug=0, umumi=0 } = calc;

  const ayAd = AYLAR[(+ay||1) - 1];
  const fmt  = n => +(+n || 0).toFixed(2);

  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Forma 400 ────────────────────────────────────────────────────
  const rows = [
    [`ƏDV Bəyannaməsi — Forma 400`],
    [`${ayAd} ${il} · VÖEN: ${voen} · ${ad}`],
    [],
    ['Sətir', 'Göstərici', 'Məbləğ (AZN)', 'ƏDV (AZN)'],
    // Satışlar
    ['I', 'VERGİYƏ CƏLBEDİLƏN ƏMƏLİYYATLAR', '', ''],
    ['1.1', '18% dərəcəli satışlar (vergi bazası)', fmt(s18), fmt(cixis)],
    ['1.2', '0% dərəcəli ixrac satışları',          fmt(s0),   0],
    ['1.3', 'ƏDV-dən azad edilmiş satışlar',        fmt(sAzad), 0],
    ['',    'Ümumi dövriyyə',                        fmt(umumi), ''],
    [],
    ['II',  'HESABLANMIŞ ƏDV (çıxış)',               '',         fmt(cixis)],
    [],
    ['III', 'ƏDV KREDİTİ (giriş)',                  '', ''],
    ['3.1', 'ƏDV-li alışlar üzrə kredit',            fmt(a18),  fmt(giris)],
    ['3.2', 'Əvvəlki dövrün artıq ödənişi',          '',        fmt(artiq)],
    ['',    'Cəmi kredit',                           '',        fmt(fmt(giris) + fmt(artiq))],
    [],
    ['IV',  'HESABLAŞMA',                            '', ''],
    ['4.1', 'Ödəniləcək ƏDV (II − III)',             '',        fmt(odenilesek)],
    ['4.2', 'Artıq ödəniş (növbəti aya keçirilir)',  '',        fmt(artiqMeblug)],
    [],
    ['',    'SON ÖDƏMƏ TARİXİ',                      `${ayAd} ${il} — 20-nə qədər`, ''],
    [],
    ['',    'Forma 400 · Azərbaycan Respublikası VM m.168,175', '', ''],
    ['',    'e-taxes.gov.az',                         '', ''],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);

  // Stil — sütun genişliyi
  ws['!cols'] = [{ wch: 6 }, { wch: 42 }, { wch: 18 }, { wch: 16 }];

  // Başlıq merge
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
  ];

  XLSX.utils.book_append_sheet(wb, ws, 'Forma 400');

  // ── Sheet 2: Xülasə cədvəl ───────────────────────────────────────────────
  const sum = [
    [`ƏDV Xülasəsi — ${ayAd} ${il}`],
    [],
    ['Göstərici',            'Məbləğ'],
    ['Satışlar (18%)',       fmt(s18)],
    ['Satışlar (0% ixrac)', fmt(s0)],
    ['Azad satışlar',       fmt(sAzad)],
    ['Ümumi dövriyyə',      fmt(umumi)],
    [],
    ['Çıxış ƏDV',          fmt(cixis)],
    ['Giriş ƏDV (kredit)', fmt(giris)],
    ['Əvvəlki artıq',      fmt(artiq)],
    [],
    [odenilesek > 0 ? 'ÖDƏNİLƏCƏK ƏDV' : 'ARTIQ ÖDƏNİŞ',
     odenilesek > 0 ? fmt(odenilesek) : fmt(artiqMeblug)],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(sum);
  ws2['!cols'] = [{ wch: 28 }, { wch: 16 }];
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Xülasə');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ═══════════════════════════════════════════════════════════════════════════
// Mənfəət Vergisi — Forma 101
// ═══════════════════════════════════════════════════════════════════════════
function generateBeyannameMenfeet(data) {
  const {
    voen = '', ad = '', il = new Date().getFullYear() - 1,
    nov = 'umumi', calc = {}
  } = data;

  const {
    g=0, x=0, am=0, d=0.20, baza=0, hes=0, kr=0,
    odenilesek=0, artiq=0, zerer=false, effPct='0.0',
  } = calc;

  const novAd = nov === 'bank' ? 'Bank / Sığorta' : 'MMC / ASC / SC';
  const dPct  = (d * 100).toFixed(0) + '%';
  const fmt   = n => +(+n || 0).toFixed(2);

  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Forma 101 ─────────────────────────────────────────────────
  const rows = [
    [`Mənfəət Vergisi Bəyannaməsi — Forma 101`],
    [`${il}-ci il · VÖEN: ${voen} · ${ad} · ${novAd}`],
    [],
    ['Sətir', 'Göstərici', 'Məbləğ (AZN)'],
    ['I',   'GƏLİRLƏR',                                         ''],
    ['1.1', 'Ümumi gəlir (satış + qeyri-əməliyyat)',             fmt(g)],
    [],
    ['II',  'GƏLİRDƏN ÇIXILAN XƏRCLƏR',                         ''],
    ['2.1', 'Əməliyyat xərcləri (əmək haqqı, material, icarə)', fmt(x)],
    ['2.2', 'Amortizasiya xərcləri (VM m.114)',                  fmt(am)],
    ['',    'Cəmi çıxılan xərclər',                             fmt(fmt(x) + fmt(am))],
    [],
    ['III', 'VERGİTUTMA BAZASI (I − II)',                        fmt(baza)],
    ...(zerer ? [['', '⚠ Zərər — 5 illik keçirilmə hüququ (VM m.130)', '']] : []),
    [],
    ['IV',  `HESABLANMIŞ MƏNFƏƏT VERGİSİ (${dPct})`,            fmt(hes)],
    [],
    ['V',   'VERGİ KREDİTLƏRİ',                                 ''],
    ['5.1', 'Rüblük cari (avans) ödənişlər',                    fmt(calc.cari  || 0)],
    ['5.2', 'Mənbədə tutulmuş vergi (VM m.125)',                fmt(calc.menbe || 0)],
    ['',    'Cəmi kreditlər',                                   fmt(kr)],
    [],
    ['VI',
     odenilesek > 0 ? 'ÖDƏNİLƏCƏK (31 mart)' : 'ARTIQ ÖDƏNİŞ (geri qaytarılır)',
     odenilesek > 0 ? fmt(odenilesek) : fmt(artiq)],
    [],
    ['',    'Effektiv vergi yükü',                              `${effPct}%`],
    [],
    ['',    'Son ödəmə tarixi: 31 mart',                        `${+il + 1}-ci il`],
    ['',    'Forma 101 · VM m.104–133 · e-taxes.gov.az',        ''],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 6 }, { wch: 50 }, { wch: 18 }];
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: 2 } },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Forma 101');

  // ── Sheet 2: Rüblük Avans ──────────────────────────────────────────────
  const avansBase = fmt(hes / 4);
  const avansRows = [
    [`Rüblük Cari Ödənişlər — ${il}-ci il`],
    [],
    ['Rüb', 'Son tarix', 'Gözlənilən avans (AZN)', 'Ödənilmiş'],
    ['I rüb',   `15 mart ${il}`,       avansBase, ''],
    ['II rüb',  `15 iyun ${il}`,       avansBase, ''],
    ['III rüb', `15 sentyabr ${il}`,   avansBase, ''],
    ['IV rüb',  `15 dekabr ${il}`,     avansBase, ''],
    ['CƏMİ',   '',                    fmt(avansBase * 4), fmt(calc.cari || 0)],
    [],
    ['', 'Not: Cari ödəniş ötən ilin vergisinin 25%-i əsasında hesablana bilər (VM m.151)', '', ''],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(avansRows);
  ws2['!cols'] = [{ wch: 10 }, { wch: 22 }, { wch: 24 }, { wch: 14 }];
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 3 } }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Rüblük Avans');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ═══════════════════════════════════════════════════════════════════════════
// Maaş Cədvəli — çoxlu işçi aylıq hesab-cədvəli
// ═══════════════════════════════════════════════════════════════════════════
function generateMaasCedvel({ sirketAd = '', ay = 1, il = new Date().getFullYear(), isciler = [] }) {
  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
  const ayAd  = AYLAR[ay - 1];
  const fmt   = n => +(+n || 0).toFixed(2);
  const wb    = XLSX.utils.book_new();

  // ── Sheet 1: Maaş Hesab-Cədvəli ─────────────────────────────────────────
  const headers = [
    '#', 'Ad', 'Soyad', 'Vəzifə', 'Rejim',
    'Brüt (AZN)',
    'Gəlir Vergisi', 'DSMF (işçi)', 'İşsizlik', 'İTS (işçi)',
    'Cəmi Tutulma', 'NET Maaş',
    'DSMF (İSG)', 'İşsizlik (İSG)', 'İTS (İSG)', 'İSG Cəmi',
    'Ümumi Şirkət Xərci'
  ];

  const rows = [
    [`MAAŞ HESAB-CƏDVƏLİ — ${ayAd} ${il}`],
    [sirketAd],
    [],
    headers,
  ];

  let totals = {};
  const totKeys = ['brut','gv','dsmf','issizlik','its','cumle','net','isgDsmf','isgIssizlik','isgIts','isgCumle','totalXerc'];
  totKeys.forEach(k => totals[k] = 0);

  isciler.forEach(({ isci, r }, idx) => {
    rows.push([
      idx + 1,
      isci.ad, isci.soyad, isci.vezife || '', isci.rejim,
      fmt(r.brut),
      fmt(r.gv), fmt(r.dsmf), fmt(r.issizlik), fmt(r.its),
      fmt(r.cumle), fmt(r.net),
      fmt(r.isgDsmf), fmt(r.isgIssizlik), fmt(r.isgIts), fmt(r.isgCumle),
      fmt(r.totalXerc),
    ]);
    totKeys.forEach(k => totals[k] += r[k] || 0);
  });

  rows.push([]);
  rows.push([
    'CƏMİ', '', '', '', '',
    fmt(totals.brut),
    fmt(totals.gv), fmt(totals.dsmf), fmt(totals.issizlik), fmt(totals.its),
    fmt(totals.cumle), fmt(totals.net),
    fmt(totals.isgDsmf), fmt(totals.isgIssizlik), fmt(totals.isgIts), fmt(totals.isgCumle),
    fmt(totals.totalXerc),
  ]);

  rows.push([]);
  rows.push(['Büdcəyə köçürüləcək cəmi:',
    fmt(totals.gv + totals.dsmf + totals.issizlik + totals.its +
        totals.isgDsmf + totals.isgIssizlik + totals.isgIts)]);

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    {wch:4},{wch:12},{wch:14},{wch:16},{wch:8},
    {wch:12},{wch:13},{wch:14},{wch:12},{wch:10},
    {wch:14},{wch:14},
    {wch:13},{wch:14},{wch:12},{wch:12},
    {wch:16}
  ];
  ws['!merges'] = [
    { s:{r:0,c:0}, e:{r:0,c:16} },
    { s:{r:1,c:0}, e:{r:1,c:16} },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Maaş Cədvəli');

  // ── Sheet 2: Xülasə ───────────────────────────────────────────────────────
  const sumRows = [
    [`Maaş Xülasəsi — ${ayAd} ${il}`],
    [],
    ['Göstərici', 'Məbləğ (AZN)'],
    ['İşçi sayı', isciler.length],
    ['Ümumi brüt fond', fmt(totals.brut)],
    ['Cəmi net ödənişlər (işçilərə)', fmt(totals.net)],
    [],
    ['İŞÇİLƏRDƏN TUTULMA', ''],
    ['Gəlir vergisi (GV)', fmt(totals.gv)],
    ['DSMF işçi payı', fmt(totals.dsmf)],
    ['İşsizlik sığortası (işçi)', fmt(totals.issizlik)],
    ['İTS (işçi)', fmt(totals.its)],
    ['Cəmi tutulma', fmt(totals.cumle)],
    [],
    ['İŞƏGÖTÜRƏN YÜK', ''],
    ['DSMF işəgötürən payı', fmt(totals.isgDsmf)],
    ['İşsizlik sığortası (ISG)', fmt(totals.isgIssizlik)],
    ['İTS (ISG)', fmt(totals.isgIts)],
    ['Cəmi ISG yükü', fmt(totals.isgCumle)],
    [],
    ['BÜDCƏyƏ KÖÇÜRÜLƏCƏK (işçi+ISG)', fmt(totals.gv+totals.dsmf+totals.issizlik+totals.its+totals.isgDsmf+totals.isgIssizlik+totals.isgIts)],
    ['ŞİRKƏTİN ÜMUMİ İŞÇİ XƏRCİ', fmt(totals.totalXerc)],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(sumRows);
  ws2['!cols'] = [{wch:40},{wch:18}];
  ws2['!merges'] = [{ s:{r:0,c:0}, e:{r:0,c:1} }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Xülasə');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ═══════════════════════════════════════════════════════════════════════════
// DSMF Hesabatı — Forma 3-A (aylıq sosial sığorta)
// ═══════════════════════════════════════════════════════════════════════════
function generateDsmfHesabat({ sirketAd = '', voen = '', ay = 1, il = new Date().getFullYear(), isciler = [] }) {
  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun',
                 'İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
  const ayAd = AYLAR[ay - 1];
  const fmt  = n => +(+n || 0).toFixed(2);
  const wb   = XLSX.utils.book_new();

  // ── Sheet 1: Forma 3-A ───────────────────────────────────────────────────
  const headers = [
    '#', 'İşçinin adı, soyadı, ata adı', 'Vəzifə',
    'Hesabat ayındakı iş günü sayı',
    'Hesablanan əmək haqqı (AZN)',
    'DSMF işçi payı (AZN)',
    'DSMF işəgötürən payı (AZN)',
    'Cəmi DSMF (AZN)',
    'İşsizlik (işçi) (AZN)',
    'İşsizlik (ISG) (AZN)',
    'İTS cəmi (AZN)',
  ];

  const rows = [
    ['DSMF HESABATI — FORMA 3-A'],
    [`${ayAd} ${il} · VÖEN: ${voen} · ${sirketAd}`],
    [],
    headers,
  ];

  let totBrut = 0, totDsmfI = 0, totDsmfISG = 0, totIssI = 0, totIssISG = 0, totIts = 0;

  isciler.forEach(({ isci, r }, idx) => {
    const dsmfCemi = fmt(r.dsmf + r.isgDsmf);
    rows.push([
      idx + 1,
      `${isci.soyad} ${isci.ad}`,
      isci.vezife || '',
      22,
      fmt(r.brut),
      fmt(r.dsmf),
      fmt(r.isgDsmf),
      dsmfCemi,
      fmt(r.issizlik),
      fmt(r.isgIssizlik),
      fmt(r.its + r.isgIts),
    ]);
    totBrut   += r.brut;
    totDsmfI  += r.dsmf;
    totDsmfISG+= r.isgDsmf;
    totIssI   += r.issizlik;
    totIssISG += r.isgIssizlik;
    totIts    += r.its + r.isgIts;
  });

  rows.push([]);
  rows.push([
    'CƏMİ', '', '', '',
    fmt(totBrut),
    fmt(totDsmfI),
    fmt(totDsmfISG),
    fmt(totDsmfI + totDsmfISG),
    fmt(totIssI),
    fmt(totIssISG),
    fmt(totIts),
  ]);

  rows.push([]);
  rows.push(['Ödəmə son tarixi:', `${ayAd} ${il} ayının 20-si`]);
  rows.push(['DSMF hesabı:', 'DSMF-in müvafiq hesabına köçürmə']);
  rows.push(['Forma 3-A · Sosial Sığorta Qanunu m.18', '']);

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    {wch:4},{wch:26},{wch:16},{wch:16},
    {wch:18},{wch:16},{wch:20},{wch:16},
    {wch:18},{wch:18},{wch:14},
  ];
  ws['!merges'] = [
    { s:{r:0,c:0}, e:{r:0,c:10} },
    { s:{r:1,c:0}, e:{r:1,c:10} },
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'Forma 3-A');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// ═══════════════════════════════════════════════════════════════════════════
// Amortizasiya Cədvəli — VM m.114
// ═══════════════════════════════════════════════════════════════════════════
function generateAmortizasiya({ aktivler = [], cariIl = new Date().getFullYear() }) {
  const fmt = n => +(+n || 0).toFixed(2);
  const wb  = XLSX.utils.book_new();

  // ── Sheet 1: Ümumiləşdirilmiş cədvəl ──────────────────────────────────
  const hdr = ['#','Aktivin adı','Kateqoriya','Dərəcə (%)','İlkin dəyər',
    `${cariIl-1} qalıq`, `${cariIl} amortizasiya`, `${cariIl} qalıq`,
    `${cariIl+1} amortizasiya`, `${cariIl+1} qalıq`];

  const rows = [
    [`Amortizasiya Cədvəli — VM m.114 · ${cariIl}-ci il`],
    [],
    hdr,
  ];

  let totAm = 0, totQaliq = 0;

  aktivler.forEach((akt, idx) => {
    // hesabla
    let q = akt.qiymet;
    for (let i = akt.alIl; i < cariIl - 1; i++) q = Math.max(0, q - q * akt.derece);
    const q0    = fmt(q);
    const am1   = fmt(Math.min(q, q * akt.derece));
    const q1    = fmt(Math.max(0, q - am1));
    const am2   = fmt(Math.min(q1, q1 * akt.derece));
    const q2    = fmt(Math.max(0, q1 - am2));
    totAm    += am1;
    totQaliq += q1;
    rows.push([
      idx+1, akt.ad, akt.katAd,
      (akt.derece*100).toFixed(0)+'%',
      fmt(akt.qiymet),
      q0, am1, q1, am2, q2,
    ]);
  });

  rows.push([]);
  rows.push(['CƏMİ','','','','','', fmt(totAm), fmt(totQaliq),'','']);
  rows.push([]);
  rows.push(['Vergi xərci kimi tanınan:', fmt(totAm), `(${cariIl}-ci il Mənfəət Vergisi bazasından çıxılır — VM m.114)`]);

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{wch:4},{wch:26},{wch:26},{wch:10},{wch:14},
                  {wch:14},{wch:20},{wch:14},{wch:20},{wch:14}];
  ws['!merges'] = [{ s:{r:0,c:0}, e:{r:0,c:9} }];
  XLSX.utils.book_append_sheet(wb, ws, `Amortizasiya ${cariIl}`);

  // ── Sheet 2: Hər aktiv üçün tam cədvəl ───────────────────────────────
  aktivler.forEach((akt, idx) => {
    const rows2 = [
      [`${idx+1}. ${akt.ad} — ${akt.katAd} (${(akt.derece*100).toFixed(0)}%)`],
      [`İlkin dəyər: ${akt.qiymet} AZN · Alındı: ${akt.alIl}`],
      [],
      ['İl', 'Hesablanmış amortizasiya (AZN)', 'Qalıq dəyər (AZN)'],
    ];
    let q = akt.qiymet;
    for (let i = 0; i < 10; i++) {
      const yr = akt.alIl + i;
      const am = fmt(Math.min(q, q * akt.derece));
      q        = fmt(Math.max(0, q - am));
      rows2.push([yr, am, q]);
      if (q === 0) break;
    }
    const ws2 = XLSX.utils.aoa_to_sheet(rows2);
    ws2['!cols'] = [{wch:6},{wch:28},{wch:20}];
    ws2['!merges'] = [{ s:{r:0,c:0}, e:{r:0,c:2} },{ s:{r:1,c:0}, e:{r:1,c:2} }];
    const sheetName = `${idx+1}.${akt.ad.substring(0,15)}`.replace(/[^a-zA-Z0-9 Ѐ-ӿ._-]/g,'');
    XLSX.utils.book_append_sheet(wb, ws2, sheetName.substring(0,30));
  });

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

module.exports = { generateBeyanname, generateBeyannameSV, generateBeyannameTorpaq,
                   generateBeyannameEmlakIllik, generateBeyannameYol,
                   generateBeyannameAksizAvto, generateBeyannameEdv,
                   generateBeyannameMenfeet,
                   generateMaasCedvel, generateDsmfHesabat,
                   generateAmortizasiya };

// ── Sadələşdirilmiş Vergi Bəyannaməsi Excel ───────────────────────────────
function generateBeyannameSV(data) {
  const {
    voen = '', ad = '', soyad = '', ataAdi = '', tel = '',
    beyNov = 'cari', rub = 1, il = 2025, vergiOrgani = '',
    fealiyyetNov = 'adi',
    ay1 = 0, ay2 = 0, ay3 = 0, satishKanar = 0,
    mikroSahibkar = false, dsmfOdenilmis = 0, naxcivanAzad = false,
    calc = {}
  } = data;

  const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
  const rubAylar = AYLAR.slice((rub - 1) * 3, rub * 3);

  const hasilat   = (calc.hasilat   != null) ? calc.hasilat   : (ay1 + ay2 + ay3 + satishKanar);
  const hesablanmis = (calc.hesablanmis != null) ? calc.hesablanmis : hasilat * 0.02;
  const naxcivanAzad807 = (calc.naxcivanAzad807 != null) ? calc.naxcivanAzad807 : 0;
  const dsmfGuzest = (calc.dsmfGuzest != null) ? calc.dsmfGuzest : 0;
  const odenilmeli = (calc.odenilmeli != null) ? calc.odenilmeli : Math.max(0, hesablanmis - naxcivanAzad807 - dsmfGuzest);
  const dereceLabel = calc.dereceLabel || '2%';
  const derece = calc.derece || 0.02;

  const beyNovAz = beyNov === 'cari' ? 'Cari' : 'Dəqiqləşdirilmiş';
  const fealAz = { adi: 'Adi (VM 220.1)', iase: 'İctimai iaşə', merc: 'Mərc operator', 'merc-satici': 'Mərc satıcısı' }[fealiyyetNov] || fealiyyetNov;

  const wb = XLSX.utils.book_new();

  // ── Sheet 1: Bəyannamə ─────────────────────────────────────────────────
  const H  = { font: { bold: true }, fill: { fgColor: { rgb: '3B3A5E' } }, alignment: { horizontal: 'left' } };
  const HW = { font: { bold: true, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: '6C63FF' } }, alignment: { horizontal: 'center' } };
  const LB = { font: { bold: true }, alignment: { horizontal: 'left' } };
  const NUM = { numFmt: '#,##0.00', alignment: { horizontal: 'right' } };
  const BOLD_NUM = { font: { bold: true }, numFmt: '#,##0.00', alignment: { horizontal: 'right' } };
  const INFO = { fill: { fgColor: { rgb: 'F0EDFF' } }, alignment: { horizontal: 'left' } };

  function r(label, value, style, code) {
    return [
      code  ? { v: code,  s: { font: { bold: true }, alignment: { horizontal: 'center' } } } : { v: '' },
      { v: label, s: style || {} },
      { v: value != null ? value : '', s: (typeof value === 'number') ? (style === LB ? BOLD_NUM : NUM) : INFO }
    ];
  }

  const rows = [
    [{ v: `Sadələşdirilmiş Verginin Bəyannaməsi — ${il}-ci il, ${rub}-ci rüb`, s: { font: { bold: true, size: 14 }, alignment: { horizontal: 'center' } } }],
    [{ v: '' }],
    // Bölmə 1
    [{ v: 'BÖLMƏ 1. VERGİ ÖDƏYİCİSİ HAQQINDA MƏLUMAT', s: HW }],
    r('VÖEN',          voen),
    r('Ad, Soyad, Ata adı', `${soyad} ${ad} ${ataAdi}`.trim()),
    r('Telefon',       tel),
    r('Vergi orqanı',  vergiOrgani),
    r('Bəyannamə növü', beyNovAz),
    r('Vergi dövrü',   `${il}-ci il, ${rub}-ci rüb (${rubAylar.join(' – ')})`),
    r('Fəaliyyət növü', fealAz),
    [{ v: '' }],
    // Bölmə 2
    [{ v: 'BÖLMƏ 2. VERGİNİN HESABLANMASI — Hissə 1 (VM 220.1)', s: HW }],
    r(`${rubAylar[0]} — dövriyyə`,    ay1,     {}, '801'),
    r(`${rubAylar[1]} — dövriyyə`,    ay2,     {}, '802'),
    r(`${rubAylar[2]} — dövriyyə`,    ay3,     {}, '803'),
    r('Rüb üzrə ümumi hasılat + satışdankənar gəlirlər', hasilat, LB, '804'),
    r('Satışdankənar gəlirlər (daxil)',                   satishKanar, {}, '804.1'),
    r('Verginin dərəcəsi',            dereceLabel, {}, '805'),
    r('Hesablanmış verginin məbləği', hesablanmis, LB,   '806'),
    [{ v: '' }],
    [{ v: 'BÖLMƏ 2. Azaldılmalar (sətir 807)', s: HW }],
    r('Naxçıvan / Azad ərazidir (50%)',          naxcivanAzad ? naxcivanAzad807 : 'Yoxdur', {}, '807.1'),
    r('Mikro sahibkar — DSMF güzəşti',           mikroSahibkar ? dsmfGuzest : 'Yoxdur',    {}, '807-2'),
    [{ v: '' }],
    [{ v: 'BÖLMƏ 2. Nəticə', s: HW }],
    r('Ödənilməli verginin məbləği', odenilmeli, LB, '810'),
    [{ v: '' }],
    [{ v: 'QEYD: Bu Excel köməkçi məqsəd üçündür. Rəsmi bəyannaməni e-taxes.gov.az üzərindən təqdim edin.', s: { font: { italic: true, color: { rgb: '888888' } } } }],
  ];

  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 2 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: 2 } },
    { s: { r: 11, c: 0 }, e: { r: 11, c: 2 } },
    { s: { r: 19, c: 0 }, e: { r: 19, c: 2 } },
    { s: { r: 23, c: 0 }, e: { r: 23, c: 2 } },
  ];
  ws['!cols'] = [{ wch: 7 }, { wch: 50 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, ws, 'SV Bəyannamə');

  // ── Sheet 2: Rüb üzrə breakdown ──────────────────────────────────────────
  const breakRows = [
    [`${il}-ci il, ${rub}-ci rüb — Aylıq dövriyyə breakdown`],
    ['Ay', 'Dövriyyə (AZN)', `Vergi (${dereceLabel})`],
    [rubAylar[0], ay1, +(ay1 * derece).toFixed(2)],
    [rubAylar[1], ay2, +(ay2 * derece).toFixed(2)],
    [rubAylar[2], ay3, +(ay3 * derece).toFixed(2)],
    ['Satışdankənar', satishKanar, +(satishKanar * derece).toFixed(2)],
    ['CƏMİ', hasilat, +hesablanmis.toFixed(2)],
  ];
  const ws2 = XLSX.utils.aoa_to_sheet(breakRows);
  ws2['!cols'] = [{ wch: 14 }, { wch: 18 }, { wch: 14 }];
  ws2['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  XLSX.utils.book_append_sheet(wb, ws2, 'Rüb Breakdown');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}
