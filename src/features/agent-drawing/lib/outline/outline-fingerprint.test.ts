import { describe, expect, it } from 'vitest';
import { type DeckLook, outlineFingerprint } from './outline-fingerprint';

const blueSketch: DeckLook = { theme: 'sketch', iconColor: 'blue' };
const slide = { key: 'goals', title: 'Goals', bullets: ['Ship sync'] };

describe('outlineFingerprint', () => {
	it('stays what older versions saved for a slide without icons', () => {
		expect(outlineFingerprint(slide, blueSketch)).toBe(
			'["goals",null,"Goals",null,["Ship sync"],null,null,null,null,null]',
		);
		expect(outlineFingerprint(slide, { ...blueSketch, iconColor: 'red' })).toBe(
			outlineFingerprint(slide, blueSketch),
		);
	});

	it('changes with an icon, a card or the icon color', () => {
		const withIcon = { ...slide, icon: 'lucide:flag' };
		const withCard = { ...slide, cards: [{ title: 'Sync' }] };
		const fingerprints = [
			outlineFingerprint(slide, blueSketch),
			outlineFingerprint(withIcon, blueSketch),
			outlineFingerprint(withIcon, { ...blueSketch, iconColor: 'red' }),
			outlineFingerprint(withCard, blueSketch),
		];
		expect(new Set(fingerprints).size).toBe(4);
	});

	it('changes with the theme', () => {
		const night = { ...blueSketch, theme: 'night' } as const;
		expect(outlineFingerprint(slide, night)).not.toBe(outlineFingerprint(slide, blueSketch));
	});

	it('reads a missing icon color as blue, as older versions did', () => {
		const withIcon = { ...slide, icon: 'lucide:flag' };
		const noIconColor = { ...blueSketch, iconColor: null };
		expect(outlineFingerprint(withIcon, noIconColor)).toBe(
			outlineFingerprint(withIcon, blueSketch),
		);
	});
});
