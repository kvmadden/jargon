import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { execSync } from 'child_process';
import { resolveBuildSha, stampBuildSha } from './build-sha';

const buildShaPlugin = () => {
  const sha = resolveBuildSha(process.env, () => execSync('git rev-parse HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString());
  return {
    name: 'build-sha-plugin',
    transformIndexHtml(html: string) {
      return stampBuildSha(html, sha);
    }
  };
};

export default defineConfig({
  plugins: [react(), buildShaPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (
              id.includes('/react/') ||
              id.includes('/react-dom/') ||
              id.includes('/react-router-dom/') ||
              id.includes('/react-router/')
            ) {
              return 'react';
            }
            if (id.includes('/@supabase/')) {
              return 'supabase';
            }
            return 'vendor';
          }
        },
      },
    },
  },
  server: {
    port: 5182,
    strictPort: true,
    host: true,
  },
  preview: {
    port: 4391,
    host: true,
  },
});
