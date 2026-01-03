import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import handlebars from 'vite-plugin-handlebars';
import { configApp } from '../config';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    handlebars({
      context: {
        title: configApp.name,
        description: configApp.description,
        favicon: configApp.favicon,
        logo: configApp.logo,
        url: configApp.url,
      },
    })
  ],
  server: {
    proxy: {
      '/api': {
        target: `http://localhost:${process.env.PORT || 3000}`,
        changeOrigin: true
      }
    }
  }
});
