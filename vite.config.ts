import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    plugins: [react()],
    server: { port: 3000 },
    build: { outDir: 'build' },
    test: {
        environment: 'jsdom',
        // Keep to the site's own tests; infra/ has its own Jest suite.
        include: ['src/**/*.test.{ts,tsx}'],
        setupFiles: './src/setupTests.ts',
    },
});
