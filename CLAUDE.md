# Vergi Bələdçisi v3 — CLAUDE.md

Bu fayl layihəni hər yeni agent/söhbət üçün kontekst verir.
Hər böyük dəyişiklikdən sonra bu faylı yenilə.

---

## Layihə nədir?

Azərbaycan 2026 Vergi Məcəlləsinə əsaslanan **fiziki şəxslər üçün** vergi hesablama və məlumat platforması.
- Hüquqi şəxslər üçün deyil (mənfəət vergisi, ƏDV — gələcəkdə)
- Vanilla HTML/CSS/JS (framework yoxdur)
- Node.js/Express backend (AI proxy + static serve)

**Server:** `cd /home/babekmustafa/vergi3 && node api/server.js` → http://localhost:3000

---

## Arxitektura

```
vergi3/
├── src/
│   ├── index.html              ← SPA entry (sidebar + tab layout)
│   ├── css/main.css            ← Glassmorphism, #6C63FF+#FF6584, tünd tema
│   └── js/
│       ├── data/vergiler.js    ← Bilik bazası: window.VD (10 vergi, 867 sətir)
│       ├── engine/calc.js      ← Hesablama mühərriki: window.VC (13 funksiya)
│       ├── ui/app.js           ← UI controller: window.App (sidebar, tabs, formlar)
│       └── ai/chat.js          ← AI chat widget (frontend)
├── api/
│   ├── server.js               ← Express: static serve + /api/chat + /api/health
│   └── knowledge.js            ← RAG: vergiler.js → sistem promptu qurur
├── .env                        ← ANTHROPIC_API_KEY (gitignore-da, paylaşma)
├── .gitignore                  ← .env + node_modules
└── package.json                ← express, cors, dotenv, @anthropic-ai/sdk, rate-limit
```

---

## Vergilər

| ID | Ad | Aktiv | Qeyd |
|----|----|-------|------|
| `gelir` | Gəlir Vergisi | ✅ | Maaş, icarə, dividend |
| `sv` | Sadələşdirilmiş Vergi | ✅ | Fərdi sahibkar |
| `aksiz` | Aksiz Vergisi | ✅ | Avto, yanacaq, tütün, spirt |
| `yol` | Yol Vergisi | ✅ | Minik, yük, avtobus |
| `emlak-satis` | Əmlak Satışı Vergisi | ✅ | Yaşayış + qeyri-yaşayış |
| `sabit` | Sabit Məbləğ Vergisi | ✅ | Bərbər, taksi, tikişçi... |
| `torpaq` | Torpaq Vergisi | ✅ | İllik, 2 ödəniş |
| `emlak-illik` | Əmlak Vergisi (İllik) | ✅ | Mənzil, qaraj, qeyri |
| `menfeet` | Mənfəət Vergisi | ✅ | Forma 101, 20%/30%, zərər keçirməsi, Excel |
| `edv` | ƏDV | ✅ | Forma 400 wizard, giriş/çıxış, Excel |

---

## AI Modulu — Necə İşləyir

**RAG sistemi:** Claude yalnız `vergiler.js`-dəki məlumata əsasən cavab verir.

```
İstifadəçi sual verir (frontend)
    → chat.js: { messages, taxId } → POST /api/chat
    → server.js: taxId → knowledge.js
    → knowledge.js: vergiler.js oxu → mətnə çevir → sistem promptu qur
    → Claude API: sistem promptu + messages
    → Cavab frontend-ə qayıdır
```

**Əsas qayda:** `knowledge.js`-dəki sistem promptu Claude-u məcbur edir ki, yalnız `vergiler.js`-dən cavab versin. Məlumat bazasında olmayan suallara "Bu barədə məlumat bazamda məlumat yoxdur" desin.

**API key:** `.env`-də `ANTHROPIC_API_KEY`. Kodda yazılmır, gitə getmir.
**Model:** `claude-sonnet-4-6`
**Rate limit:** 20 sorğu/dəqiqə

---

## Hesablama Qaydaları (calc.js)

DSMF işçi payı — Rejim A:
- brut ≤ 200 AZN → brut × 3%
- brut 200–8000 AZN → 6 + (brut−200) × 10%
- brut > 8000 AZN → 786 + (brut−8000) × 10%
- Rejim B: brut × 3% (sabit)

