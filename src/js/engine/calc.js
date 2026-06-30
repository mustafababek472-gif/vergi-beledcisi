// Vergi3 — Saf hesablama mühərriki
// DOM yoxdur, window.VC namespace

function calcMaas({ brut, rejim, esasIs, qeyriRez, statuslar = {} }) {
    const { sehid = false, qahraman = false, elil = false, kocgun = false, himaye = false } = statuslar;

    // Standart güzəşt: yalnız brut≤2500 AND esasIs AND !qeyriRez
    const guzest = (brut <= 2500 && esasIs && !qeyriRez) ? 200 : 0;

    // Status güzəştləri
    const stMax = qeyriRez ? 0 : Math.max(
        sehid ? 800 : 0,
        qahraman ? 400 : 0,
        elil ? 200 : 0,
        kocgun ? 100 : 0
    );
    const stHimaye = (!qeyriRez && himaye) ? 50 : 0;
    const statusAzad = stMax + stHimaye;

    const baza = Math.max(0, brut - guzest - statusAzad);

    // Gəlir vergisi
    let gv;
    if (rejim === 'A') {
        if (baza <= 2500) {
            gv = baza * 0.03;
        } else if (baza <= 8000) {
            gv = 75 + (baza - 2500) * 0.10;
        } else {
            gv = 625 + (baza - 8000) * 0.14;
        }
    } else {
        // Rejim B
        if (baza <= 2500) {
            gv = baza * 0.14;
        } else {
            gv = 350 + (baza - 2500) * 0.25;
        }
    }

    // DSMF işçi
    let dsmf;
    if (rejim === 'A') {
        if (brut <= 200) {
            dsmf = brut * 0.03;
        } else if (brut <= 8000) {
            dsmf = 6 + (brut - 200) * 0.10;
        } else {
            dsmf = 786 + (brut - 8000) * 0.10;
        }
    } else {
        dsmf = brut * 0.03;
    }

    // İşsizlik
    const issizlik = brut * 0.005;

    // İTS (işçi)
    let its;
    if (brut <= 2500) {
        its = brut * 0.02;
    } else {
        its = 50 + (brut - 2500) * 0.005;
    }

    // İşəgötürən DSMF
    let isgDsmf;
    if (brut <= 200) {
        isgDsmf = brut * 0.22;
    } else if (brut <= 8000) {
        isgDsmf = 44 + (brut - 200) * 0.15;
    } else {
        isgDsmf = 1214 + (brut - 8000) * 0.11;
    }

    // İşəgötürən işsizlik
    const isgIssizlik = brut * 0.005;

    // İşəgötürən İTS (eyni formula işçi ilə)
    let isgIts;
    if (brut <= 2500) {
        isgIts = brut * 0.02;
    } else {
        isgIts = 50 + (brut - 2500) * 0.005;
    }

    const cumle = gv + dsmf + issizlik + its;
    const net = brut - cumle;
    const effPct = brut > 0 ? (cumle / brut) * 100 : 0;

    const isgCumle = isgDsmf + isgIssizlik + isgIts;
    const totalXerc = brut + isgCumle;

    return {
        brut, rejim, guzest, stMax, stHimaye, statusAzad, baza,
        gv, dsmf, issizlik, its, cumle, net, effPct,
        isgDsmf, isgIssizlik, isgIts, isgCumle, totalXerc
    };
}

function calcIcare({ meblug, mulkNov, icereciNov }) {
    const derece = (mulkNov === 'yasayis' && icereciNov === 'fiziki') ? 0.10 : 0.14;
    const vergi = meblug * derece;
    const net = meblug - vergi;
    const menbedetutur = icereciNov === 'huquqi';
    const beyanname = !menbedetutur;

    return {
        meblug, derece, vergi, net,
        vergIllik: vergi * 12,
        netIllik: net * 12,
        menbedetutur, beyanname
    };
}

function calcDividend({ meblug, nov }) {
    const derece = 0.05;
    const vergi = meblug * derece;

    return {
        meblug, nov, derece, vergi, net: meblug - vergi
    };
}

function calcSv({ nov, dovriyye, posVar, nagd, posMeblug }) {
    if (nov === 'topdan') {
        return {
            topdan: true,
            xeta: 'Topdan ticarət sadələşdirilmiş rejimdən xaricdir (VM m.218.5.9)'
        };
    }

    let svVergi;
    if (nov === 'umumi') {
        svVergi = dovriyye * 0.02;
    } else {
        // iase
        svVergi = (nagd * 0.08) + (posMeblug * 0.06);
    }

    const heddTest = (nov === 'umumi') ? (posVar ? dovriyye * 0.5 : dovriyye) : (nagd + posMeblug);
    const edvXeberdariq = heddTest > 200000;

    const esasDovriyye = nov === 'umumi' ? dovriyye : (nagd + posMeblug);
    const dsmf = Math.min(400, Math.max(60, esasDovriyye * 0.02));
    const its = 16;

    const heddDurum = heddTest > 200000 ? 'hecdi_kecilib' : 'hecdi_kecilmeyib';

    return {
        nov, svVergi, dsmf, its,
        cumle: svVergi + dsmf + its,
        heddDurum, edvXeberdariq
    };
}

