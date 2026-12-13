import fs from 'node:fs';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Lokal ishlab chiqishda (`npm run dev` / `npm run preview`) /api/lead ni Vercel Function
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

// `vite preview` da Vercel'dagi kabi xavfsizlik headerlari (vercel.json dagi "/(.*)" bloki)
function previewHeaders() {
  return {
    name: 'preview-headers',
    configurePreviewServer(server) {
      const config = JSON.parse(fs.readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'));
      const headers = config.headers?.find((rule) => rule.source === '/(.*)')?.headers || [];
      server.middlewares.use((req, res, next) => {
        headers.forEach(({ key, value }) => res.setHeader(key, value));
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
