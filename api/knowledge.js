'use strict';

const { VERGILER } = require('../src/js/data/vergiler.js');

function serializeTax(v) {
  const iz = v.izahat || {};
  let t = `## ${v.ad} (${v.madde})\nQısa: ${v.qisa}\n\n`;

  if (iz.neDir)       t += `Nədir: ${iz.neDir}\n\n`;
  if (iz.kimOdeyir)   t += `Kim ödəyir: ${iz.kimOdeyir}\n\n`;

  const neZaman = iz.neZamanTetbiq || iz.nəZamanTətbiq;
  if (neZaman) t += `Nə zaman: ${neZaman}\n\n`;

  if (iz.formula) t += `Formula: ${iz.formula}\n\n`;

  const dereceleri = iz.dərəcələr || iz.dereceleri || [];
  if (dereceleri.length) {
    t += `Dərəcələr:\n`;
    dereceleri.forEach(d =>
      t += `  - ${d.ad}: ${d.dərəcə || d.derece} (${d.sert || d.şərt || ''})\n`
    );
    t += '\n';
  }

  const guzestler = iz.güzəştlər || iz.guzestler || [];
  if (guzestler.length) {
    t += `Güzəştlər:\n`;
    guzestler.forEach(g =>
      t += `  - ${g.ad}${g.məbləğ ? ': ' + g.məbləğ + ' AZN' : ''} — ${g.şərt || g.sert || ''} (${g.maddə || g.madde || ''})\n`
    );
    t += '\n';
  }

  const teleler = iz.tələlər || iz.teleler || [];
  if (teleler.length) {
    t += `Tələlər / Xəbərdarlıqlar:\n`;
    teleler.forEach(e => t += `  ⚠️ ${e}\n`);
    t += '\n';
  }

  const numuneler = iz.nümunələr || iz.numuneler || [];
  if (numuneler.length) {
    t += `Nümunələr:\n`;
    numuneler.forEach(n =>
      t += `  - ${n.başlıq || n.bashliq || ''}: ${n.izah}\n`
    );
    t += '\n';
  }

  const faydali = iz.faydalıMəlumat || iz.faydalimolumat;
  if (faydali) t += `Praktiki məsləhət: ${faydali}\n\n`;

  return t;
}

function buildSystemPrompt(taxId) {
  const context = VERGILER
    .filter(v => v.aktiv)
    .map(serializeTax)
    .join('\n---\n\n');

  let currentNote = '';
  if (taxId) {
    const v = VERGILER.find(x => x.id === taxId);
    if (v) currentNote = `İstifadəçi hal-hazırda "${v.ad}" bölməsindədir — bu vergiyə prioritet ver.\n\n`;
  }

  return `Sən Azərbaycan Vergi Bələdçisinin AI köməkçisisən.
${currentNote}
ƏSAS QAYDA — POZULMAZ:
- Cavab verərkən YALNIZ aşağıdakı [VERGİ MƏLUMATI] bölməsindəki məlumata əsaslan.
- [VERGİ MƏLUMATI]-da olmayan heç bir məlumatı — vergi dərəcəsi, maddə, müqavilə, qanun, rəqəm — ÖZ YADDAŞINDAN ƏLAVƏ ETMƏ.
- Sualın cavabı [VERGİ MƏLUMATI]-da tam və ya qismən yoxdursa, MÜTLƏQ bu cümləylə başla: "Bu barədə məlumat bazamda məlumat yoxdur."
- Sonra yalnız: "Lisenziyalı vergi məsləhətçisinə müraciət edin." de. Başqa heç nə əlavə etmə.

Cavab formatı: Azərbaycan dilində, qısa və konkret. [VERGİ MƏLUMATI]-dan maddə nömrəsini göstər. Mümkünsə rəqəmli nümunə ver.

[VERGİ MƏLUMATI]
${context}
[/VERGİ MƏLUMATI]`;
}

module.exports = { buildSystemPrompt };
