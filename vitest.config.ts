import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';
import { bundledScript } from './vite-plugins/bundled-script';
import { emojibaseData } from './vite-plugins/emojibase-data';
import { excalidrawFonts } from './vite-plugins/excalidraw-fonts';
import { excalidrawTextHooks } from './vite-plugins/excalidraw-text-hooks';

const alias = { '@': new URL('./src', import.meta.url).pathname };
const BROWSER_TESTS = 'src/**/*.browser.test.tsx';

export default defineConfig({
	resolve: { alias },
	test: {
		projects: [
			{
				resolve: { alias },
				test: {
					name: 'unit',
					environment: 'node',
					include: ['src/**/*.test.ts', 'src/**/*.test.tsx'],
					exclude: [BROWSER_TESTS],
				},
			},
			{
				// The app's own plugins, so the Draw window builds here as it does in the app.
				plugins: [
					react(),
					tailwindcss(),
					bundledScript(alias),
					excalidrawFonts(),
					excalidrawTextHooks(),
					emojibaseData(),
				],
				resolve: { alias },
				test: {
					name: 'browser',
					include: [BROWSER_TESTS],
					testTimeout: 30_000,
					// The app reads these when it starts. Same values as .env.example.
					env: {
						VITE_SETTINGS_FILE_NAME: 'settings.json',
						VITE_CLIPBOARD_PER_PAGE_LIMIT_OPTIONS: '15,20,50',
					},
					browser: {
						enabled: true,
						headless: true,
						// A machine without Playwright's own Chromium can point at another one.
						provider: playwright({
							launchOptions: { executablePath: process.env.CHROMIUM_EXECUTABLE_PATH },
						}),
						instances: [{ browser: 'chromium' }],
					},
				},
			},
		],
	},
});
