require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');
const { buildSystemPrompt } = require('./knowledge');
const { generateBeyanname, generateBeyannameSV,
        generateBeyannameTorpaq, generateBeyannameEmlakIllik,
        generateBeyannameYol, generateBeyannameAksizAvto,
        generateBeyannameEdv, generateBeyannameMenfeet,
        generateMaasCedvel, generateDsmfHesabat,
        generateAmortizasiya } = require('./excel');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limit: 20 sorğu/dəqiqə
const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Çox çox sorğu. Bir dəqiqə sonra yenidən cəhd edin.' }
});
app.use('/api/chat', limiter);

// Static fayllar — src qovluğu
app.use(express.static(path.join(__dirname, '../src')));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ ok: true, ts: Date.now() });
});

// Chat endpoint
app.post('/api/chat', async (req, res) => {
    try {
        // API key: Authorization header-dən al (Bearer token), yoxsa .env-dən
        const authHeader = req.headers['authorization'] || '';
        const headerKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        const apiKey = headerKey || process.env.ANTHROPIC_API_KEY;

        if (!apiKey) {
            return res.status(401).json({ error: 'API açarı təqdim edilməyib.' });
        }

        const { messages, taxId } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'messages massivi tələb olunur.' });
        }

        const system = buildSystemPrompt(taxId || null);
        const client = new Anthropic({ apiKey });

        const response = await client.messages.create({
            model: 'claude-sonnet-4-6',
            max_tokens: 2048,
            system,
            messages
        });

        res.json(response);
    } catch (err) {
        const status = err.status || 500;
        res.status(status).json({ error: err.message || 'Xəta baş verdi.' });
    }
});

