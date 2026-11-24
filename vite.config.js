import fs from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Lokal ishlab chiqishda (`npm run dev` / `npm run preview`) /api/lead ni Netlify Function
// bilan bir xil kod orqali bajaradi. Telegram tokenini .env.local fayliga yozing (git'ga tushmaydi).
function localApi(env) {
  const middleware = async (req, res) => {
    const { handleLead } = await import(new URL('./server/lead-handler.js', import.meta.url).href);
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const request = new Request(`http://localhost${req.url}`, {
      method: req.method,
      headers: req.headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
    });
    const response = await handleLead(request, { env, ip: req.socket.remoteAddress });
    res.statusCode = response.status;
    response.headers.forEach((value, key) => res.setHeader(key, value));
    res.end(await response.text());
  };
  return {
    name: 'local-api',
    configureServer(server) {
      server.middlewares.use('/api/lead', middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/lead', middleware);
    },
  };
}

// `vite preview` da Netlify'dagi kabi xavfsizlik headerlari (public/_headers dagi "/*" bloki)
function previewHeaders() {
  return {
    name: 'preview-headers',
    configurePreviewServer(server) {
      const text = fs.readFileSync(new URL('./public/_headers', import.meta.url), 'utf8');
      const block = text.split(/\n(?=\S)/).find((b) => b.startsWith('/*'));
      const headers = (block || '')
        .split('\n')
        .slice(1)
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'))
        .map((line) => [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1).trim()]);
      server.middlewares.use((req, res, next) => {
        headers.forEach(([key, value]) => res.setHeader(key, value));
        next();
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = { ...loadEnv(mode, process.cwd(), ''), ALLOW_LOCALHOST: '1' };
  return {
    plugins: [react(), tailwindcss(), localApi(env), previewHeaders()],
  };
});
