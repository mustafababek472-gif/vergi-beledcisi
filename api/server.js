require('dotenv').config();

const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const Anthropic = require('@anthropic-ai/sdk');
const path = require('path');
const { buildSystemPrompt } = require('./knowledge');
const { generateBeyanname } = require('./excel');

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

app.listen(PORT, () => {
    console.log(`✅ Vergi3 · http://localhost:${PORT}`);
});
