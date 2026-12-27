import express from 'express';
import multer from 'multer';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { generate, LANGUAGES, READ_SCHEMA, REVIEW_SCHEMA, readPrompt, reviewPrompt } from './lib/gemini.js';
import { createLimiter } from './lib/limit.js';

const root = path.dirname(fileURLToPath(import.meta.url));

/** Trust the file's first bytes, not the name or type the browser sends. */
export function sniff(buf) {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'image/jpeg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'image/webp';
  if (buf.subarray(0, 5).toString() === '%PDF-') return 'application/pdf';
  return null;
}

export function createApp({ env = process.env, fetchImpl = fetch } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1); // Render sits in front of the app

  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': "default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
    });
    next();
  });

  app.use(express.static(path.join(root, 'public')));
  app.use('/fonts', express.static(path.join(root, 'node_modules', '@fontsource')));
  app.get('/healthz', (req, res) => res.send('ok'));
  app.get('/api/status', (req, res) => res.json({ ready: Boolean(env.GEMINI_API_KEY) }));

  const take = createLimiter({ daily: Number(env.DAILY_LIMIT) || 10, hourly: Number(env.HOURLY_LIMIT) || 4 });
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024, files: 1, fields: 2 } });

  app.post('/api/analyze', upload.single('file'), async (req, res) => {
    const fail = (code, error) => res.status(code).json({ error });
    const language = LANGUAGES[req.body?.language];
    if (!env.GEMINI_API_KEY) return fail(503, 'No Gemini key is set on the server. The sample still works.');
    if (!language) return fail(400, 'Choose English, Hindi or French.');
    if (!req.file) return fail(400, 'Add a photo or PDF of a prescription.');
    const mimeType = sniff(req.file.buffer);
    if (!mimeType) return fail(415, 'Use a JPG, PNG, WEBP or PDF file.');
    const limited = take(req.ip);
    if (limited) return fail(429, limited);

    // One JSON object per line, so the page can show which step is running.
    res.set({ 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const send = (event) => res.write(`${JSON.stringify(event)}\n`);
    const common = {
      apiKey: env.GEMINI_API_KEY,
      models: [...new Set([env.GEMINI_MODEL || 'gemini-3.8-flash', env.GEMINI_FALLBACK_MODEL || 'gemini-3.5-flash-lite'])],
      fetchImpl,
    };
    try {
      send({ step: 'read' });
      const read = await generate({
        ...common,
        system: readPrompt(language),
        schema: READ_SCHEMA,
        parts: [{ inlineData: { mimeType, data: req.file.buffer.toString('base64') } }, { text: 'Transcribe this prescription.' }],
      });
      if (!read.data.is_prescription || !read.data.medicines?.length) {
        send({ error: 'No medicines could be read. Try a sharper, well-lit photo of the whole page.' });
      } else {
        send({ step: 'review' });
        const review = await generate({
          ...common,
          system: reviewPrompt(language),
          schema: REVIEW_SCHEMA,
          parts: [{ text: JSON.stringify(read.data) }],
        });
        send({ result: { read: read.data, review: review.data, models: [...new Set([read.model, review.model])] } });
      }
    } catch (err) {
      console.error('analyze failed:', err.status ?? '', err.message); // never log file contents
      send({
        error: err.status === 429
          ? "Gemini's free quota is used up. It resets at midnight US Pacific time (about 1:30 PM IST)."
          : 'The reading could not be finished. Wait a minute and try again.',
      });
    }
    res.end();
  });

  app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
      return res.status(413).json({ error: 'Use one file smaller than 8 MB.' });
    }
    console.error(err.message);
    res.status(500).json({ error: 'Something failed on the server. Try again.' });
  });

  return app;
}
