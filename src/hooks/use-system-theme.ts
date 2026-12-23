import { listen } from '@tauri-apps/api/event';
import { getAllWindows, getCurrentWindow, type Theme } from '@tauri-apps/api/window';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { commands } from '@/bindings';

const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
// Sent by the Rust side on Linux when the desktop's light/dark setting changes.
const SYSTEM_THEME_CHANGED_EVENT = 'system-theme-changed';

const toTheme = (value: string | null): Theme | null =>
	value === 'dark' || value === 'light' ? value : null;

const isAnyWindowVisible = async () => {
	const windows = await getAllWindows();
	const visible = await Promise.all(
		windows.map((appWindow) => appWindow.isVisible().catch(() => false)),
	);
	return visible.some(Boolean);
};

/**
 * Keeps the app theme in sync with the OS theme.
 *
 * The webview's `prefers-color-scheme` does not reliably follow the OS inside
 * Tauri (and its change event is often missed while the window is hidden), so
 * the theme is read from Tauri's native window API instead. On Linux that API
 * only reports the theme from when the window was created, so the Rust side
 * reads the desktop portal directly and sends an event when it changes. The
 * media query is only used as a fallback when neither can tell the theme.
 *
 * Theme changes are only followed while at least one window is visible. While
 * every window is hidden they are ignored, and the theme is read again when a
 * window gains focus.
 *
 * Does nothing while `isEnabled` is false, such as when Light or Dark is
 * picked in Settings.
 */
export function useSystemTheme({ isEnabled }: { isEnabled: boolean }) {
	const { setTheme } = useTheme();

	useEffect(() => {
		if (!isEnabled) return;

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

		// For change events: skip them while every window is hidden.
		const whileAnyWindowVisible = (onChange: () => void) => {
			isAnyWindowVisible()
				.then((visible) => {
					if (visible) onChange();
				})
				.catch(() => {});
		};

		const onPreferColorSchemeChange = () => whileAnyWindowVisible(syncWithWindowTheme);

		const keepUnlistener = (unlisten: () => void) => {
			if (disposed) unlisten();
			else unlisteners.push(unlisten);
		};

		syncWithWindowTheme();

		appWindow
			.onThemeChanged(({ payload: theme }) => whileAnyWindowVisible(() => applyTheme(theme)))
			.then(keepUnlistener)
			.catch(() => {});

		listen<string>(SYSTEM_THEME_CHANGED_EVENT, ({ payload }) => {
			const theme = toTheme(payload);
			if (theme) applyTheme(theme);
		})
			.then(keepUnlistener)
			.catch(() => {});

		// The window spends most of its time hidden; check again whenever it is shown.
		// A focused window is visible, so this needs no visibility check.
		appWindow
			.onFocusChanged(({ payload: focused }) => {
				if (focused) syncWithWindowTheme();
			})
			.then(keepUnlistener)
			.catch(() => {});

		colorSchemeMediaQuery.addEventListener('change', onPreferColorSchemeChange);

		return () => {
			disposed = true;
			colorSchemeMediaQuery.removeEventListener('change', onPreferColorSchemeChange);
			for (const unlisten of unlisteners) unlisten();
		};
	}, [isEnabled, setTheme]);
}
