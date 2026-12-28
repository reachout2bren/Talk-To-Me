import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The build is one self-contained index.html: open it by double-clicking, or put it on any static host.
export default defineConfig({ plugins: [react(), viteSingleFile()] });
