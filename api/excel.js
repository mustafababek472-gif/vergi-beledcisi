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

module.exports = { generateBeyanname };
