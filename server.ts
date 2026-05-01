
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API Route for Google Custom Search
  app.get('/api/image-search', async (req, res) => {
    const query = req.query.q as string;
    const apiKey = process.env.GOOGLE_SEARCH_API_KEY;
    const cx = process.env.GOOGLE_SEARCH_CX;

    if (!query) {
      return res.status(400).json({ error: 'Missing query' });
    }

    if (!apiKey || !cx) {
      console.warn('Google Search API keys missing. Returning null.');
      return res.json({ imageUrl: null });
    }

    try {
      const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${encodeURIComponent(query)}&searchType=image&imgSize=medium&num=1`;
      const response = await fetch(url);
      const data = await response.json();

      if (data.items && data.items.length > 0) {
        return res.json({ imageUrl: data.items[0].link });
      }

      return res.json({ imageUrl: null });
    } catch (error) {
      console.error('Error proxying image search:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
