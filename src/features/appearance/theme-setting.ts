import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** `system` follows the desktop's light or dark setting. */
export const THEME_CHOICES = ['system', 'light', 'dark'] as const;

export type ThemeChoice = (typeof THEME_CHOICES)[number];

export const isThemeChoice = (value: unknown): value is ThemeChoice =>
	THEME_CHOICES.some((choice) => choice === value);

/** Matches `appearance.theme` in the Rust settings registry. */
export const themeSetting: StoredSetting<ThemeChoice> = {
	fileKey: 'theme',
	defaultValue: 'system',
	parse: (saved) => (isThemeChoice(saved) ? saved : undefined),
};
