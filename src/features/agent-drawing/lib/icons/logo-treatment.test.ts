import { describe, expect, it } from 'vitest';
import { chooseLogoTreatment, type Pixels } from './logo-treatment';

type Color = [red: number, green: number, blue: number];
const BLACK: Color = [0, 0, 0];
const WHITE: Color = [255, 255, 255];
const BLUE: Color = [40, 90, 220];
const SIZE = 24;

function logo(border: Color, middle: Color): Pixels {
	const data: number[] = [];
	for (let y = 0; y < SIZE; y++) {
		for (let x = 0; x < SIZE; x++) {
			const fromEdge = Math.min(x, y, SIZE - 1 - x, SIZE - 1 - y);
			data.push(...(fromEdge < 6 ? border : middle), fromEdge < 2 ? 0 : 255);
		}
	}
	return { data, width: SIZE, height: SIZE };
}

describe('chooseLogoTreatment', () => {
	it('knows a logo in black ink', () => {
		expect(chooseLogoTreatment(logo(BLACK, BLACK))).toBe('oneInk');
	});

	it('puts a light tile behind black ink on a dark slide', () => {
		expect(chooseLogoTreatment(logo(BLACK, BLACK), { isOnDark: true })).toBe('onLightTile');
		expect(chooseLogoTreatment(logo(BLUE, WHITE), { isOnDark: true })).toBe('keepsColors');
	});

	it('leaves a colorful logo alone', () => {
		expect(chooseLogoTreatment(logo(BLUE, WHITE))).toBe('keepsColors');
	});

	it('puts a tile behind a logo whose edge would melt into the slide', () => {
		expect(chooseLogoTreatment(logo(BLACK, BLUE))).toBe('onLightTile');
		expect(chooseLogoTreatment(logo(WHITE, BLUE))).toBe('onDarkTile');
	});
});