function calcAksizAvto({ avtoNov, sm3, yasIl, cif }) {
    if (avtoNov === 'elektrik') {
        return { tamAzad: true, aksiz: 0, gomruk: 0, edv: 0, cemi: 0 };
    }

    const yas = 2026 - yasIl;

    let yasEmsali;
    if (avtoNov === 'benzin') {
        yasEmsali = yas >= 7 ? 1.5 : 1.0;
    } else if (avtoNov === 'dizel') {
        yasEmsali = yas >= 7 ? 2.0 : 1.0;
    } else {
        // hibrid
        yasEmsali = 1.0;
    }

    let bazaDerece;
    if (sm3 <= 1500) {
        bazaDerece = 0.08;
    } else if (sm3 <= 2000) {
        bazaDerece = 0.12;
    } else if (sm3 <= 3000) {
        bazaDerece = 0.20;
    } else if (sm3 <= 3500) {
        bazaDerece = 0.30;
    } else {
        bazaDerece = 0.50;
    }

    const aksiz = sm3 * bazaDerece * yasEmsali;
    const gomruk = cif > 0 ? cif * 0.15 : 0;
    const edv = cif > 0 ? (cif + gomruk + aksiz) * 0.18 : 0;
    const cemi = aksiz + gomruk + edv;
    const hibridXeberdarlig = avtoNov === 'hibrid';

    return { tamAzad: false, aksiz, yasEmsali, gomruk, edv, cemi, hibridXeberdarlig };
}

function calcAksizYanacaq({ nov, ton }) {
    const DERECELERI = { benzin95: 250, dizel: 200, aviasiya: 40 };
    const derece = DERECELERI[nov] || 0;
    const vergi = ton * derece;

    return { nov, ton, derece, vergi };
}

function calcAksizTutun({ eded, qiymet }) {
    const kvantAksiz = eded * 0.20;
    const adValoremAksiz = (eded / 100) * qiymet * 0.15;
    const vergi = kvantAksiz + adValoremAksiz;

    return { eded, kvantAksiz, adValoremAksiz, vergi };
}

function calcAksizSpirt({ litr }) {
    const vergi = litr * 3;

    return { litr, derece: 3, vergi };
}

function calcYolVergisi({ nov, sm3, ton, oturacaq }) {
    let aylik;
    if (nov === 'minik') {
        if (sm3 <= 2000) {
            aylik = 1;
        } else if (sm3 <= 3000) {
            aylik = 1.5;
        } else {
            aylik = 2;
        }
    } else if (nov === 'yuk') {
        aylik = (ton || 0) * 2;
    } else if (nov === 'avtobus') {
        aylik = (oturacaq || 0) * 1.5;
    } else {
        aylik = 0;
    }

    return { nov, aylik, illik: aylik * 12 };
}

function calcEmlakSatis({ nov, muddet, sahe, zona }) {
    if (nov === 'yasayis' && muddet === '3plus') {
        return {
            tamAzad: true,
            vergi: 0,
            izah: '3 il yaşayış qeydiyyatı — tam azad (VM m.102.1.22)'
        };
    }

    const azadSahe = nov === 'yasayis' ? Math.min(sahe, 30) : 0;
    const vergiliSahe = sahe - azadSahe;
    const norma = nov === 'yasayis' ? 3 : (4 * 1.5);
    const vergi = vergiliSahe * norma * zona;

    return {
        tamAzad: false, azadSahe, vergiliSahe, vergi,
        izah: `${vergiliSahe} m² × ${norma} AZN × ${zona} zona əmsalı`
    };
}

function calcTorpaq({ torpaqNov, erazi, sahe }) {
    const TORPAQ_DERECELERI = {
        senaye:  { baki: 0.06, gence: 0.04, diger: 0.02, rayon: 0.01 },
        yasayis: { baki: 0.04, gence: 0.03, diger: 0.02, rayon: 0.01 },
        bag:     { baki: 0.02, gence: 0.015, diger: 0.01, rayon: 0.005 },
        kt:      { baki: 0.01, gence: 0.008, diger: 0.005, rayon: 0.003 },
    };

    const derece = TORPAQ_DERECELERI[torpaqNov][erazi];
    const ktGuzest = torpaqNov === 'kt' ? 0.5 : 1;
    const illik = sahe * derece * ktGuzest;

    return { derece, illik, pay1: illik / 2, pay2: illik / 2 };
}

