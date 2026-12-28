import { type Connect, defineConfig, type Plugin } from 'vite';

/** The game unpacks its .gz files itself, so no server may announce them as gzip. */
function packedFiles(): Plugin {
  const opaque: Connect.NextHandleFunction = (req, res, next) => {
    if (/\.gz(\?|$)/.test(req.url ?? '')) {
      delete req.headers['accept-encoding'];
      const writeHead = res.writeHead.bind(res) as (code: number, headers?: Record<string, unknown>) => typeof res;
      res.writeHead = ((code: number, headers: Record<string, unknown> = {}) => {
        const { 'Content-Encoding': _, ...rest } = headers;
        return writeHead(code, { ...rest, 'Content-Type': 'application/octet-stream' });
      }) as typeof res.writeHead;
    }
    next();
  };
  return {
    name: 'packed-files',
    configureServer: (server) => void server.middlewares.use(opaque),
    configurePreviewServer: (server) => void server.middlewares.use(opaque),
  };
}

export default defineConfig({
  base: './',
  plugins: [packedFiles()],
  worker: { format: 'es' },
  optimizeDeps: {
    include: ['three/webgpu', 'three/tsl', 'three/examples/jsm/libs/meshopt_decoder.module.js', 'fflate'],
  },
  build: {
    target: 'esnext',
    assetsDir: 'code',
    chunkSizeWarningLimit: 5000,
    reportCompressedSize: false,
  },
});
