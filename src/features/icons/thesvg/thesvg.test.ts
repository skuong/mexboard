import { describe, expect, it } from 'vitest';
import {
	describeVariant,
	getThesvgIconUrl,
	getVariantFileName,
	getVariantLabel,
} from '@/features/icons/thesvg/thesvg-icon-url';
import {
	describeThesvgLicense,
	getThesvgLicenseKind,
} from '@/features/icons/thesvg/thesvg-license';

describe('theSVG licenses', () => {
	it('treats public domain and permissive licenses as open', () => {
		expect(getThesvgLicenseKind('CC0-1.0')).toBe('open');
		expect(getThesvgLicenseKind('MIT')).toBe('open');
		expect(getThesvgLicenseKind('Apache-2.0')).toBe('open');
		expect(
			getThesvgLicenseKind('Public domain (logo not eligible for copyright). Trademark of X.'),
		).toBe('open');
	});

	it('marks Creative Commons attribution licenses as needing credit', () => {
		expect(getThesvgLicenseKind('CC-BY-4.0')).toBe('credit-required');
		expect(describeThesvgLicense('CC-BY-4.0')).toBe('CC-BY-4.0: credit the author');
	});

	it('treats brand-only, copyleft, no-derivatives and missing licenses as restricted', () => {
		for (const license of [
			'brand-use',
			'Proprietary',
			'Fair use',
			'Trademark of Example Inc.',
			'GPL-3.0-only',
			'AGPL-3.0',
			'CC-BY-ND-2.0',
			'CC-BY-SA-4.0',
			null,
		]) {
			expect(getThesvgLicenseKind(license)).toBe('restricted');
		}
		expect(describeThesvgLicense(null)).toBe(
			"No license recorded: check the brand's terms before use",
		);
	});
});

describe('theSVG icon addresses', () => {
	it('uses kebab-case file names for camelCase variants', () => {
		expect(getVariantFileName('default')).toBe('default.svg');
		expect(getVariantFileName('wordmarkLight')).toBe('wordmark-light.svg');
		expect(getThesvgIconUrl('github', 'wordmarkDark')).toBe(
			'https://thesvg.org/icons/github/wordmark-dark.svg',
		);
		expect(getThesvgIconUrl('github')).toBe('https://thesvg.org/icons/github/default.svg');
	});

	it('labels variants in plain words', () => {
		expect(getVariantLabel('default')).toBe('Default');
		expect(getVariantLabel('wordmarkLight')).toBe('Wordmark light');
	});

	it('names versions by the background they suit in the sheet', () => {
		expect(describeVariant('dark')).toBe('For dark');
		expect(describeVariant('mono')).toBe('Mono');
		expect(describeVariant('wordmarkLight')).toBe('Wordmark for light');
	});
});
