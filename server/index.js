import express from 'express';
import { fileURLToPath } from 'node:url';
import { openStore } from './store.js';
import { PHOTOS, withPhotos } from './photos.js';

try { process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url))); } catch { /* .env is optional */ }

const port = process.env.PORT || 3000;
const store = await openStore(process.env.MONGODB_URI);
const app = express();

app.get('/api/portfolio', async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store').json(await withPhotos(await store.load(), { placeholders: true }));
  } catch (err) {
    console.error('Could not load the portfolio:', err.message);
    res.status(500).json({ error: 'Could not load the portfolio data.' });
  }
});
app.use('/photos', express.static(PHOTOS));
app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))));

app.listen(port, (err) => {
  if (err) { console.error(`Could not start on port ${port}: ${err.message}`); process.exit(1); }
  console.log(`Website: http://localhost:${port}\nContent: ${store.source}`);
});
