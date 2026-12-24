import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
app.use(express.json({ limit: '35mb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html'));

app.get('/api/status', (_req, res) => res.json({ configured: Boolean(process.env.OPENAI_API_KEY) }));

app.post('/api/analyze', async (req, res) => {
  try {
    const { frames } = req.body || {};
    if (!Array.isArray(frames) || frames.length < 1 || frames.length > 6) {
      return res.status(400).json({ error: 'Please provide between 1 and 6 sampled frames.' });
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({ error: 'AI is not configured yet. Add OPENAI_API_KEY to your .env file and restart the server.' });
    }
    const content = [{ type: 'input_text', text: `Analyze these sampled frames for PUBLIC, non-sensitive geographic clues only. Do not identify or track the person shown. Do not infer a private residence, exact home address, or precise location from a person or window view. Focus on clearly visible public landmarks, public building names, street signs, distinctive public architecture, and broad region/city only when evidence supports it. Never invent a match. Return ONLY valid JSON with this schema: {"summary":"...","area_estimate":"broad area or Unknown","confidence":"Low|Medium|High","findings":[{"clue":"visible clue","observation":"what is actually visible","interpretation":"what it may indicate","confidence":"Low|Medium|High"}],"next_steps":["..."],"limitations":["..."]}. Separate direct observations from hypotheses. If no reliable public clue exists, say Unknown and explain why. These are sequential sampled frames; do not claim live tracking.` }];
    for (const frame of frames) {
      if (typeof frame !== 'string' || !frame.startsWith('data:image/')) continue;
      content.push({ type: 'input_image', image_url: frame, detail: 'high' });
    }
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { 'Authorization': `'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', input: [{ role: 'user', content }], max_output_tokens: 1200 })
    });
    const payload = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: payload.error?.message || 'AI provider request failed.' });
    const text = payload.output?.flatMap(x => x.content || []).find(x => x.type === 'output_text')?.text || '';
    const clean = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    let result;
    try { result = JSON.parse(clean); }
    catch { return res.status(502).json({ error: 'The AI response could not be parsed. Please try again.' }); }
    res.json({ result, model: process.env.OPENAI_MODEL || 'gpt-4.1-mini' });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Unexpected server error.' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log(`TRACE AI running at http://localhost:${process.env.PORT || 3000}`));
