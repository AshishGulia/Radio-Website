import express from 'express';
import { createServer as createViteServer } from 'vite';
import http from 'http';
import https from 'https';
import { URL } from 'url';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API endpoint to fetch ICY stream metadata
  app.get('/api/metadata', async (req, res) => {
    const streamUrl = req.query.url as string;
    if (!streamUrl) {
      return res.status(400).json({ error: 'Missing url parameter' });
    }

    try {
      const parsedUrl = new URL(streamUrl);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      const request = client.get(
        streamUrl,
        {
          headers: {
            'Icy-Metadata': '1',
            'User-Agent': 'MeridianFM/1.0',
          },
        },
        (response) => {
          const metaint = parseInt(response.headers['icy-metaint'] as string, 10);
          if (!metaint || isNaN(metaint)) {
            response.destroy();
            return res.json({ streamTitle: null });
          }

          let bytesRead = 0;
          let foundMetadata = false;

          response.on('data', (chunk: Buffer) => {
            if (foundMetadata) return;
            bytesRead += chunk.length;

            if (bytesRead >= metaint) {
              const metaOffset = metaint;
              if (chunk.length > metaOffset) {
                const lengthByte = chunk[metaOffset];
                const metaLength = lengthByte * 16;
                if (metaLength > 0 && chunk.length >= metaOffset + 1 + metaLength) {
                  const metaString = chunk.toString('utf8', metaOffset + 1, metaOffset + 1 + metaLength);
                  const match = metaString.match(/StreamTitle='([^']*)';/);
                  if (match && match[1]) {
                    foundMetadata = true;
                    response.destroy();
                    return res.json({ streamTitle: match[1] });
                  }
                }
              }
            }

            if (bytesRead > metaint * 3) {
              response.destroy();
              if (!foundMetadata) {
                return res.json({ streamTitle: null });
              }
            }
          });

          response.on('error', () => {
            if (!foundMetadata) {
              res.json({ streamTitle: null });
            }
          });
        }
      );

      request.on('error', () => {
        res.json({ streamTitle: null });
      });

      setTimeout(() => {
        request.destroy();
        if (!res.headersSent) {
          res.json({ streamTitle: null });
        }
      }, 3000);
    } catch {
      res.json({ streamTitle: null });
    }
  });

  const server = http.createServer(app);

  // Vite dev server integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: {
          server,
        },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
