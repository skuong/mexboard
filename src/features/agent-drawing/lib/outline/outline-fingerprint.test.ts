import { describe, expect, it } from 'vitest';
import { outlineFingerprint } from './outline-fingerprint';

const slide = { key: 'goals', title: 'Goals', bullets: ['Ship sync'] };

describe('outlineFingerprint', () => {
	it('stays what older versions saved for a slide without icons', () => {
		expect(outlineFingerprint(slide, 'blue')).toBe(
			'["goals",null,"Goals",null,["Ship sync"],null,null,null,null,null]',
		);
		expect(outlineFingerprint(slide, 'red')).toBe(outlineFingerprint(slide, 'blue'));
	});

	it('changes with an icon, a card or the icon color', () => {
		const withIcon = { ...slide, icon: 'lucide:flag' };
		const withCard = { ...slide, cards: [{ title: 'Sync' }] };
		const fingerprints = [
			outlineFingerprint(slide, 'blue'),
			outlineFingerprint(withIcon, 'blue'),
			outlineFingerprint(withIcon, 'red'),
			outlineFingerprint(withCard, 'blue'),
		];
		expect(new Set(fingerprints).size).toBe(4);
	});
});