// Bəyannamə Excel endpoint
app.post('/api/beyanname', (req, res) => {
    try {
        const buffer = generateBeyanname(req.body);
        const il = req.body.il || 2025;
        const ad = (req.body.soyad || 'beyanname')
          .replace(/\s+/g, '_')
          .replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="GV_${il}.xlsx"; filename*=UTF-8''GV_Beyanname_${il}_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/beyanname/sv', (req, res) => {
    try {
        const buffer = generateBeyannameSV(req.body);
        const il = req.body.il || 2025;
        const rub = req.body.rub || 1;
        const ad = (req.body.soyad || 'beyanname')
          .replace(/\s+/g, '_')
          .replace(/[^\x00-\x7F]/g, (c) => encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="SV_${il}_R${rub}.xlsx"; filename*=UTF-8''SV_Beyanname_${il}_R${rub}_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/beyanname/torpaq', (req, res) => {
    try {
        const buffer = generateBeyannameTorpaq(req.body);
        const il = req.body.il || 2026;
        const ad = (req.body.soyad || 'hesabat').replace(/\s+/g,'_').replace(/[^\x00-\x7F]/g,c=>encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="Torpaq_${il}.xlsx"; filename*=UTF-8''Torpaq_${il}_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/beyanname/emlak-illik', (req, res) => {
    try {
        const buffer = generateBeyannameEmlakIllik(req.body);
        const il = req.body.il || 2026;
        const ad = (req.body.soyad || 'hesabat').replace(/\s+/g,'_').replace(/[^\x00-\x7F]/g,c=>encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="Emlak_${il}.xlsx"; filename*=UTF-8''Emlak_${il}_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/beyanname/yol', (req, res) => {
    try {
        const buffer = generateBeyannameYol(req.body);
        const il = req.body.il || 2026;
        const ad = (req.body.soyad || 'hesabat').replace(/\s+/g,'_').replace(/[^\x00-\x7F]/g,c=>encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="Yol_${il}.xlsx"; filename*=UTF-8''Yol_${il}_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/beyanname/aksiz-avto', (req, res) => {
    try {
        const buffer = generateBeyannameAksizAvto(req.body);
        const ad = (req.body.soyad || 'hesabat').replace(/\s+/g,'_').replace(/[^\x00-\x7F]/g,c=>encodeURIComponent(c));
        res.setHeader('Content-Disposition', `attachment; filename="Aksiz_Avto.xlsx"; filename*=UTF-8''Aksiz_Avto_${ad}.xlsx`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/beyanname/edv', (req, res) => {
    try {
        const buffer = generateBeyannameEdv(req.body);
        const il = req.body.il || new Date().getFullYear();
        const ay = +req.body.ay || 1;
        res.setHeader('Content-Disposition', `attachment; filename="EDV_Forma400_${il}_${String(ay).padStart(2,'0')}.xlsx"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/maas-cedvel', (req, res) => {
    try {
        const buffer = generateMaasCedvel(req.body);
        const AYLAR = ['Yanvar','Fevral','Mart','Aprel','May','Iyun',
                       'Iyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
        const ayAd = AYLAR[(+req.body.ay || 1) - 1];
        const il   = req.body.il || new Date().getFullYear();
        res.setHeader('Content-Disposition', `attachment; filename="MaasCedvel_${il}_${String(+req.body.ay).padStart(2,'0')}.xlsx"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/amortizasiya', (req, res) => {
    try {
        const buffer = generateAmortizasiya(req.body);
        const il = req.body.cariIl || new Date().getFullYear();
        res.setHeader('Content-Disposition', `attachment; filename="Amortizasiya_${il}.xlsx"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/dsmf-hesabat', (req, res) => {
    try {
        const buffer = generateDsmfHesabat(req.body);
        const il = req.body.il || new Date().getFullYear();
        res.setHeader('Content-Disposition', `attachment; filename="DSMF_Forma3A_${il}_${String(+req.body.ay).padStart(2,'0')}.xlsx"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/beyanname/menfeet', (req, res) => {
    try {
        const buffer = generateBeyannameMenfeet(req.body);
        const il = req.body.il || new Date().getFullYear() - 1;
        res.setHeader('Content-Disposition', `attachment; filename="MenfeetVergisi_Forma101_${il}.xlsx"`);
        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.send(buffer);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// AI Test Generator endpoint
const testLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 6,
    message: { error: 'Test sorğusu limiti. Bir dəqiqə gözləyin.' }
});

app.post('/api/testler/generate', testLimiter, async (req, res) => {
    try {
        const authHeader = req.headers['authorization'] || '';
        const headerKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
        const apiKey = headerKey || process.env.ANTHROPIC_API_KEY;

        if (!apiKey) return res.status(401).json({ error: 'API açarı yoxdur.' });

        const { taxId, count = 4 } = req.body;
        const { buildSystemPrompt } = require('./knowledge');
        const taxContext = buildSystemPrompt(taxId);

        const client = new Anthropic({ apiKey });

        const prompt = `Sən Azərbaycan Vergi Bələdçisi platforması üçün test sualları hazırlayan mütəxəssisənsən.
Sənin vəzifən: "${taxId}" vergisi haqqında ${count} yeni test sualı yaratmaq.

Hər sual:
- Azərbaycan dilində, aydın və konkret olmalı
- Real hesablama, praktiki ssenariy üzərindən qurulmalı
- 4 seçim (fərqli rəqəmlər və ya variantlar)
- Yalnız 1 düzgün cavab
- İzahda addım-addım hesablama göstər

VACIB: YALNIZ aşağıdakı JSON formatında qaytar, başqa heç bir mətn yaz:
[
  {
    "sual": "Sual mətni burada",
    "secimler": ["Seçim A", "Seçim B", "Seçim C", "Seçim D"],
    "dogru": 0,
    "izah": "Hesablama izahatı burada. Addım-addım. Maddə nömrəsini göstər."
  }
]`;

        const response = await client.messages.create({
            model: 'claude-sonnet-4-6',
            max_tokens: 2048,
            system: taxContext,
            messages: [{ role: 'user', content: prompt }]
        });

        const raw = response.content[0].text.trim();
        const jsonMatch = raw.match(/\[[\s\S]*\]/);
        if (!jsonMatch) return res.status(500).json({ error: 'AI cavabı JSON formatında deyil.' });

        const tests = JSON.parse(jsonMatch[0]);
        res.json({ tests });
    } catch (err) {
        res.status(500).json({ error: err.message || 'Xəta baş verdi.' });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Vergi3 · http://localhost:${PORT}`);
});
