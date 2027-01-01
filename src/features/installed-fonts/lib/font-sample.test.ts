import { describe, expect, it } from 'vitest';
import { sampleOf } from './font-sample';

const moul = { id: 1, family: 'Moul', drawsKhmer: true, drawsLatin: true };
const arimo = { id: 2, family: 'Arimo', drawsKhmer: false, drawsLatin: true };
const khmerDrawing = { fontIds: [], selectedLine: 'ផែនការ', usesKhmer: true };
const latinDrawing = { fontIds: [], selectedLine: 'Plan', usesKhmer: false };

describe('sampleOf', () => {
	it("shows the person's own Khmer words in a font that draws them", () => {
		expect(sampleOf(moul, khmerDrawing)).toMatchObject({ text: 'ផែនការ', label: 'Moul' });
	});

	it('says which fonts have no Khmer, but only when Khmer is in use', () => {
		expect(sampleOf(arimo, khmerDrawing).label).toBe('No Khmer');
		expect(sampleOf(arimo, latinDrawing).label).toBeNull();
	});

	it("names a font in the app's own letters when it can't be drawn in itself", () => {
		const symbols = { ...arimo, family: 'Dingbats', drawsLatin: false };
		expect(sampleOf(symbols, latinDrawing).inItsOwnFont).toBe(false);
		expect(sampleOf({ ...moul, missing: true }, khmerDrawing)).toEqual({
			text: 'Moul',
			label: 'Not installed',
			inItsOwnFont: false,
		});
	});
});
