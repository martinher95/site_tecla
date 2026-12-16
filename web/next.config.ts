import type { NextConfig } from 'next';

const config: NextConfig = {
  // Site 100% estático: o S3 serve um index.html por rota.
  output: 'export',
  // Permite compilar a versão de testes sem sobrescrever `out/`.
  ...(process.env.BUILD_DIR && { distDir: process.env.BUILD_DIR }),
  trailingSlash: true,
  turbopack: { root: import.meta.dirname },
};

export default config;
