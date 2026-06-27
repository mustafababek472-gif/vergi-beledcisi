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
| `menfeet` | Mənfəət Vergisi | 🔒 | Hüquqi şəxs — gələcəkdə |
| `edv` | ƏDV | 🔒 | Hüquqi şəxs — gələcəkdə |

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

## Qalan İşlər 🔜

- [ ] Bəyannamə tab-ı — Form 100 wizard (maaş + icarə)
- [ ] vergiler.js-ə ƏDV bilik bazası əlavə et
- [ ] vergiler.js-ə Mənfəət Vergisi bilik bazası əlavə et
- [ ] Maliyyə hesabatı yükləmə (ƏDV + Mənfəət üçün)
- [ ] Mobile sidebar (560px-dən aşağı gizlənir, açmaq üçün düymə yoxdur)

---

## İş Qaydaları (agentlər üçün)

1. **Mövcud kodu pozma** — yalnız əlavə et və ya düzəlt
2. **API key kodda yazılmır** — həmişə `.env` + `process.env`
3. **Hesablama dəyişikliyi** → calc.js + vergiler.js birgə yenilə
4. **vergiler.js dəyişikliyi** → server restart lazımdır (Node.js module cache)
5. **Hər dəyişiklikdən sonra** bu `CLAUDE.md`-i yenilə
