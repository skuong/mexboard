import type { DesktopShortcutSetup } from '@/bindings';

export type DesktopShortcutPage = { desktopName: string; settingsPath: string };

/** Where each desktop that Mexboard adds shortcuts to keeps them, for doing it by hand. */
export const DESKTOP_SHORTCUT_PAGES: Partial<Record<DesktopShortcutSetup, DesktopShortcutPage>> = {
	cosmic: {
		desktopName: 'COSMIC',
		settingsPath:
			'Settings \u203a Input devices \u203a Keyboard \u203a Keyboard shortcuts \u203a Custom shortcuts',
	},
	gnomeSettings: {
		desktopName: 'GNOME',
		settingsPath:
			'Settings \u203a Keyboard \u203a View and Customize Shortcuts \u203a Custom Shortcuts',
	},
};
