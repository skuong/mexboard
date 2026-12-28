import tailwindcss from '@tailwindcss/vite';
import { tanstackRouter } from '@tanstack/router-plugin/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { bundledScript } from './vite-plugins/bundled-script';
import { emojibaseData } from './vite-plugins/emojibase-data';
import { excalidrawFonts } from './vite-plugins/excalidraw-fonts';
import { excalidrawTextHooks } from './vite-plugins/excalidraw-text-hooks';

const host = process.env.TAURI_DEV_HOST;
const alias = { '@': new URL('./src', import.meta.url).pathname };

// https://vite.dev/config/
export default defineConfig(async () => ({
	plugins: [
		tanstackRouter({
			target: 'react',
			autoCodeSplitting: true,
		}),
		react(),
		tailwindcss(),
		bundledScript(alias),
		excalidrawFonts(),
		excalidrawTextHooks(),
		emojibaseData(),
	],
	resolve: { alias },

	// Vite options tailored for Tauri development and only applied in `tauri dev` or `tauri build`
	//
	// 1. prevent Vite from obscuring rust errors
	clearScreen: false,
	// 2. tauri expects a fixed port, fail if that port is not available
	server: {
		port: 1420,
		strictPort: true,
		host: host || false,
		hmr: host
			? {
					protocol: 'ws',
					host,
					port: 1421,
				}
			: undefined,
		watch: {
			ignored: ['**/src-tauri/**', '**/src/bindings.ts'],
		},
	},
}));
