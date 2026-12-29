import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base: the build works at a domain root and in a sub-folder such as GitHub Pages.
export default defineConfig({ base: './', plugins: [react()] });
