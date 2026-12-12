import { getCurrentWindow, type Theme } from '@tauri-apps/api/window';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';

const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

/**
 * Keeps the app theme in sync with the OS theme.
 *
 * The webview's `prefers-color-scheme` does not reliably follow the OS inside
 * Tauri (and its change event is often missed while the window is hidden), so
 * the theme is read from Tauri's native window API instead. The media query is
 * only used as a fallback when Tauri cannot tell the theme.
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

		const syncWithWindowTheme = () => {
			appWindow
				.theme()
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