**Kritik:** DSMF həmişə tam brütdən hesablanır — güzəştlər DSMF-ə təsir etmir.

---

## Tamamlananlar ✅

- 8 aktiv vergi hesablaması (calc.js)
- Glassmorphism UI, sidebar nav, 3 tab sistem
- AI RAG modulu (yalnız vergiler.js-ə əsaslanan)
- .gitignore, CLAUDE.md
- İlk git commit
- GV bəyannaməsi wizard (4-step, Excel download) — `/api/beyanname`
- SV bəyannaməsi wizard (4-step, rüblük, Excel) — `/api/beyanname/sv`
- Torpaq vergisi hesabat wizard (3-step, Excel) — `/api/beyanname/torpaq`
- Əmlak vergisi (illik) hesabat wizard (3-step, Excel) — `/api/beyanname/emlak-illik`
- Yol vergisi hesabat wizard (3-step, Excel) — `/api/beyanname/yol`
- Aksiz (avtomobil idxalı) hesabat wizard (3-step, Excel) — `/api/beyanname/aksiz-avto`
- Per-panel izolasiya — hər vergi öz `div.bey-tax-panel[data-tax]` subdiv-ində, keçidlər wizard datanı silmir
- ƏDV (Forma 400) wizard — 3 addım, çıxış/giriş ƏDV, canlı yekun, Excel — `/api/beyanname/edv`
- Bug fixes: dividend 5% (VM m.123), iaşə ƏDV xəbərdarlığı, mobil drag sınırları, dynamic year selects

## Beyannamə Wizardları

| Tax ID | Modul | Endpoint |
|--------|-------|----------|
| `gelir` | `Beyanname` | `POST /api/beyanname` |
| `sv` | `BeyannameSV` | `POST /api/beyanname/sv` |
| `torpaq` | `BeyannameTorpaq` | `POST /api/beyanname/torpaq` |
| `emlak-illik` | `BeyannameEmlakIllik` | `POST /api/beyanname/emlak-illik` |
| `yol` | `BeyannameYolVergisi` | `POST /api/beyanname/yol` |
| `aksiz` | `BeyannameAksizAvto` | `POST /api/beyanname/aksiz-avto` |
| `edv` | `BeyannameEdv` | `POST /api/beyanname/edv` |
| `menfeet` | `BeyannameMenfeet` | `POST /api/beyanname/menfeet` |

## Premium Alətlər (Tamamlandı ✅)

| Modul | Fayl | Əsas funksiya |
|-------|------|---------------|
| Dashboard | app.js `buildDashboard()` | Profil bar, yaxın tarixlər, tez keçid, son hesablamalar |
| Şirkət Profili | profil.js | localStorage, VÖEN/ad/vergi növü, beyannamə auto-fill |
| Hesablama Tarixi | tarix.js | Max 50 giriş, taxId-ə keçid |
| Amortizasiya | amortizasiya.js + /api/amortizasiya | VM m.114 azalan qalıq, 2-sheet Excel |
| Rejim Müqayisəsi | muqayise.js | SV / SV İaşə / GV / Sabit müqayisə |
| Maaş Cədvəli | maas-cedvel.js + /api/maas-cedvel | Çoxlu işçi, statuslar, Excel |
| DSMF Forma 3-A | /api/dsmf-hesabat | 11-sütun hesabat |
| Vergi Təqvimi | vergi-teqvimi.js | İllik bütün son tarixlər |

## Qalan İşlər 🔜

- [ ] Mobile sidebar (560px-dən aşağı gizlənir, açmaq üçün düymə yoxdur)
- [ ] Git push (remote hələ qurulmayıb)

---

## İş Qaydaları (agentlər üçün)

1. **Mövcud kodu pozma** — yalnız əlavə et və ya düzəlt
2. **API key kodda yazılmır** — həmişə `.env` + `process.env`
3. **Hesablama dəyişikliyi** → calc.js + vergiler.js birgə yenilə
4. **vergiler.js dəyişikliyi** → server restart lazımdır (Node.js module cache)
5. **Hər dəyişiklikdən sonra** bu `CLAUDE.md`-i yenilə