function calcEmlakIllik({ emlakNov, erazi, zonaEmsali, sahe, guzest }) {
    const EI_DERECELERI = {
        menzil:    { baki: 0.4, gence: 0.3, diger: 0.2, rayon: 0.1 },
        'bag-evi': { baki: 0.2, gence: 0.15, diger: 0.1, rayon: 0.05 },
        qaraj:     { baki: 0.2, gence: 0.15, diger: 0.1, rayon: 0.05 },
        qeyri:     { baki: 1.0, gence: 0.8, diger: 0.5, rayon: 0.3 },
    };

    const azadSahe = ['menzil', 'bag-evi', 'qaraj'].includes(emlakNov) ? Math.min(sahe, 30) : 0;
    const vergiliSahe = sahe - azadSahe;
    const derece = EI_DERECELERI[emlakNov][erazi];
    const zonaFaktor = (erazi === 'baki' && zonaEmsali) ? zonaEmsali : 1.0;
    let illik = vergiliSahe * derece * zonaFaktor - (guzest ? 30 : 0);
    illik = Math.max(0, illik);

    return { azadSahe, vergiliSahe, derece, illik, pay1: illik / 2, pay2: illik / 2 };
}

function calcSabitMeblег({ feal, zona, oturacaq, ton }) {
    const BAZALAR = {
        berber: 25, fotograf: 20, saatci: 15, ayaqqabi: 10,
        tikisci: 15, ofisiant: 15, daye: 20, evtemizliyi: 15,
        muhafizeci: 20, taksi: 40
    };
    const ZONA_EMSALI = { baki: 2.0, boyuk: 1.5, orta: 1.0, kend: 0.5 };

    let baza;
    if (feal === 'avtobus') {
        baza = Math.max(60, (oturacaq || 20) * 2);
    } else if (feal === 'yukmasin') {
        baza = Math.max(50, (ton || 5) * 8);
    } else {
        baza = BAZALAR[feal] || 20;
    }

    const emsali = ZONA_EMSALI[zona] || 1.0;
    const vergi = baza * emsali;
    const dsmf = 60;
    const its = 16;
    const cumle = vergi + dsmf + its;

    return { vergi, dsmf, its, cumle, illik: cumle * 12 };
}

function calcMenfeet({ gelir = 0, xercler = 0, amortz = 0, nov = 'umumi', cari = 0, menbe = 0 }) {
    const derece = nov === 'bank' ? 0.30 : 0.20;
    const baza   = Math.max(0, gelir - xercler - amortz);
    const hesablanmis = baza * derece;
    const kreditler  = cari + menbe;
    const odenilesek = Math.max(0, hesablanmis - kreditler);
    const artiq      = Math.max(0, kreditler - hesablanmis);
    const effPct     = gelir > 0 ? (hesablanmis / gelir) * 100 : 0;

    return { gelir, xercler, amortz, nov, derece, baza, hesablanmis, cari, menbe, kreditler, odenilesek, artiq, effPct };
}

function calcEdv({ satislar18 = 0, satislar0 = 0, satislarAzad = 0, alislar18 = 0, artiqOdenis = 0 }) {
    const cixisEdv   = satislar18 * 0.18;
    const girisEdv   = alislar18  * 0.18;
    const xalis      = cixisEdv - girisEdv - artiqOdenis;
    const odenilesek = Math.max(0,  xalis);
    const artiq      = Math.max(0, -xalis);
    const umumDovriyye = satislar18 + satislar0 + satislarAzad;

    return {
        satislar18, satislar0, satislarAzad, alislar18, artiqOdenis,
        cixisEdv, girisEdv, xalis, odenilesek, artiq, umumDovriyye
    };
}

if (typeof window !== 'undefined') {
    window.VC = {
        calcMaas, calcIcare, calcDividend, calcSv,
        calcAksizAvto, calcAksizYanacaq, calcAksizTutun, calcAksizSpirt,
        calcYolVergisi, calcEmlakSatis, calcTorpaq, calcEmlakIllik, calcSabitMeblег,
        calcEdv, calcMenfeet
    };
}
if (typeof module !== 'undefined') {
    module.exports = {
        calcMaas, calcIcare, calcDividend, calcSv,
        calcAksizAvto, calcAksizYanacaq, calcAksizTutun, calcAksizSpirt,
        calcYolVergisi, calcEmlakSatis, calcTorpaq, calcEmlakIllik, calcSabitMeblег,
        calcEdv, calcMenfeet
    };
}
