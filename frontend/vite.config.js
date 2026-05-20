import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],

  build: {
    target:    'es2015',
    sourcemap: false,
    rollupOptions: {
      output: {
        // Split vendor chunks for better caching
      manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router-dom')) return 'react-vendor';
          if (id.includes('@supabase')) return 'supabase-vendor';
          if (id.includes('lucide-react')) return 'ui-vendor';
        },
      },
    },
    // Raise warning limit slightly (video files excluded from bundle)
    chunkSizeWarningLimit: 700,
  },

  // Optimise deps for faster dev cold starts
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', '@supabase/supabase-js', 'lucide-react'],
  },
});
