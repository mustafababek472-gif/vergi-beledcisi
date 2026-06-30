'use strict';

const VERGILER = [
  // ─────────────────────────────────────────────────────────────────────────
  // 1. GƏLİR VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'gelir',
    ad: 'Gəlir Vergisi',
    emoji: '💼',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.96–115, m.101–102',
    qisa: 'Fiziki şəxsin gəlirindən tutulan vergi',

    izahat: {
      neDir: 'Fiziki şəxsin əldə etdiyi gəlirdən tutulur. Muzdlu işçinin maaşı, fərdi sahibkarın gəliri, icarə, dividend — hamısı gəlir vergisinin obyektidir (VM m.96). Rezident fiziki şəxslər Azərbaycanda və xaricdə əldə etdikləri bütün gəlirlər üzrə vergi ödəyir.',
      kimOdeyir: 'Aylıq maaş alan işçilər (işəgötürən mənbədə tutur), fərdi sahibkarlar (hesab-hesabat qrupu — 3% / 10% / 14%), icarə gəliri olan fiziki şəxslər, dividend alan səhmdarlar, müqavilə əsasında xidmət göstərən şəxslər.',
      neZamanTetbiq: 'İşəgötürən hər ay mənbədə tutur (muzdlu iş). Fərdi sahibkarlar üçün rüblük bəyannamə. İcarə gəlirləri üçün il sonu bəyannamə (fiziki şəxsə icarədə). Dividend ödənişlərində mənbədə tutulur.',
      dərəcələr: [
        { ad: 'Rejim A — Özəl / Qeyri-neft (≤2500 AZN)',   dərəcə: '3%',  sert: 'VM m.101.1' },
        { ad: 'Rejim A — Özəl / Qeyri-neft (2500–8000 AZN)', dərəcə: '75 + (x−2500)×10%', sert: 'VM m.101.1' },
        { ad: 'Rejim A — Özəl / Qeyri-neft (>8000 AZN)',    dərəcə: '625 + (x−8000)×14%', sert: 'VM m.101.1' },
        { ad: 'Rejim B — Dövlət / Neft-qaz (≤2500 AZN)',    dərəcə: '14%', sert: 'VM m.101.2' },
        { ad: 'Rejim B — Dövlət / Neft-qaz (>2500 AZN)',    dərəcə: '350 + (x−2500)×25%', sert: 'VM m.101.2' },
        { ad: 'Qeyri-rezident (sabit)',                      dərəcə: '25%', sert: 'VM m.125' },
        { ad: 'İcarə — yaşayış + fiziki şəxsə',             dərəcə: '10%', sert: 'VM m.96' },
        { ad: 'İcarə — qeyri-yaşayış / hüquqi şəxsə',      dərəcə: '14%', sert: 'VM m.96' },
        { ad: 'Dividend',                                    dərəcə: '5%',  sert: 'VM m.123 (2024-dən)' },
      ],
      formula: 'Muzdlu: max(0, brüt − güzəşt − statusAzad) × dərəcə. Standart güzəşt (200 AZN) YALNIZ brüt ≤ 2500 + əsas iş + rezident şərtlərini birdən ödəyəndə tətbiq edilir. DSMF və İTS güzəştdən TƏSİRLƏNMİR — hər zaman tam brütdən hesablanır. Status azadolmaları (m.102): Şəhid/Qəhrəman/Əlil/Köçkün qrupundan YALNIZ ən böyüyü götürülür (MAX qaydası), üzərinə 3+ himayə güzəşti (+50 AZN) əlavə edilir. DSMF işçi payı (Rejim A): brüt ≤ 200 → brüt×3%; brüt 200–8000 → 6+(brüt−200)×10%; brüt > 8000 → 786+(brüt−8000)×10%. Rejim B: brüt×3% (sabit). İTS: brüt ≤ 2500 → brüt×2%; brüt > 2500 → 50+(brüt−2500)×0.5%. İşsizlik sığortası: brüt×0.5%.',
      nümunələr: [
        {
          başlıq: 'Rejim A, 3000 AZN brüt (əsas iş)',
          giriş: { brut: 3000, rejim: 'A', esasIs: true, rezident: true },
          nəticə: { guzest: 0, baza: 3000, gv: 125, dsmf: 286, its: 52.5, issizlik: 15, net: 2521.5 },
          izah: 'Brüt 2500-dən böyük olduğundan standart güzəşt (200 AZN) tətbiq edilmir. Baza = 3000 AZN. GV = 75 + (3000−2500)×10% = 125 AZN. DSMF = 6 + (3000−200)×10% = 6+280 = 286 AZN. İTS = 50 + (3000−2500)×0.5% = 52.5 AZN. İşsizlik = 3000×0.5% = 15 AZN. Net = 3000−125−286−52.5−15 = 2521.5 AZN.',
        },
        {
          başlıq: 'Şəhid ailəsi + Milli Qahrəman, 2000 AZN brüt',
          giriş: { brut: 2000, rejim: 'A', esasIs: true, rezident: true, stSehid: true, stQahraman: true },
          nəticə: { guzest: 200, statusMax: 800, statusHimaye: 0, statusAzad: 800, baza: 1000, gv: 30 },
          izah: 'm.102.7: Şəhid ailəsi (800 AZN) və Milli Qahrəman (400 AZN) MAX qrupundadır — toplanmır, ən böyüyü götürülür: max(800,400) = 800 AZN. Standart güzəşt: brüt ≤ 2500 + əsas iş → 200 AZN. Baza = 2000 − 200 − 800 = 1000 AZN. GV = 1000 × 3% = 30 AZN.',
        },
        {
          başlıq: 'İcarə gəliri — 1000 AZN/ay, yaşayış, fiziki şəxsə',
          giriş: { meblug: 1000, mulkNov: 'yasayis', icereciNov: 'fiziki' },
          nəticə: { dərəcə: '10%', vergi: 100, net: 900 },
          izah: 'Yaşayış mülkü + fiziki şəxs icarəçi: 10% dərəcə. Vergi = 1000 × 10% = 100 AZN. Bəyannamə il sonunda verilir. Hüquqi şəxs icarəçi olsaydı 14% tətbiq edilərdi.',
        },
        {
          başlıq: 'Dividend — 5000 AZN yerli şirkətdən',
          giriş: { meblug: 5000, dividendNov: 'yerli' },
          nəticə: { dərəcə: '5%', vergi: 250, net: 4750 },
          izah: 'Dividend mənbədə tutulur — şirkət ödəyir. Dərəcə: 5% (VM m.123, 2024-dən). Vergi = 5000 × 5% = 250 AZN. Dividend alanın əlavə bəyannamə verməsinə ehtiyac yoxdur.',
        },
      ],
      güzəştlər: [
        { ad: 'Standart güzəşt', məbləğ: 200, növ: 'üstəlik', şərt: 'YALNIZ: brüt ≤ 2500 AZN + əsas iş yeri + rezident — üçü birlikdə', maddə: 'm.102.1.1' },
        { ad: 'Şəhid ailəsi güzəşti', məbləğ: 800, növ: 'max_grupu', şərt: 'Şəhidin ana, ata, arvad/ər, uşağı olmaq', maddə: 'm.102.1-1' },
        { ad: 'Milli Qəhrəman / müharibə əlili', məbləğ: 400, növ: 'max_grupu', şərt: 'Milli Qəhrəman fərmanı və ya I qrup müharibə əlili sənədi', maddə: 'm.102.2' },
        { ad: 'I/II qrup əlil', məbləğ: 200, növ: 'max_grupu', şərt: 'MSEK rəyi ilə I və ya II qrup əlillik', maddə: 'm.102.3' },
        { ad: 'Məcburi köçkün / 20 Yanvar', məbləğ: 100, növ: 'max_grupu', şərt: 'Qaçqın vəsiqəsi və ya 20 Yanvar şəhadətnaməsi', maddə: 'm.102.4' },
        { ad: '3+ nəfər himayəsindədir', məbləğ: 50, növ: 'üstəlik', şərt: 'MAX qrupuna əlavə olunur — üç və daha çox himayəçi sənədləşdirilmiş', maddə: 'm.102.5' },
        { ad: '3 il yaşayış qeydiyyatı — əmlak satışı', məbləğ: null, növ: 'tam_azad', şərt: 'Satılan mülkdə 3 il fasiləsiz yaşayış qeydiyyatı (mülkiyyət müddəti deyil!)', maddə: 'm.102.1.22' },
      ],
      tələlər: [
        'Şəhid güzəşti (800) MAX qrupundadır — Milli Qahrəman (400) ilə TOPLANMIR (m.102.7). Yanlış: 800+400=1200. Düzgün: max(800,400)=800.',
        'DSMF və İTS güzəştdən TƏSİRLƏNMİR — hər zaman tam brütdən hesablanır. Bunu nəzərə almayan kalkulyatorlar yanlış nəticə verir!',
        'Standart güzəşt (200 AZN) ikinci iş yerində tətbiq edilmir — yalnız əsas iş yerindədir.',
        'İTS həddi 2026-da 8000 AZN-dən 2500 AZN-ə ENDİRİLDİ — köhnə kalkulyatorlar bu dəyişikliyi əks etdirmir.',
        'Qeyri-rezidentdə HEÇ BİR güzəşt tətbiq edilmir (m.125) — yalnız sabit 25% dərəcə.',
        'İcarədə fiziki şəxs icarəçi (10%) ilə hüquqi şəxs icarəçi (14%) fərqlidir — dərəcəni qarışdırmayın.',
      ],
      faydalıMəlumat: 'Rejim A-da brüt 2500 AZN-ə yaxındırsa, onu 2500-dən aşağı saxlamaq vergi yükünü kəskin azaldır (3% vs 10%). Əsas iş yerini müəyyən edin — eyni vaxtda iki iş yeri varsa, yalnız birini əsas seçin. DSMF üçün ayrıca nəzərdən keçirin: 2026-da minimum DSMF işçi payı aylıq 6 AZN, işəgötürən payı isə tam hüquqi tənzimləmə ilə hesablanır.',
    },

    options: [
      {
        id: 'gelir-nov', tip: 'select', label: 'Gəlir növü',
        choices: [
          { value: 'muzdu',    label: 'Muzdlu işçi (aylıq maaş)' },
          { value: 'icare',    label: 'İcarə gəliri' },
          { value: 'dividend', label: 'Dividend' },
        ],
      },

      // ── Muzdu qrupu ──
      { id: 'brut', tip: 'number', label: 'Brüt maaş (AZN)', min: 0, placeholder: '3000', qrup: 'muzdu' },
      {
        id: 'rejim', tip: 'radio', label: 'Vergi rejimi', qrup: 'muzdu',
        choices: [
          { value: 'A', label: 'Rejim A — Özəl / Qeyri-neft', aciq: '3% / 10% / 14%' },
          { value: 'B', label: 'Rejim B — Dövlət / Neft-qaz', aciq: '14% / 25%' },
        ],
      },
      { id: 'esas-is',   tip: 'checkbox', label: 'Bu mənim əsas iş yerimdir (standart güzəşt üçün)',     default: true,  qrup: 'muzdu' },
      { id: 'qeyri-rez', tip: 'checkbox', label: 'Qeyri-rezidentəm (güzəştlər tətbiq edilmir, m.125)',    default: false, qrup: 'muzdu' },
      {
        id: 'status-sec', tip: 'section', label: 'Status azadolmaları (m.102)', qrup: 'muzdu',
        qeyd: '↑ Şəhid / Qəhrəman / Əlil / Köçkün qrupundan yalnız ən böyüyü götürülür (m.102.7)',
        children: [
          { id: 'st-sehid',    tip: 'checkbox', label: 'Şəhid ailəsi — 800 AZN/ay (m.102.1-1)' },
          { id: 'st-qahraman', tip: 'checkbox', label: 'Milli Qəhrəman / müh.əlili — 400 AZN/ay (m.102.2)' },
          { id: 'st-elil',     tip: 'checkbox', label: 'I/II qrup əlil — 200 AZN/ay (m.102.3)' },
          { id: 'st-kocgun',   tip: 'checkbox', label: 'Məcburi köçkün / 20 Yanvar — 100 AZN/ay (m.102.4)' },
          { id: 'st-himaye',   tip: 'checkbox', label: '3+ nəfər himayəsindədir — +50 AZN/ay (m.102.5, üstəlik)' },
        ],
      },
      { id: 'isgoturen-goster', tip: 'checkbox', label: 'İşəgötürənin əlavə yükünü göstər (DSMF işəgötürən payı)', default: false, qrup: 'muzdu' },

      // ── İcarə qrupu ──
      { id: 'ic-meblug',    tip: 'number', label: 'Aylıq icarə məbləği (AZN)', min: 0, placeholder: '800', qrup: 'icare' },
      {
        id: 'mulk-nov', tip: 'radio', label: 'Mülk növü', qrup: 'icare',
        choices: [
          { value: 'yasayis', label: 'Yaşayış mülkü (mənzil, ev)' },
          { value: 'qeyri',   label: 'Qeyri-yaşayış (ofis, mağaza, anbar)' },
        ],
      },
      {
        id: 'icareci-nov', tip: 'radio', label: 'İcarəçi növü', qrup: 'icare',
        choices: [
          { value: 'fiziki', label: 'Fiziki şəxs (bəyannamə il sonunda, 10%)' },
          { value: 'huquqi', label: 'Hüquqi şəxs (mənbədə tutur, 14%)' },
        ],
      },

      // ── Dividend qrupu ──
      { id: 'dividend-meblug', tip: 'number', label: 'Dividend məbləği (AZN)', min: 0, placeholder: '5000', qrup: 'dividend' },
      {
        id: 'dividend-nov', tip: 'radio', label: 'Dividend mənbəyi', qrup: 'dividend',
        choices: [
          { value: 'yerli',  label: 'Yerli şirkətdən (10%)' },
          { value: 'xarici', label: 'Xarici şirkətdən (10%)' },
        ],
      },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 2. SADƏLƏŞDİRİLMİŞ VERGİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'sv',
    ad: 'Sadələşdirilmiş Vergi',
    emoji: '🛒',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.218–220',
    qisa: 'Fərdi sahibkarlar üçün dövriyyədən sabit % — sadə rejim',

    izahat: {
      neDir: 'Fərdi sahibkarlar üçün xüsusi güzəştli vergi rejimi. Dövriyyədən sabit faiz — mürəkkəb uçot, xərc sənədi tələb etmir (VM m.218–220). Gəlir vergisi, ƏDV əvəzinə tətbiq edilir; sadə hesabat sistemi ilə çalışır.',
      kimOdeyir: 'Vergisi mənbədə tutulmayan gəliri olan fiziki şəxslər: dükançılar, restoran sahibləri, xidmət göstərənlər, bazarda satıcılar. Aylıq dövriyyəsi 200 000 AZN-i keçməyən şəxslər bu rejimdə qala bilər.',
      neZamanTetbiq: 'Rüblük — e-taxes.gov.az üzərindən elektron bəyannamə. Bəyannamə tələb etmir (rüblük hesabat kifayət edir). Ödəniş rübün bitməsindən 20 gün ərzindədir.',
      dərəcələr: [
        { ad: 'Ümumi ticarət / xidmət',        dərəcə: '2%',               sert: 'VM m.220.1' },
        { ad: 'İaşə — nağd ödəniş',            dərəcə: '8%',               sert: 'VM m.220.1-1' },
        { ad: 'İaşə — POS / nağdsız ödəniş',   dərəcə: '6%',               sert: 'VM m.220.1-1' },
        { ad: 'Topdan ticarət',                 dərəcə: 'XARIC (m.218.5.9)', sert: '2019-dan qüvvədədir' },
      ],
      formula: 'SV = dövriyyə × dərəcə. DSMF 2026: gəlirin 2% (minimum 60 AZN/ay, maksimum 400 AZN/ay). İTS: 16 AZN/ay sabit. ƏDV həddi testi: nağd dövriyyə > 200 000 AZN/ay → ƏDV öhdəliyi; POS varsa test: POS dövriyyəsi × 0.5 + nağd dövriyyə > 200 000 AZN/ay → ƏDV öhdəliyi (POS əmsalı YALNIZ hədd testinə aiddir, vergi hesabına deyil).',
      nümunələr: [
        {
          başlıq: 'Ümumi ticarət — 10 000 AZN/ay dövriyyə',
          giriş: { dovriyye: 10000, nov: 'umumi' },
          nəticə: { sv: 200, dsmf: 200, its: 16, cumle: 416 },
          izah: 'SV = 10000 × 2% = 200 AZN. DSMF = min(400, 10000 × 2%) = min(400, 200) = 200 AZN. İTS = 16 AZN sabit. Cəmi ödəniş: 416 AZN/ay.',
        },
        {
          başlıq: 'İaşə: 3000 AZN nağd + 2000 AZN POS',
          giriş: { nagd: 3000, pos: 2000, nov: 'iase' },
          nəticə: { nagdVergi: 240, posVergi: 120, svCumle: 360, dsmf: 100, its: 16 },
          izah: 'Nağd: 3000 × 8% = 240 AZN. POS: 2000 × 6% = 120 AZN. SV cəmi: 360 AZN. DSMF = min(400, 5000 × 2%) = 100 AZN. İTS = 16 AZN.',
        },
        {
          başlıq: 'ƏDV həddi testi — 250 000 AZN nağd dövriyyə',
          giriş: { dovriyye: 250000, nov: 'umumi', posVar: false },
          nəticə: { edvXeberdariq: true, sv: 5000 },
          izah: 'Nağd dövriyyə 250 000 AZN > 200 000 AZN hədd → ƏDV öhdəliyi yaranır! SV = 250000 × 2% = 5000 AZN. Sahibkar ƏDV ödəyicisinə keçid üçün 5 gün ərzində qeydiyyata alınmalıdır.',
        },
        {
          başlıq: 'ƏDV həddi testi — 250 000 AZN dövriyyə + POS var',
          giriş: { dovriyye: 250000, nov: 'umumi', posVar: true },
          nəticə: { edvXeberdariq: false, sv: 5000 },
          izah: 'POS var: test = 250000 × 0.5 = 125 000 AZN < 200 000 AZN hədd → ƏDV öhdəliyi yaranmır (hələlik). SV = 250000 × 2% = 5000 AZN olaraq qalır.',
        },
      ],
      güzəştlər: [
        { ad: 'DSMF minimum', məbləğ: 60, növ: 'üstəlik', şərt: 'Aylıq gəlir × 2% < 60 AZN olsa, minimum 60 AZN ödənilir', maddə: 'DSMF Qanunu 2026' },
        { ad: 'DSMF maksimum', məbləğ: 400, növ: 'üstəlik', şərt: 'Aylıq gəlir × 2% > 400 AZN olsa, maksimum 400 AZN ödənilir', maddə: 'DSMF Qanunu 2026' },
        { ad: 'POS əmsalı (ƏDV həddi üçün)', məbləğ: null, növ: 'üstəlik', şərt: 'POS terminası olan sahibkarın dövriyyəsi × 0.5 ilə ƏDV həddi yoxlanır', maddə: 'VM m.218.5' },
      ],
      tələlər: [
        'Topdan ticarət 2019-dan sadələşdirilmiş rejimdən XARIC (m.218.5.9) — bu rejimdə topdan iş ciddi cərimə riskidir!',
        'POS 0.5 əmsalı YALNIZ 200k ƏDV hədd testinə aiddir — vergi özü həmişə tam dövriyyədən hesablanır (2% və ya 6/8%)!',
        'İaşədə nağd (8%) + POS (6%) AYRI-AYRI hesablanır (m.220.1-1) — orta götürmək yanlışdır.',
        'DSMF 2026-da yeniləndi: köhnə region əsaslı sabit məbləğ sistemi ləğv edildi, indi gəlirin 2% (min 60, max 400).',
        '200k hədd aylıq yoxlanır — bir ay keçirsə, növbəti aydan ƏDV ödəyicisinə qeydiyyat lazımdır.',
      ],
      faydalıMəlumat: 'Sadələşdirilmiş vergi ən geniş yayılmış FS rejimidir. Rüblük hesabat sadədir, lakin aylıq dövriyyəni izləmək vacibdir — 200k hədd keçilərsə, ƏDV öhdəliyi avtomatik yaranır. POS terminal qurmaq həm ƏDV həddi üçün üstünlük verir, həm də sahibkarın etibarını artırır.',
    },

    options: [
      {
        id: 'sv-nov', tip: 'select', label: 'Fəaliyyət növü',
        choices: [
          { value: 'umumi',  label: 'Ümumi ticarət / xidmət (2%)' },
          { value: 'iase',   label: 'İaşə / restoran (nağd 8%, POS 6%)' },
          { value: 'topdan', label: '⚠️ Topdan ticarət (xaric — VM m.218.5.9)' },
        ],
      },
      // ── Ümumi ticarət qrupu ──
      { id: 'sv-dovriyye', tip: 'number', label: 'Aylıq dövriyyə (AZN)', min: 0, placeholder: '10000', qrup: 'umumi' },
      { id: 'sv-pos', tip: 'checkbox', label: 'POS terminal var (ƏDV 200k hədd testinə 0.5 əmsalı tətbiq olunur)', default: false, qrup: 'umumi' },
      // ── İaşə qrupu ──
      { id: 'sv-nagd',    tip: 'number', label: 'Nağd dövriyyə (AZN)',  min: 0, placeholder: '3000', qrup: 'iase' },
      { id: 'sv-pos-amt', tip: 'number', label: 'POS dövriyyəsi (AZN)', min: 0, placeholder: '2000', qrup: 'iase' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 3. AKSİZ VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'aksiz',
    ad: 'Aksiz Vergisi',
    emoji: '🚗',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.182–196',
    qisa: 'Avto, yanacaq, tütün, spirtə tətbiq edilən xüsusi istehlak vergisi',

    izahat: {
      neDir: 'Xüsusi istehlak mallarına (avtomobil, yanacaq, tütün məmulatı, spirtli içki) tətbiq edilən dolayı vergi. İdxalçı və ya istehsalçı ödəyir; istehlakçıya qiymətə daxil edilir (VM m.182–196). Aksiz markası ilə tənzimlənir.',
      kimOdeyir: 'Aksizli malları idxal edən hüquqi və fiziki şəxslər, yerli istehsalçılar. Avtomobil idxalında gömrük rəsmiləşdirməsi zamanı aksiz də ödənilir.',
      neZamanTetbiq: 'Gömrük rəsmiləşdirməsində (idxal) və ya satışdan əvvəl (yerli istehsal). Yanacaqda — hər satış aktında avtomatik.',
      dərəcələr: [
        { ad: 'Avto benzin — 0–1500 sm³',    dərəcə: '0.08 AZN/sm³', sert: 'VM m.190.1' },
        { ad: 'Avto benzin — 1501–2000 sm³',  dərəcə: '0.12 AZN/sm³', sert: 'VM m.190.1' },
        { ad: 'Avto benzin — 2001–3000 sm³',  dərəcə: '0.20 AZN/sm³', sert: 'VM m.190.1' },
        { ad: 'Avto benzin — 3001–3500 sm³',  dərəcə: '0.30 AZN/sm³', sert: 'VM m.190.1' },
        { ad: 'Avto benzin — 3501+ sm³',      dərəcə: '0.50 AZN/sm³', sert: 'VM m.190.1' },
        { ad: 'Yaş əmsalı — benzin 7+ il',    dərəcə: '×1.5',          sert: 'VM m.190.3' },
        { ad: 'Yaş əmsalı — dizel 7+ il',     dərəcə: '×2.0',          sert: 'VM m.190.3 (2026 yeni)' },
        { ad: 'Elektrik avtomobil',            dərəcə: 'TAM AZAD (aksiz+gömrük+ƏDV=0)', sert: 'VM m.190' },
        { ad: 'Hibrid (2026-dan)',             dərəcə: 'Güzəştsiz — benzin dərəcəsi tətbiq olunur', sert: 'VM m.190 (dəyişiklik 2026)' },
        { ad: 'Benzin A-95',                  dərəcə: '250 AZN/ton',   sert: 'VM m.191' },
        { ad: 'Dizel yanacağı',               dərəcə: '200 AZN/ton',   sert: 'VM m.191' },
        { ad: 'Aviasiya yanacağı',            dərəcə: '40 AZN/ton',    sert: 'VM m.191' },
        { ad: 'Siqaret (kvant aksiz)',        dərəcə: '20 qəpik/ədəd', sert: 'VM m.193' },
        { ad: 'Siqaret (ad valorem)',          dərəcə: '+15% pərakəndə qiymətindən', sert: 'VM m.193' },
        { ad: 'Etanol (spirt)',               dərəcə: '3 AZN/litr',    sert: 'VM m.194' },
      ],
      formula: 'Avto: aksiz = sm³ × baza_dərəcə × yaş_əmsalı. Yaş əmsalı: istehsal ili 7 il və daha köhnədirsə — benzin ×1.5, dizel ×2.0; yeni avtomobillərdə əmsal 1.0. Elektrik: aksiz = 0. Tütün: aksiz = (ədəd × 0.20) + (qiymet_100_edede / 100 × ədəd × 15%). Spirt: aksiz = litr × 3.',
      nümunələr: [
        {
          başlıq: 'BMW 2.0L dizel, 2015-ci il (9 yaşlı)',
          giriş: { nov: 'dizel', sm3: 2000, yasIl: 2015 },
          nəticə: { bazaDerece: 0.12, yasEmsali: 2.0, aksiz: 480 },
          izah: '2026 − 2015 = 11 il → 7 ildən böyük, dizel → yaş əmsalı 2.0. Baza dərəcə: 2000 sm³ aralığı → 0.12 AZN/sm³. Aksiz = 2000 × 0.12 × 2.0 = 480 AZN.',
        },
        {
          başlıq: 'Tesla Model 3 (elektrik)',
          giriş: { nov: 'elektrik' },
          nəticə: { tamAzad: true, aksiz: 0, gomruk: 0, edv: 0 },
          izah: 'Elektrik avtomobil — aksiz, gömrük rüsumu, ƏDV hamısı sıfırdır (VM m.190). Ən sərfəli idxal rejimidir.',
        },
        {
          başlıq: 'Toyota Camry 2.5L benzin, 2022-ci il',
          giriş: { nov: 'benzin', sm3: 2500, yasIl: 2022 },
          nəticə: { bazaDerece: 0.20, yasEmsali: 1.0, aksiz: 500 },
          izah: '2026 − 2022 = 4 il → 7 ildən kiçik → yaş əmsalı 1.0. 2500 sm³ aralığı → 0.20 AZN/sm³. Aksiz = 2500 × 0.20 × 1.0 = 500 AZN.',
        },
        {
          başlıq: 'Siqaret — 1000 ədəd, pərakəndə qiymət 12 AZN/100 ədəd',
          giriş: { nov: 'tutun', eded: 1000, qiymet100: 12 },
          nəticə: { kvantAksiz: 200, adValorem: 18, aksizCumle: 218 },
          izah: 'Kvant aksiz: 1000 × 0.20 = 200 AZN. Ad valorem: (12/100) × 1000 × 15% = 18 AZN. Cəmi: 218 AZN.',
        },
      ],
      güzəştlər: [
        { ad: 'Elektrik avtomobil tam azadlığı', məbləğ: null, növ: 'tam_azad', şərt: 'Elektrik mühərrikli avtomobil — aksiz, gömrük, ƏDV sıfır', maddə: 'VM m.190' },
      ],
      tələlər: [
        'Hibrid avtomobil 2026-dan güzəştsiz — köhnə 50% güzəşt ləğv edildi! Hibrid üçün benzin dərəcəsi tam tətbiq olunur.',
        'Dizel 7+ yaşlı avtomobil: yaş əmsalı ×2.0 (köhnə qaydada ×1.2 idi — 2026 dəyişikliyi).',
        'Elektrik TAM azaddır — aksiz+gömrük+ƏDV = 0. Bu şərtsiz azadlıqdır.',
        'Siqaret aksizi KUMULYATIV: kvant (ədədə görə) + ad valorem (qiymətə görə) — birini unutmayın.',
        'Yaş hesablamasında idxal ili yox, İSTEHSAL ili götürülür.',
      ],
      faydalıMəlumat: 'Elektrik avtomobil idxalı hazırda ən sərfəlidir — heç bir aksiz, gömrük, ƏDV yoxdur. Dizel yaşlı avtomobillərdə aksiz yükü çox böyük ola bilər — ×2.0 əmsal ilə. CIF dəyəri bilinərsə, gömrük rüsumu (CIF × 15%) və ƏDV ((CIF+aksiz+gömrük) × 18%) da hesablamaq mümkündür.',
    },

    options: [
      {
        id: 'aksiz-kat', tip: 'select', label: 'Aksiz kateqoriyası',
        choices: [
          { value: 'avto',    label: 'Avtomobil' },
          { value: 'yanacaq', label: 'Yanacaq / neft məhsulları' },
          { value: 'tutun',   label: 'Tütün məmulatı' },
          { value: 'spirt',   label: 'Spirtli içki' },
        ],
      },
      // ── Avto qrupu ──
      {
        id: 'avto-nov', tip: 'radio', label: 'Mühərrik növü', qrup: 'avto',
        choices: [
          { value: 'benzin',   label: 'Benzin' },
          { value: 'dizel',    label: 'Dizel' },
          { value: 'elektrik', label: '⚡ Elektrik (TAM AZAD — aksiz+gömrük+ƏDV=0)' },
          { value: 'hibrid',   label: 'Hibrid (2026-dan güzəştsiz — benzin dərəcəsi tətbiq edilir!)' },
        ],
      },
      { id: 'avto-sm3', tip: 'number', label: 'Mühərrik həcmi (sm³)', placeholder: '1600', min: 100, max: 8000, qrup: 'avto', novlar: ['benzin', 'dizel', 'hibrid'] },
      { id: 'avto-yas', tip: 'number', label: 'İstehsal ili', placeholder: '2020', min: 1990, max: 2026, qrup: 'avto', novlar: ['benzin', 'dizel', 'hibrid'] },
      { id: 'avto-cif', tip: 'number', label: 'CIF dəyəri (AZN, opsional — gömrük + ƏDV hesablamaq üçün)', placeholder: '0', min: 0, qrup: 'avto' },
      // ── Yanacaq qrupu ──
      {
        id: 'yanacaq-nov', tip: 'select', label: 'Yanacaq növü', qrup: 'yanacaq',
        choices: [
          { value: 'benzin95',  label: 'Benzin A-95 (250 AZN/ton)' },
          { value: 'dizel',     label: 'Dizel (200 AZN/ton)' },
          { value: 'aviasiya',  label: 'Aviasiya yanacağı (40 AZN/ton)' },
        ],
      },
      { id: 'yanacaq-ton', tip: 'number', label: 'Miqdar (ton)', placeholder: '1', min: 0, qrup: 'yanacaq' },
      // ── Tütün qrupu ──
      { id: 'tutun-eded',   tip: 'number', label: 'Siqaret sayı (ədəd)',                 placeholder: '1000', min: 0, qrup: 'tutun' },
      { id: 'tutun-qiymet', tip: 'number', label: 'Pərakəndə qiymət (AZN / 100 ədəd)',  placeholder: '10',   min: 0, qrup: 'tutun' },
      // ── Spirt qrupu ──
      { id: 'spirt-litr', tip: 'number', label: 'Etanol miqdarı (litr)', placeholder: '100', min: 0, qrup: 'spirt' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 4. YOL VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'yol',
    ad: 'Yol Vergisi',
    emoji: '🛣️',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.199',
    qisa: 'Yollardan istifadəyə görə ödənilən vergi — yanacaq aksizinə inteqrasiya edilib',

    izahat: {
      neDir: 'Azərbaycan ərazisindəki yollardan istifadəyə görə ödənilən vergi. 2025-dən yanacaq aksizinə inteqrasiya edilmişdir — yanacaq alanda avtomatik ödənilir. Minik, yük, avtobus üçün ayrıca illik sahə əsaslı hesablama da mövcuddur (bələdiyyə payı).',
      kimOdeyir: 'Yanacaq alıcıları dolayı yolla ödəyir (yanacağın qiymətinə daxildir). Minik/yük avtoları sahibləri bələdiyyəyə sahə əsaslı illik ödəniş edir.',
      neZamanTetbiq: 'Yanacaq aksizi ilə birlikdə hər doldurulma zamanı. İllik nəqliyyat ödənişi üçün bələdiyyə bildiriş göndərir.',
      dərəcələr: [
        { ad: 'Minik avto — ≤2000 sm³',      dərəcə: '1 AZN/ay',             sert: 'VM m.199' },
        { ad: 'Minik avto — 2001–3000 sm³',   dərəcə: '1.5 AZN/ay',           sert: 'VM m.199' },
        { ad: 'Minik avto — 3001+ sm³',       dərəcə: '2 AZN/ay',             sert: 'VM m.199' },
        { ad: 'Yük maşını',                   dərəcə: '2 AZN/ton başına/ay',   sert: 'VM m.199' },
        { ad: 'Avtobus / mikroavtobus',        dərəcə: '1.5 AZN/oturacaq/ay',  sert: 'VM m.199' },
      ],
      formula: 'Minik: aylıq yol vergisi = sm³ diapazonu × tarifu. Yük: aylıq = ton sayı × 2 AZN. Avtobus: aylıq = oturacaq sayı × 1.5 AZN. İllik = aylıq × 12.',
      nümunələr: [
        {
          başlıq: 'Minik avto 1800 sm³',
          giriş: { nov: 'minik', sm3: 1800 },
          nəticə: { aylik: 1, illik: 12 },
          izah: '1800 sm³ ≤ 2000 sm³ diapazonu → 1 AZN/ay. İllik = 12 AZN. Bu məbləğ yanacaq aksizinə artıq daxildir.',
        },
        {
          başlıq: 'Yük maşını 8 tonluq',
          giriş: { nov: 'yuk', ton: 8 },
          nəticə: { aylik: 16, illik: 192 },
          izah: '8 ton × 2 AZN/ton = 16 AZN/ay. İllik = 192 AZN.',
        },
        {
          başlıq: '30 oturacaqlı avtobus',
          giriş: { nov: 'avtobus', oturacaq: 30 },
          nəticə: { aylik: 45, illik: 540 },
          izah: '30 oturacaq × 1.5 AZN = 45 AZN/ay. İllik = 540 AZN.',
        },
      ],
      güzəştlər: [
        { ad: 'Elektrik avtomobil', məbləğ: null, növ: 'tam_azad', şərt: 'Elektrik nəqliyyat vasitəsi yol vergisindən azaddır', maddə: 'VM m.199' },
      ],
      tələlər: [
        'Yanacaq aksizinə daxil edilib — yanacaq alanda ödəyirsən, ayrıca bəyannamə tələb olunmur (yeni sistem 2025-dən).',
        'Bəzi onlayn kalkulyatorlar köhnə ayrı yol vergisi sistemini göstərir — artıq yanacaq qiymətinə daxildir.',
        'Nəqliyyat vasitəsinin texniki pasportundakı "motor həcmi" rubrikasına baxın — faktiki sm³ ilə qeydiyyat sm³ fərq edə bilər.',
      ],
      faydalıMəlumat: 'Yol vergisi məbləği kiçik görünür, lakin yük parkı üçün illik hesabda mühüm rəqəmə çevrilə bilər. Elektrik avtomobil sahibləri yol vergisindən azaddır — bu da elektrikin əlavə üstünlüyüdür.',
    },

    options: [
      {
        id: 'yol-nov', tip: 'radio', label: 'Nəqliyyat növü',
        choices: [
          { value: 'minik',    label: 'Minik avtomobil' },
          { value: 'yuk',      label: 'Yük maşını' },
          { value: 'avtobus',  label: 'Avtobus / mikroavtobus' },
        ],
      },
      { id: 'yol-sm3',      tip: 'number', label: 'Mühərrik həcmi (sm³)', placeholder: '1600', min: 100,  max: 8000, qrup: 'minik' },
      { id: 'yol-ton',      tip: 'number', label: 'Yük tutumu (ton)',      placeholder: '5',    min: 0.5,  max: 100,  qrup: 'yuk' },
      { id: 'yol-oturacaq', tip: 'number', label: 'Oturacaq sayı',         placeholder: '20',   min: 1,    max: 200,  qrup: 'avtobus' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 5. ƏMLAK SATIŞI VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'emlak-satis',
    ad: 'Əmlak Satışı Vergisi',
    emoji: '🏠',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.102.1.22, m.218-1',
    qisa: 'Fiziki şəxsin əmlak satışından əldə etdiyi gəlirə sadələşdirilmiş vergi',

    izahat: {
      neDir: 'Fiziki şəxsin daşınmaz əmlak satışından əldə etdiyi gəlirə tətbiq edilən sadələşdirilmiş vergi (VM m.102.1.22, m.218-1). Yaşayış əmlakında ilk 30 m² vergisizdir. Qeyri-yaşayışda bütün sahə vergiyə tutulur.',
      kimOdeyir: 'Daşınmaz əmlakını satan fiziki şəxslər. Notariat zamanı verginin bir hissəsi ödənilir, qalan hissə bəyannamə ilə tənzimlənir.',
      neZamanTetbiq: 'Satış (alqı-satqı müqaviləsinin imzalanması) zamanı. Notariat haqq da həmin anda ödənilir. İl sonu bəyannamə tələb oluna bilər.',
      dərəcələr: [
        { ad: 'Yaşayış — standart zona',         dərəcə: 'zona × 3 AZN/m² (ilk 30m² vergisiz)',    sert: 'VM m.218-1' },
        { ad: 'Qeyri-yaşayış',                   dərəcə: 'zona × 3 × 1.5 AZN/m² (bütün sahə)',      sert: 'VM m.218-1' },
        { ad: '3 il yaşayış qeydiyyatı varsa',   dərəcə: 'TAM AZAD (yaşayış üçün)',                 sert: 'VM m.102.1.22' },
        { ad: 'Notariat haqq',                   dərəcə: 'satış məbləğinin 2%-i',                   sert: 'Notariat tariflər' },
      ],
      formula: 'Yaşayış: vergi_sahəsi = max(0, sahə − 30). Vergi = vergi_sahəsi × zona_əmsalı × 3 AZN. 3 il yaşayış qeydiyyatı varsa → vergi = 0. Qeyri-yaşayış: vergi = sahə × zona_əmsalı × 4.5 AZN (heç vaxt azadolma yoxdur). Notariat haqq = satış_məbləği × 2% (hər iki tərəf üçün).',
      nümunələr: [
        {
          başlıq: 'Yaşayış mənzili 75 m², zona 1.0, qeydiyyat 2 il',
          giriş: { nov: 'yasayis', sahe: 75, zona: 1.0, muddet: 'az3' },
          nəticə: { vergiSahe: 45, vergiBaza: 135, notariat: null },
          izah: 'Vergi sahəsi = 75 − 30 = 45 m². Vergi = 45 × 1.0 × 3 = 135 AZN. 3 il qeydiyyat yoxdur, ona görə vergi ödənilir.',
        },
        {
          başlıq: 'Yaşayış mənzili 100 m², 3 il qeydiyyat var',
          giriş: { nov: 'yasayis', sahe: 100, zona: 1.0, muddet: '3plus' },
          nəticə: { tamAzad: true, vergi: 0 },
          izah: '3 il fasiləsiz yaşayış qeydiyyatı var → tam azad. Vergi = 0. Notariat haqq isə satış məbləğindən 2% olaraq qalır.',
        },
        {
          başlıq: 'Qeyri-yaşayış ofisi 50 m², zona 1.5 (Bakı mərkəz)',
          giriş: { nov: 'qeyri', sahe: 50, zona: 1.5 },
          nəticə: { vergi: 337.5 },
          izah: 'Qeyri-yaşayışda azadolma yoxdur: 50 × 1.5 × 4.5 = 337.5 AZN. (4.5 = 3 × 1.5 qeyri-yaşayış əmsalı)',
        },
      ],
      güzəştlər: [
        { ad: '3 il yaşayış qeydiyyatı', məbləğ: null, növ: 'tam_azad', şərt: 'Satılan yaşayış əmlakında 3 il fasiləsiz qeydiyyat (MÜLKİYYƏT MÜDDƏTİ DEYİL — qeydiyyat müddəti!)', maddə: 'm.102.1.22' },
        { ad: 'İlk 30 m² yaşayışda vergisiz', məbləğ: null, növ: 'üstəlik', şərt: 'Yalnız yaşayış əmlakında, qeyri-yaşayışda tətbiq edilmir', maddə: 'VM m.218-1' },
      ],
      tələlər: [
        '"3 il mülkiyyət" yox — "3 il YAŞAYIŞ QEYDİYYATI". Bu iki fərqli şeydir! Mülkiyyət 10 il olsa da, qeydiyyat 1 il olarsa vergi ödənilir.',
        'Qeyri-yaşayış əmlakında HEÇ VAXT azadolma yoxdur — 30m² vergisizliyi yalnız yaşayışa aiddir.',
        'Notariat haqq TAM satış məbləğindən 2%-dir — vergi bazasından deyil.',
        'Zona əmsalı bələdiyyə və ya vergi orqanından öyrənilməlidir — standart 1.0 olmaya bilər.',
        '30m² vergisizliyi fiziki şəxsin BİR MÜLKƏ aiddir — çoxlu mülk satışında hər biri ayrıca hesablanır.',
      ],
      faydalıMəlumat: 'Yaşayış əmlakı satmadan əvvəl həmin mülkdə qeydiyyat müddətinizi yoxlayın. 3 il fasiləsiz qeydiyyat tam vergi azadlığı verir — bu ən böyük güzəştdir. Qeydiyyat dəftərinizin surətini mütləq saxlayın.',
    },

    options: [
      {
        id: 'es-nov', tip: 'radio', label: 'Əmlak növü',
        choices: [
          { value: 'yasayis', label: 'Yaşayış (mənzil, ev, bağ evi)' },
          { value: 'qeyri',   label: 'Qeyri-yaşayış (ofis, mağaza, anbar)' },
        ],
      },
      {
        id: 'es-muddet', tip: 'radio', label: 'Yaşayış qeydiyyatı müddəti (yaşayış üçün)', qrup: 'yasayis',
        choices: [
          { value: '3plus', label: '3 il və daha artıq → TAM AZAD (m.102.1.22)' },
          { value: 'az3',   label: '3 ildən az → Vergi hesablanır' },
        ],
      },
      { id: 'es-sahe', tip: 'number', label: 'Sahə (m²)',                              placeholder: '60',  min: 1, max: 10000 },
      { id: 'es-zona', tip: 'number', label: 'Zona əmsalı (standart = 1.0)',            placeholder: '1.0', step: 0.1, min: 0.5, max: 5.0 },
      { id: 'es-qiymet', tip: 'number', label: 'Satış məbləği (AZN, notariat üçün)', placeholder: '100000', min: 0 },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 6. SABİT MƏBLƏĞ VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'sabit',
    ad: 'Sabit Məbləğ Vergisi',
    emoji: '🪄',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.220-1',
    qisa: 'Xüsusi peşələr üçün ən sadə vergi — baza × zona əmsalı, bəyannamə yoxdur',

    izahat: {
      neDir: 'Müəyyən peşə fəaliyyətləri üçün ən sadə vergi rejimi. Bəyannamə tələb etmir, uçot aparmağa ehtiyac yoxdur. Vergi = baza məbləğ × zona əmsalı (VM m.220-1). Gəlir vergisi və sadələşdirilmiş verginin alternatividir.',
      kimOdeyir: 'Bərbər, fotoqraf, saatçı, taksi sürücüsü, ayaqqabı ustası, tikişçi, dayə, ev işçisi, mühafizəçi, avtobus/yük maşını sahibi — qanunda sadalanan peşə sahibləri.',
      neZamanTetbiq: 'Aylıq ödəniş. e-taxes.gov.az üzərindən elektron ödəniş mümkündür. Bəyannamə tələb edilmir — ödəniş özü kifayətdir.',
      dərəcələr: [
        { ad: 'Bərbər / saç ustası',     dərəcə: '25 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Fotoqraf (studiyasız)',    dərəcə: '20 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Saatçı / texnika tamiri', dərəcə: '15 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Ayaqqabı tamiri',         dərəcə: '10 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Tikişçi',                 dərəcə: '15 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Ofisiant',                dərəcə: '15 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Dayə / ev işçisi',        dərəcə: '20 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Ev təmizliyi / bağban',   dərəcə: '15 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Mühafizəçi (şəxsi)',      dərəcə: '20 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Taksi sürücüsü',          dərəcə: '40 AZN/ay × zona',   sert: 'VM m.220-1' },
        { ad: 'Avtobus (oturacağa görə)', dərəcə: 'oturacaq × tarif × zona', sert: 'VM m.220-1' },
        { ad: 'Yük maşını (tona görə)',   dərəcə: 'ton × tarif × zona',       sert: 'VM m.220-1' },
        { ad: 'Zona əmsalı — Bakı',           dərəcə: '×2.0', sert: 'VM m.220-1' },
        { ad: 'Zona əmsalı — Gəncə/Sumqayıt', dərəcə: '×1.5', sert: 'VM m.220-1' },
        { ad: 'Zona əmsalı — Digər şəhər',    dərəcə: '×1.0', sert: 'VM m.220-1' },
        { ad: 'Zona əmsalı — Kənd/qəsəbə',   dərəcə: '×0.5', sert: 'VM m.220-1' },
      ],
      formula: 'Vergi = baza_məbləğ × zona_əmsalı. DSMF ayrıca: 60 AZN/ay sabit (2026). İTS: 16 AZN/ay sabit. Avtobus: vergi = oturacaq × 1.5 × zona. Yük: vergi = ton × 2 × zona.',
      nümunələr: [
        {
          başlıq: 'Bakıda bərbər',
          giriş: { fealiyyet: 'berber', zona: 'baki' },
          nəticə: { sabitVergi: 50, dsmf: 60, its: 16, cumle: 126 },
          izah: 'Baza 25 AZN × Bakı əmsalı 2.0 = 50 AZN/ay sabit vergi. DSMF = 60 AZN/ay. İTS = 16 AZN/ay. Cəmi: 126 AZN/ay.',
        },
        {
          başlıq: 'Kənddə saatçı',
          giriş: { fealiyyet: 'saatci', zona: 'kend' },
          nəticə: { sabitVergi: 7.5, dsmf: 60, its: 16, cumle: 83.5 },
          izah: 'Baza 15 AZN × Kənd əmsalı 0.5 = 7.5 AZN/ay sabit vergi. DSMF = 60 AZN/ay. İTS = 16 AZN/ay. Cəmi: 83.5 AZN/ay.',
        },
        {
          başlıq: '20 oturacaqlı avtobus — Gəncə',
          giriş: { fealiyyet: 'avtobus', oturacaq: 20, zona: 'boyuk' },
          nəticə: { sabitVergi: 45, dsmf: 60, its: 16, cumle: 121 },
          izah: '20 oturacaq × 1.5 AZN × Gəncə əmsalı 1.5 = 45 AZN/ay. DSMF = 60 AZN. İTS = 16 AZN. Cəmi: 121 AZN/ay.',
        },
      ],
      güzəştlər: [
        { ad: 'Kənd/qəsəbə zona güzəşti', məbləğ: null, növ: 'üstəlik', şərt: 'Kənd və qəsəbədə fəaliyyət üçün zona əmsalı 0.5 — baza məbləğin yarısı', maddə: 'VM m.220-1' },
      ],
      tələlər: [
        'DSMF ayrıca ödənilir (60 AZN/ay, 2026) — sabit vergiyə daxil deyil.',
        'Peşə siyahısında olmayan fəaliyyət sabit məbləğ rejiminə girmir — sadələşdirilmiş vergiyə keçmək lazımdır.',
        'Bərbər studiyası açarsa (işçi götürürsə) sabit məbləğ artıq tətbiq edilmir — FS kimi qeydiyyat lazımdır.',
        'Taksi sürücüsü üçün avtomobilin sahiblik forması (şəxsi vs icarəli) fərq yaratmır — şəxs vergi ödəyir.',
      ],
      faydalıMəlumat: 'Sabit məbləğ vergisi ən sadə vergi rejimidir — gəliri izləmək, xərc sənədi toplamaq lazım deyil. Kənddə fəaliyyət üçün minimal yükdür (0.5 əmsal). Gəliri çox olan peşəkarlara sadələşdirilmiş vergi daha sərfəli ola bilər — müqayisə edin.',
    },

    options: [
      {
        id: 'sabit-feal', tip: 'select', label: 'Fəaliyyət növü',
        choices: [
          { value: 'berber',      label: 'Bərbər / saç ustası',           baza: 25 },
          { value: 'fotograf',    label: 'Fotoqraf (studiyasız)',          baza: 20 },
          { value: 'saatci',      label: 'Saatçı / texnika tamiri',        baza: 15 },
          { value: 'ayaqqabi',    label: 'Ayaqqabı tamiri',               baza: 10 },
          { value: 'tikisci',     label: 'Tikişçi',                       baza: 15 },
          { value: 'ofisiant',    label: 'Ofisiant',                      baza: 15 },
          { value: 'daye',        label: 'Dayə / ev işçisi',              baza: 20 },
          { value: 'evtemizliyi', label: 'Ev təmizliyi / bağban',         baza: 15 },
          { value: 'muhafizeci',  label: 'Mühafizəçi (şəxsi)',            baza: 20 },
          { value: 'taksi',       label: 'Taksi sürücüsü',               baza: 40 },
          { value: 'avtobus',     label: 'Avtobus / mikroavtobus',        baza: null, oturacaqla: true },
          { value: 'yukmasin',    label: 'Yük maşını',                    baza: null, tonla: true },
        ],
      },
      {
        id: 'sabit-zona', tip: 'select', label: 'Bölgə / zona',
        choices: [
          { value: 'baki',  label: 'Bakı',                 emsali: 2.0 },
          { value: 'boyuk', label: 'Gəncə / Sumqayıt',    emsali: 1.5 },
          { value: 'orta',  label: 'Digər şəhər / rayon', emsali: 1.0 },
          { value: 'kend',  label: 'Kənd / qəsəbə',       emsali: 0.5 },
        ],
      },
      { id: 'sabit-oturacaq', tip: 'number', label: 'Oturacaq sayı',     placeholder: '20', min: 1, max: 200, qrup: 'avtobus' },
      { id: 'sabit-ton',      tip: 'number', label: 'Yük tutumu (ton)',  placeholder: '5',  min: 0.5, max: 100, qrup: 'yukmasin' },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 7. MƏNFƏƏT VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'menfeet',
    ad: 'Mənfəət Vergisi',
    emoji: '🏢',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.104–133',
    qisa: 'Hüquqi şəxsin (MMC, ASC) illik xalis mənfəəti üzərindən 20%',

    izahat: {
      neDir: 'Hüquqi şəxslərin (MMC, ASC, SC, filialların) hesabat ili ərzindəki vergitutma bazasından tutulur. Vergitutma bazası = ümumi gəlir − ümumi xərclər (VM m.104). Dərəcə: 20% (bank/sığorta üçün 30%).',
      kimOdeyir: 'Azərbaycanda qeydiyyatlı hüquqi şəxslər: MMC, ASC, SC, kooperativlər, xarici şirkətlərin daimi nümayəndəlikləri (VM m.104).',
      neZamanTetbiq: 'İllik bəyannamə — vergi ilindən sonrakı ilin mart ayının 31-nə qədər (Forma 101). Rüblük cari ödəniş: hər rübdən sonrakı ayın 15-nə qədər (mart, iyun, sentyabr, dekabr).',
      dərəcələr: [
        { ad: 'Ümumi hüquqi şəxs (MMC, ASC, SC)', dərəcə: '20%', sert: 'VM m.105.1' },
        { ad: 'Bank, kredit təşkilatı, sığorta',   dərəcə: '30%', sert: 'VM m.105.2' },
        { ad: 'Xarici mənbədən dividendlər',        dərəcə: '10%', sert: 'VM m.105.3' },
        { ad: 'Qeyri-rezident hüquqi şəxs (mənbədə tutulur)', dərəcə: '10%', sert: 'VM m.125' },
      ],
      formula: 'Vergitutma bazası = Ümumi gəlir − Gəlirdən çıxılan xərclər\nMənfəət vergisi = Vergitutma bazası × 20%\nÖdəniləcək = Mənfəət vergisi − Cari ödənişlər − Mənbədə tutulmuş vergilər',
      nümunələr: [
        {
          başlıq: 'Sadə MMC',
          izah: 'İllik gəlir 500 000 AZN, xərclər 380 000 AZN, amortizasiya 20 000 AZN',
          meblug: 500000,
          netMeblug: 20000,
          detail: 'Baza: 500 000 − 380 000 − 20 000 = 100 000 AZN → Vergi: 100 000 × 20% = 20 000 AZN',
        },
        {
          başlıq: 'Cari ödənişlər hesaba alınır',
          izah: 'Mənfəət vergisi 50 000 AZN, il ərzində cari ödəniş 35 000 AZN',
          meblug: 250000,
          netMeblug: 15000,
          detail: 'Ödəniləcək: 50 000 − 35 000 = 15 000 AZN (mart 31-nə qədər)',
        },
      ],
      güzəştlər: [
        'İnvestisiya güzəşti: yeni avadanlıq alınarkən ödənilmiş məbləğin 100%-i xərclərə aid edilir (VM m.114)',
        'Elmi-tədqiqat xərcləri: faktiki xərcin 150%-i gəlirdən çıxılır (VM m.109)',
        'Zərər köçürülməsi: cari il zərərinin gələn 5 il ərzinə keçirilməsi (VM m.130)',
        'Yeni yaradılmış MMC: fəaliyyətin ilk 3 ilindəki güzəştli rejimlər',
      ],
      tələlər: [
        'Kapital xərcləri (avadanlıq, tikinti) birbaşa xərclərə yazılmır — amortizasiya ilə silinir (VM m.114)',
        'Şəxsi xərclər (mülkədar şirkəti avtosu, şəxsi telefon) tanınmır — gizli dividend sayılır',
        'Cari ödəniş gecikdirilərsə: aylıq 0.1% faiz + cərimə',
        'ƏDV-dən azad satışlar mənfəət vergisindən azad deyil — bu iki vergi müstəqildir',
        'Transfert qiymətləndirməsi: bağlı tərəflərlə əməliyyatlar bazar qiyməti ilə müqayisə edilir (VM m.127)',
        'Xarici valyutada xərclər məzənnə fərqi ilə yenidən qiymətləndirilir',
      ],
      faydalıMəlumat: 'Forma 101 (illik bəyannamə) e-taxes.gov.az vasitəsilə təqdim edilir. Peşəkar mühasib xidməti tövsiyə edilir — MHBS/IFRS ilə vergi uçotu arasındakı fərqlər (müvəqqəti fərqlər, təxirə salınmış vergi) mürəkkəbdir.',
    },

    options: [
      { id: 'mf-gelir',    label: 'Ümumi gəlir (AZN)',           type: 'number', placeholder: '500000', min: 0 },
      { id: 'mf-xercler', label: 'Gəlirdən çıxılan xərclər (AZN)', type: 'number', placeholder: '380000', min: 0 },
      { id: 'mf-amortz',  label: 'Amortizasiya xərcləri (AZN)',  type: 'number', placeholder: '0',      min: 0 },
      { id: 'mf-nov',     label: 'Şirkət növü',                  type: 'select',
        secimler: [
          { value: 'umumi',   label: 'Ümumi (MMC, ASC) — 20%' },
          { value: 'bank',    label: 'Bank / Sığorta — 30%' },
        ],
      },
      { id: 'mf-cari',    label: 'Cari ödənişlər (il ərzində)',  type: 'number', placeholder: '0',      min: 0 },
      { id: 'mf-menbe',   label: 'Mənbədə tutulmuş vergi',       type: 'number', placeholder: '0',      min: 0 },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 8. ƏDV
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'edv',
    ad: 'ƏDV',
    emoji: '🧾',
    nov: 'dovlet',
    aktiv: true,
    madde: 'VM m.153–177',
    qisa: 'Əlavə Dəyər Vergisi — 18% · Çıxış ƏDV − Giriş ƏDV = Ödəniləcək',

    izahat: {
      neDir: 'Əlavə Dəyər Vergisi (ƏDV) — malların satışı, işlərin görülməsi və xidmətlərin göstərilməsi zamanı əlavə dəyərə tətbiq edilən dolayı vergidir (VM m.153). Standart dərəcə 18%-dir. Satıcı ƏDV-ni alıcıdan alır, öz alışlarında ödədiyi ƏDV-ni (giriş ƏDV) çıxır, fərqi dövlətə ödəyir.',
      kimOdeyir: 'Aylıq vergi tutulan dövriyyəsi 200 000 AZN-i keçən hüquqi şəxslər və fərdi sahibkarlar. Könüllü qeydiyyat da mümkündür — kontragentlərə ƏDV-li faktura vermək üçün. ƏDV qeydiyyatlı olmayan satıcıdan alınan mallara giriş ƏDV tətbiq edilmir.',
      neZamanTetbiq: 'Hədd keçildikdən sonra 5 iş günü ərzində DVX-ə ƏDV ödəyicisi kimi qeydiyyat. Aylıq bəyannamə (Forma 400) — növbəti ayın 20-nə qədər. Ödəniş də eyni tarixdə. Kiçik ödəyicilər üçün rüblük bəyannamə mümkündür.',
      dərəcələr: [
        { ad: 'Standart dərəcə',           dərəcə: '18%',  sert: 'VM m.168.1' },
        { ad: 'İxrac (mal göndərmə)',       dərəcə: '0%',   sert: 'VM m.165.1' },
        { ad: 'Beynəlxalq nəqliyyat',      dərəcə: '0%',   sert: 'VM m.165.2' },
        { ad: 'Tibbi xidmətlər',           dərəcə: 'azad', sert: 'VM m.164.1.1' },
        { ad: 'Təhsil xidmətləri',         dərəcə: 'azad', sert: 'VM m.164.1.2' },
        { ad: 'Maliyyə xidmətləri',        dərəcə: 'azad', sert: 'VM m.164.1.10' },
        { ad: 'Torpaq + yaşayış satışı',   dərəcə: 'azad', sert: 'VM m.164.1.22' },
      ],
      formula: 'Çıxış ƏDV = 18%-li satışlar × 18%. Giriş ƏDV = ƏDV qeydiyyatlı təchizatçıdan alışlar × 18%. Ödəniləcək ƏDV = Çıxış ƏDV − Giriş ƏDV. Mənfi nəticə → artıq ödəniş (növbəti aya keçirilir və ya geri qaytarılır). İxrac satışları (0%) giriş ƏDV krediti saxlayır — ödəniləcək ƏDV azalır.',
      nümunələr: [
        {
          başlıq: 'Ticarət şirkəti — 100 000 AZN satış, 60 000 AZN alış',
          izah: 'Çıxış ƏDV = 100 000 × 18% = 18 000 AZN. Giriş ƏDV = 60 000 × 18% = 10 800 AZN. Ödəniləcək = 18 000 − 10 800 = 7 200 AZN. Mühasib hər ay bu fərqi növbəti ayın 20-nə qədər ödəyir.',
        },
        {
          başlıq: 'İxracatçı — 200 000 AZN ixrac, 150 000 AZN alış',
          izah: 'İxrac 0% dərəcəlidir — Çıxış ƏDV = 0. Giriş ƏDV = 150 000 × 18% = 27 000 AZN. Ödəniləcək = 0 − 27 000 = −27 000 AZN (artıq ödəniş). DVX bu məbləği geri qaytarır və ya növbəti aya keçirir.',
        },
        {
          başlıq: '18% + 0% qarışıq dövriyyə',
          izah: 'Satışlar: 80 000 AZN (18%) + 40 000 AZN (0% ixrac). Alışlar: 50 000 AZN (18%-li). Çıxış ƏDV = 80 000 × 18% = 14 400. Giriş ƏDV = 50 000 × 18% = 9 000. Ödəniləcək = 14 400 − 9 000 = 5 400 AZN.',
        },
      ],
      güzəştlər: [
        { ad: 'İxrac — 0% dərəcə', məbləğ: null, növ: 'tam_azad', şərt: 'Malların Azərbaycandan kənara göndərilməsi + gömrük sənədləri', maddə: 'VM m.165.1' },
        { ad: 'Tibbi + Təhsil', məbləğ: null, növ: 'tam_azad', şərt: 'Lisenziyalı tibbi / təhsil müəssisəsi', maddə: 'VM m.164.1' },
        { ad: 'Maliyyə əməliyyatları', məbləğ: null, növ: 'tam_azad', şərt: 'Bank, sığorta, qiymətli kağız əməliyyatları', maddə: 'VM m.164.1.10' },
      ],
      tələlər: [
        'Qeydiyyatsız satıcıdan alış — giriş ƏDV tanınmır! Faktura yoxdursa kredit yoxdur.',
        'Hədd keçildikdə 5 gün ərzində qeydiyyat. Gecikdilsə — bütün hədd keçildiyi dövr üçün ƏDV + cərimə + faiz.',
        'Azad əməliyyatlar (tibbi, təhsil) üçün giriş ƏDV proporsional bölünür — hamısı kredit götürülmür.',
        'ƏDV-li faktura olmadan giriş ƏDV tanınmır — alışda mütləq ƏDV faturası tələb et.',
        'İxrac üçün gömrük bəyannaməsi + bank gəlişi sənədi lazımdır — olmasa 0% tətbiq edilmir.',
        'Artıq ödəniş avtomatik geri qaytarılmır — DVX-ə ayrıca müraciət lazımdır (VM m.175).',
      ],
      faydalıMəlumat: 'Mühasib üçün aylıq ən vacib cədvəl: "ƏDV kitabı" — bütün satış və alış fakturalarının siyahısı. Giriş ƏDV-ni tam kredit götürmək üçün hər faktura ƏDV ödəyicisindən gəlməlidir. e-taxes.gov.az-da "ƏDV portalı" vasitəsilə faktura statusunu yoxlamaq mümkündür.',
    },

    options: [
      { id: 'edv-satis18',  tip: 'number', label: '18%-li satışlar (vergi daxil olmadan, AZN)', placeholder: '100000', min: 0 },
      { id: 'edv-satis0',   tip: 'number', label: 'İxrac satışları (0% dərəcəli, AZN)',         placeholder: '0',      min: 0 },
      { id: 'edv-azad',     tip: 'number', label: 'Vergidən azad satışlar (AZN)',               placeholder: '0',      min: 0 },
      { id: 'edv-alis18',   tip: 'number', label: 'ƏDV-li alışlar (vergi daxil olmadan, AZN)',  placeholder: '60000',  min: 0 },
      { id: 'edv-artiq',    tip: 'number', label: 'Əvvəlki dövrün artıq ödənişi (AZN)',         placeholder: '0',      min: 0 },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 9. TORPAQ VERGİSİ
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'torpaq',
    ad: 'Torpaq Vergisi',
    emoji: '🌿',
    nov: 'yerli',
    aktiv: true,
    madde: 'VM m.197–200',
    qisa: 'Bələdiyyə büdcəsinə — torpaq sahəsinin m²-inə görə illik ödəniş',

    izahat: {
      neDir: 'Yerli vergi — bələdiyyə büdcəsinə daxil olur. Torpaq sahəsinin m²-inə görə illik ödəniş. Torpaq sahibləri, torpaqdan istifadə edənlər (hətta icarəçilər bəzi hallarda) ödəyir (VM m.197–200).',
      kimOdeyir: 'Torpaq sahibləri, həmçinin dövlət və ya bələdiyyə torpaqlarından istifadə edənlər (icarəçilər). Fiziki şəxslərin fərdi bağçaları, torpaq sahələri, sənaye əraziləri daxildir.',
      neZamanTetbiq: 'İllik ödəniş — 2 dəfə: 15 avqust + 15 noyabr (bərabər hissə). Bəyannamə lazım deyil — bələdiyyə bildiriş göndərir.',
      dərəcələr: [
        { ad: 'Sənaye/ticarət — Bakı',          dərəcə: '0.06 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Sənaye/ticarət — Gəncə',         dərəcə: '0.04 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Sənaye/ticarət — Digər şəhər',   dərəcə: '0.02 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Sənaye/ticarət — Rayon',         dərəcə: '0.01 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Yaşayış məhəlləsi — Bakı',       dərəcə: '0.04 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Yaşayış məhəlləsi — Gəncə',      dərəcə: '0.03 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Yaşayış məhəlləsi — Digər',      dərəcə: '0.02 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Yaşayış məhəlləsi — Rayon',      dərəcə: '0.01 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Bağ / bağça — Bakı',             dərəcə: '0.02 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Bağ / bağça — Gəncə',            dərəcə: '0.015 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Bağ / bağça — Digər',            dərəcə: '0.01 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'Bağ / bağça — Rayon',            dərəcə: '0.005 AZN/m²/il', sert: 'VM m.197' },
        { ad: 'KT torpağı — Bakı',              dərəcə: '0.01 AZN/m²/il (+50% güzəşt)', sert: 'VM m.197' },
        { ad: 'KT torpağı — Gəncə',             dərəcə: '0.008 AZN/m²/il (+50% güzəşt)', sert: 'VM m.197' },
        { ad: 'KT torpağı — Digər',             dərəcə: '0.005 AZN/m²/il (+50% güzəşt)', sert: 'VM m.197' },
        { ad: 'KT torpağı — Rayon',             dərəcə: '0.003 AZN/m²/il (+50% güzəşt)', sert: 'VM m.197' },
      ],
      formula: 'İllik vergi = sahə_m² × tarif_AZN. KT torpağı üçün 50% güzəşt: vergi = sahə × tarif × 0.5. Avqust ödənişi = illik / 2. Noyabr ödənişi = illik / 2.',
      nümunələr: [
        {
          başlıq: 'Bakıda 200 m² bağ sahəsi',
          giriş: { nov: 'bag', erazi: 'baki', sahe: 200 },
          nəticə: { illik: 4, avqust: 2, noyabr: 2 },
          izah: '200 m² × 0.02 AZN/m²/il = 4 AZN/il. Avqust: 2 AZN, Noyabr: 2 AZN.',
        },
        {
          başlıq: 'Gəncədə 500 m² sənaye torpağı',
          giriş: { nov: 'senaye', erazi: 'gence', sahe: 500 },
          nəticə: { illik: 20, avqust: 10, noyabr: 10 },
          izah: '500 m² × 0.04 AZN/m²/il = 20 AZN/il.',
        },
        {
          başlıq: 'Rayonda 1 hektar (10 000 m²) KT torpağı',
          giriş: { nov: 'kt', erazi: 'rayon', sahe: 10000 },
          nəticə: { bazaVergi: 30, guzest50: 15, illik: 15 },
          izah: 'Baza: 10000 × 0.003 = 30 AZN/il. KT 50% güzəşt: 30 × 0.5 = 15 AZN/il.',
        },
      ],
      güzəştlər: [
        { ad: 'Kənd təsərrüfatı torpağı 50% güzəşti', məbləğ: null, növ: 'üstəlik', şərt: 'KT torpağı kimi qeydiyyatda olan sahələr', maddə: 'VM m.197' },
      ],
      tələlər: [
        'Bələdiyyə bildiriş göndərəcək — amma bildiriş gəlməsə belə vergi ödənilməlidir.',
        'İcarəçi də bəzi hallarda torpaq vergisi ödəyə bilər — müqaviləni yoxlayın.',
        'KT torpağını ticarət məqsədi ilə istifadə etsəniz, güzəşt ləğv edilir və sənaye tarifi tətbiq olunur.',
      ],
      faydalıMəlumat: 'Torpaq vergisi məbləği kiçik görünür, lakin böyük sənaye sahələri üçün illik xərcdə önəmlidir. KT torpağı 50% güzəştdən yararlanmaq üçün torpağın KT kimi qeydiyyatda olduğunu təsdiq edin.',
    },

    options: [
      {
        id: 'torpaq-nov', tip: 'select', label: 'Torpaq növü',
        choices: [
          { value: 'senaye',  label: 'Sənaye / ticarət / xidmət' },
          { value: 'yasayis', label: 'Yaşayış məhəlləsi torpağı' },
          { value: 'bag',     label: 'Bağ / bağça' },
          { value: 'kt',      label: 'Kənd təsərrüfatı torpağı (50% güzəşt)' },
        ],
      },
      {
        id: 'torpaq-erazi', tip: 'select', label: 'Ərazisi',
        choices: [
          { value: 'baki',  label: 'Bakı' },
          { value: 'gence', label: 'Gəncə / Sumqayıt / Abşeron' },
          { value: 'diger', label: 'Digər şəhər / qəsəbə' },
          { value: 'rayon', label: 'Rayon / kənd' },
        ],
      },
      { id: 'torpaq-sahe', tip: 'number', label: 'Sahə (m²)', placeholder: '500', min: 1 },
    ],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // 10. ƏMLAK VERGİSİ İLLİK
  // ─────────────────────────────────────────────────────────────────────────
  {
    id: 'emlak-illik',
    ad: 'Əmlak Vergisi (İllik)',
    emoji: '🏘️',
    nov: 'yerli',
    aktiv: true,
    madde: 'VM m.199-1',
    qisa: 'Bələdiyyə vergisi — sahib olduğun əmlakın m²-inə görə, ilk 30m² yaşayışda vergisiz',

    izahat: {
      neDir: 'Fiziki şəxsin sahib olduğu daşınmaz əmlaka görə illik bələdiyyə vergisi. İlk 30 m² yaşayış əmlakı vergisizdir — bu ən vacib güzəştdir (VM m.199-1). Qeyri-yaşayış üçün bu azadolma yoxdur.',
      kimOdeyir: 'Daşınmaz əmlak sahibi fiziki şəxslər. Birindən çox əmlakı olan şəxslər hər mülkü üçün ayrıca ödəyir.',
      neZamanTetbiq: 'İllik 2 dəfə: 15 avqust + 15 noyabr (bərabər hissə). Bələdiyyə bildiriş göndərir. Bəyannamə tələb edilmir.',
      dərəcələr: [
        { ad: 'Mənzil — Bakı',               dərəcə: '0.4 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Mənzil — Gəncə/Sumqayıt',     dərəcə: '0.3 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Mənzil — Digər şəhər',         dərəcə: '0.2 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Mənzil — Rayon / kənd',        dərəcə: '0.1 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Bağ evi — Bakı',              dərəcə: '0.2 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Bağ evi — Gəncə/Sumqayıt',    dərəcə: '0.15 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Bağ evi — Digər şəhər',        dərəcə: '0.1 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Bağ evi — Rayon / kənd',       dərəcə: '0.05 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Qaraj — Bakı',                dərəcə: '0.2 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Qaraj — Gəncə/Sumqayıt',      dərəcə: '0.15 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Qaraj — Digər şəhər',          dərəcə: '0.1 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Qaraj — Rayon / kənd',         dərəcə: '0.05 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Qeyri-yaşayış — Bakı',        dərəcə: '1.0 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Qeyri-yaşayış — Gəncə/Sumqayıt', dərəcə: '0.8 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Qeyri-yaşayış — Digər şəhər', dərəcə: '0.5 AZN/m²/il',  sert: 'VM m.199-1' },
        { ad: 'Qeyri-yaşayış — Rayon / kənd', dərəcə: '0.3 AZN/m²/il', sert: 'VM m.199-1' },
        { ad: 'Bakı zona əmsalı — ətraf',    dərəcə: '×0.7',            sert: 'VM m.199-1' },
        { ad: 'Bakı zona əmsalı — orta',     dərəcə: '×1.0',            sert: 'VM m.199-1' },
        { ad: 'Bakı zona əmsalı — mərkəz',   dərəcə: '×1.5',            sert: 'VM m.199-1' },
        { ad: 'Pensiyaçı/veteran/şəhid ailəsi endirim', dərəcə: '−30 AZN/il', sert: 'VM m.199-1' },
      ],
      formula: 'Yaşayış (mənzil/bağ/qaraj): vergi_sahəsi = max(0, sahə − 30). İllik vergi = vergi_sahəsi × tarif × zona_əmsalı − güzəşt. Qeyri-yaşayış: illik vergi = sahə × tarif × zona_əmsalı (30m² azadolması yoxdur). Avqust ödənişi = illik / 2. Noyabr ödənişi = illik / 2.',
      nümunələr: [
        {
          başlıq: 'Bakı mərkəzində 80 m² mənzil (orta zona)',
          giriş: { nov: 'menzil', erazi: 'baki', zona: 'orta', sahe: 80, guzest: false },
          nəticə: { vergiSahe: 50, illik: 20, avqust: 10, noyabr: 10 },
          izah: 'Vergi sahəsi = 80 − 30 = 50 m². İllik = 50 × 0.4 × 1.0 = 20 AZN. Hər ödəniş: 10 AZN.',
        },
        {
          başlıq: 'Bakı mərkəzindəki ofis 100 m² (mərkəz zona)',
          giriş: { nov: 'qeyri', erazi: 'baki', zona: 'merkez', sahe: 100, guzest: false },
          nəticə: { illik: 150, avqust: 75, noyabr: 75 },
          izah: 'Qeyri-yaşayış — 30m² azadolması yoxdur. 100 × 1.0 × 1.5 = 150 AZN/il.',
        },
        {
          başlıq: 'Rayonda pensiyaçının 60 m² evi',
          giriş: { nov: 'menzil', erazi: 'rayon', zona: 'orta', sahe: 60, guzest: true },
          nəticə: { vergiSahe: 30, bazaVergi: 3, guzestEndirimi: 3, illik: 0 },
          izah: 'Vergi sahəsi = 60 − 30 = 30 m². Baza = 30 × 0.1 = 3 AZN. 30 AZN pensiyaçı endirimindən 3 AZN çatdığından vergi 0 olur (0-dan aşağı düşmür).',
        },
        {
          başlıq: 'Gəncədə qaraj 25 m²',
          giriş: { nov: 'qaraj', erazi: 'gence', sahe: 25, guzest: false },
          nəticə: { vergiSahe: 0, illik: 0 },
          izah: 'Sahə 25 m² < 30 m² → vergisiz sahə ilk 30 m²-ni örtür. Vergi = 0 AZN.',
        },
      ],
      güzəştlər: [
        { ad: 'İlk 30 m² vergisiz (yaşayış)', məbləğ: null, növ: 'üstəlik', şərt: 'Yalnız yaşayış əmlakı (mənzil, bağ evi, qaraj) — qeyri-yaşayışda tətbiq edilmir', maddə: 'VM m.199-1' },
        { ad: 'Pensiyaçı / veteran / şəhid ailəsi', məbləğ: 30, növ: 'üstəlik', şərt: 'Pensiya şəhadətnaməsi, veteran vəsiqəsi və ya şəhid ailəsi sənədi', maddə: 'VM m.199-1' },
        { ad: 'Bakı ətraf zona', məbləğ: null, növ: 'üstəlik', şərt: 'Bakı ətraf zonadakı əmlak ×0.7 əmsalı ilə hesablanır — orta zonadan ucuz', maddə: 'VM m.199-1' },
      ],
      tələlər: [
        'Qeyri-yaşayış əmlakında 30 m² azadolması YOXdur — bütün sahə vergiyə tutulur.',
        'Bakı ətraf zona (×0.7) ilə mərkəz (×1.5) arasında 2.14 dəfə fərq var — əhəmiyyətlidir.',
        'Bir şəxsin 2 mənzili varsa, hər biri üçün 30 m² azadolma təriq edilir (hər mülkə ayrıca).',
        'Pensiyaçı endirimindən istifadə etmək üçün bələdiyyəyə müraciət edin — avtomatik tətbiq edilmir.',
      ],
      faydalıMəlumat: 'Bakıda əmlak sahibliyi vergi yükü nisbətən kiçikdir — 80 m² mənzil üçün illik cəmi 20 AZN. Lakin qeyri-yaşayış (ofis, mağaza) üçün Bakı mərkəzdə 1.5 AZN/m² illik ilə böyük sahədə əhəmiyyətli məbləğə çatır. Pensiyaçılar 30 AZN endirim üçün bələdiyyəyə bir dəfə müraciət etmək yetərlidir.',
    },

    options: [
      {
        id: 'ei-nov', tip: 'select', label: 'Əmlak növü',
        choices: [
          { value: 'menzil',  label: 'Mənzil / dairə' },
          { value: 'bag-evi', label: 'Bağ evi' },
          { value: 'qaraj',   label: 'Qaraj' },
          { value: 'qeyri',   label: 'Qeyri-yaşayış (ofis, mağaza, anbar)' },
        ],
      },
      {
        id: 'ei-erazi', tip: 'select', label: 'Şəhər / rayon',
        choices: [
          { value: 'baki',  label: 'Bakı' },
          { value: 'gence', label: 'Gəncə / Sumqayıt / Abşeron' },
          { value: 'diger', label: 'Digər şəhər' },
          { value: 'rayon', label: 'Rayon / kənd' },
        ],
      },
      {
        id: 'ei-zona', tip: 'select', label: 'Bakı zona (yalnız Bakı üçün)', qrup: 'baki',
        choices: [
          { value: 'atraf',   label: 'Ətraf (×0.7)',   emsali: 0.7 },
          { value: 'orta',    label: 'Orta (×1.0)',    emsali: 1.0 },
          { value: 'merkez',  label: 'Mərkəz (×1.5)', emsali: 1.5 },
        ],
      },
      { id: 'ei-sahe',   tip: 'number',   label: 'Sahə (m²)',                                               placeholder: '60',  min: 1 },
      { id: 'ei-guzest', tip: 'checkbox', label: 'Pensiyaçı / veteran / şəhid ailəsi (−30 AZN illik endirim)', default: false },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// İXRAC
// ─────────────────────────────────────────────────────────────────────────────
if (typeof window !== 'undefined') {
  window.VD = {
    vergiler: VERGILER,
    get:    (id)  => VERGILER.find(v => v.id === id),
    dovlet: ()    => VERGILER.filter(v => v.nov === 'dovlet'),
    yerli:  ()    => VERGILER.filter(v => v.nov === 'yerli'),
    aktiv:  ()    => VERGILER.filter(v => v.aktiv),
  };
}
if (typeof module !== 'undefined') module.exports = { VERGILER };
