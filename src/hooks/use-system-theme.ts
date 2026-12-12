import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow, type Theme } from '@tauri-apps/api/window';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { commands } from '@/bindings';

const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
// Sent by the Rust side on Linux when the desktop's light/dark setting changes.
const SYSTEM_THEME_CHANGED_EVENT = 'system-theme-changed';

const toTheme = (value: string | null): Theme | null =>
	value === 'dark' || value === 'light' ? value : null;

/**
 * Keeps the app theme in sync with the OS theme.
 *
 * The webview's `prefers-color-scheme` does not reliably follow the OS inside
 * Tauri (and its change event is often missed while the window is hidden), so
 * the theme is read from Tauri's native window API instead. On Linux that API
 * only reports the theme from when the window was created, so the Rust side
 * reads the desktop portal directly and sends an event when it changes. The
 * media query is only used as a fallback when neither can tell the theme.
 */
export function useSystemTheme() {
	const { setTheme } = useTheme();

	useEffect(() => {
		const appWindow = getCurrentWindow();
		const colorSchemeMediaQuery = window.matchMedia(DARK_COLOR_SCHEME_QUERY);
		const unlisteners: Array<() => void> = [];
		let disposed = false;

		const applyTheme = (theme: Theme | null) => {
			if (disposed) return;
			setTheme(theme ?? (colorSchemeMediaQuery.matches ? 'dark' : 'light'));
		};

		const readOsTheme = async (): Promise<Theme | null> => {
			// Linux: a fresh read from the desktop. Elsewhere this is null and the window API is used.
			const systemTheme = toTheme(await commands.getSystemTheme().catch(() => null));
			return systemTheme ?? appWindow.theme();
		};

		const syncWithWindowTheme = () => {
			readOsTheme()
				.then(applyTheme)
				.catch(() => applyTheme(null));
		};

		const keepUnlistener = (unlisten: () => void) => {
			if (disposed) unlisten();
			else unlisteners.push(unlisten);
		};

		syncWithWindowTheme();

		appWindow
			.onThemeChanged(({ payload: theme }) => applyTheme(theme))
			.then(keepUnlistener)
			.catch(() => {});

		listen<string>(SYSTEM_THEME_CHANGED_EVENT, ({ payload }) => {
			const theme = toTheme(payload);
			if (theme) applyTheme(theme);
		})
			.then(keepUnlistener)
			.catch(() => {});

		// The window spends most of its time hidden; check again whenever it is shown.
		appWindow
			.onFocusChanged(({ payload: focused }) => {
				if (focused) syncWithWindowTheme();
			})
			.then(keepUnlistener)
			.catch(() => {});

		colorSchemeMediaQuery.addEventListener('change', syncWithWindowTheme);

		return () => {
			disposed = true;
			colorSchemeMediaQuery.removeEventListener('change', syncWithWindowTheme);
			for (const unlisten of unlisteners) unlisten();
		};
	}, [setTheme]);
}
