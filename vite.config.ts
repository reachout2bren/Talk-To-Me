import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// A dependency contains a literal U+FFFD, which some hosts take for a broken file. Write it as an escape.
const escapeReplacementChar: Plugin = {
  name: 'escape-replacement-char',
  enforce: 'post',
  generateBundle(_, bundle) {
    for (const f of Object.values(bundle)) if (f.type === 'chunk') f.code = f.code.replaceAll('\uFFFD', '\\uFFFD');
  },
};

// The build is one self-contained index.html: open it by double-clicking, or put it on any static host.
export default defineConfig({ plugins: [react(), escapeReplacementChar, viteSingleFile()] });
