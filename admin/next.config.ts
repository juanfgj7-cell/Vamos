import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Genera un build standalone (server.js autocontenido) para una imagen Docker mínima —
  // ver admin/Dockerfile.
  output: 'standalone',
};

export default nextConfig;
