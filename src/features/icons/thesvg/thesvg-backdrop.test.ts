import { describe, expect, it } from 'vitest';
import {
	getThemeVariant,
	getVariantBackdrop,
	isDrawnOnlyIn,
} from '@/features/icons/thesvg/thesvg-backdrop';

const BLACK_X = '<svg fill="#000000" viewBox="0 0 24 24"><path d="M0 0h24"/></svg>';
const GITHUB_DARK =
	'<svg viewBox="0 0 1024 1024" fill="none"><path fill="#ffffff" d="M0 0"/></svg>';
const FIGMA = '<svg><path fill="#F24E1E" d="M0"/><path fill="#0ACF83" d="M1"/></svg>';
const NO_COLOR = '<svg viewBox="0 0 24 24"><path d="M0 0h24"/></svg>';

describe('getThemeVariant', () => {
	it('uses the version made for the theme when there is one', () => {
		expect(getThemeVariant(['default', 'light', 'dark'], 'dark')).toBe('dark');
		expect(getThemeVariant(['default', 'light', 'dark'], 'light')).toBe('light');
		expect(getThemeVariant(['default', 'mono'], 'dark')).toBe('default');
	});
});

describe('isDrawnOnlyIn', () => {
	it('spots logos drawn only in black or only in white', () => {
		expect(isDrawnOnlyIn(BLACK_X, 'dark')).toBe(true);
		expect(isDrawnOnlyIn(GITHUB_DARK, 'light')).toBe(true);
		expect(isDrawnOnlyIn(GITHUB_DARK, 'dark')).toBe(false);
		expect(isDrawnOnlyIn('<svg><path style="fill: #181717"/></svg>', 'dark')).toBe(true);
	});

	it('leaves colourful logos alone', () => {
		expect(isDrawnOnlyIn(FIGMA, 'dark')).toBe(false);
		expect(isDrawnOnlyIn(FIGMA, 'light')).toBe(false);
	});

	it('treats an SVG with no colour as black', () => {
		expect(isDrawnOnlyIn(NO_COLOR, 'dark')).toBe(true);
		expect(isDrawnOnlyIn(NO_COLOR, 'light')).toBe(false);
	});
});

describe('getVariantBackdrop', () => {
	it('follows the version name first', () => {
		expect(getVariantBackdrop('dark', undefined)).toBe('dark');
		expect(getVariantBackdrop('wordmarkLight', undefined)).toBe('light');
	});

	it('puts black logos on light and white logos on dark', () => {
		expect(getVariantBackdrop('mono', NO_COLOR)).toBe('light');
		expect(getVariantBackdrop('default', GITHUB_DARK)).toBe('dark');
		expect(getVariantBackdrop('default', FIGMA)).toBe('theme');
	});

	it('puts a colourful mark with black lettering on light', () => {
		const figmaWordmark = '<svg><path fill="#F24E1E" d="M0"/><path d="M1"/></svg>';
		expect(getVariantBackdrop('wordmark', figmaWordmark)).toBe('light');
	});
});

describe('isDrawnOnlyIn with currentColor', () => {
	it('treats currentColor as black, as an image draws it', () => {
		expect(isDrawnOnlyIn('<svg><path fill="currentColor" d="M0"/></svg>', 'dark')).toBe(true);
	});
});
