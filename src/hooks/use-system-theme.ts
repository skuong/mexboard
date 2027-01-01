import { listen } from '@tauri-apps/api/event';
import { getAllWindows, getCurrentWindow, type Theme } from '@tauri-apps/api/window';
import { useTheme } from 'next-themes';
import { useEffect } from 'react';
import { commands } from '@/bindings';

const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';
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
			const systemTheme = toTheme(await commands.getSystemTheme().catch(() => null));
			return systemTheme ?? appWindow.theme();
		};

		const syncWithWindowTheme = () => {
			readOsTheme()
				.then(applyTheme)
				.catch(() => applyTheme(null));
		};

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
