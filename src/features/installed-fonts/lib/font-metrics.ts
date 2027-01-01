import { cssFontName } from './css-font-name';

const TALL_LATIN = 'ÅÉgjy';
const TALL_KHMER = 'ខ្ញុំស្ត្រីប៉ឹងក្អែរឿង';
const TIGHTEST_LINE_HEIGHT = 1.25;
const MEASURED_SIZE = 1000;

type MeasuredFont = { ascent: number; descent: number; inkAbove: number; inkBelow: number };

export function measureFontMetrics(family: string, drawsKhmer: boolean) {
	return excalidrawMetrics(measureFont(family, drawsKhmer ? TALL_KHMER + TALL_LATIN : TALL_LATIN));
}

export function excalidrawMetrics({ ascent, descent, inkAbove, inkBelow }: MeasuredFont) {
	const declaredHeight = ascent + descent;
	const overflow = Math.max(0, inkAbove - ascent, inkBelow - descent);
	const roomyHeight = Math.ceil((declaredHeight + 2 * overflow) * 100) / 100;
	const lineHeight = Math.max(TIGHTEST_LINE_HEIGHT, roomyHeight);
	const descender = descent + (lineHeight - declaredHeight) / 2;
	return { unitsPerEm: 1, ascender: lineHeight - descender, descender: -descender, lineHeight };
}

function measureFont(family: string, text: string): MeasuredFont {
	const canvas = document.createElement('canvas').getContext('2d');
	if (!canvas) throw new Error('This window has no canvas to measure fonts on.');
	canvas.font = `${MEASURED_SIZE}px ${cssFontName(family)}`;
	const measured = canvas.measureText(text);
	return {
		ascent: measured.fontBoundingBoxAscent / MEASURED_SIZE,
		descent: measured.fontBoundingBoxDescent / MEASURED_SIZE,
		inkAbove: measured.actualBoundingBoxAscent / MEASURED_SIZE,
		inkBelow: measured.actualBoundingBoxDescent / MEASURED_SIZE,
	};
}
