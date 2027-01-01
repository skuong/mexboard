import { SLIDE_FONTS, type SlideFont } from './theme/slide-font';

export type TextRuler = {
	widthOf: (text: string, fontSize: number, font: SlideFont) => number;
	wrap: (text: string, fontSize: number, maxWidth: number, font: SlideFont) => string[];
};

let measuringContext: CanvasRenderingContext2D | null = null;

export function textWidth(text: string, fontSize: number, font: SlideFont): number {
	measuringContext ??= document.createElement('canvas').getContext('2d');
	if (!measuringContext) return text.length * fontSize * 0.55;
	measuringContext.font = `${fontSize}px ${SLIDE_FONTS[font].css}`;
	return measuringContext.measureText(text).width;
}

export function wrapLines(
	text: string,
	fontSize: number,
	maxWidth: number,
	font: SlideFont,
): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split('\n')) {
		let line = '';
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const candidate = line ? `${line} ${word}` : word;
			if (line && textWidth(candidate, fontSize, font) > maxWidth) {
				lines.push(line);
				line = word;
			} else {
				line = candidate;
			}
		}
		lines.push(line);
	}
	return lines;
}

export const canvasRuler: TextRuler = { widthOf: textWidth, wrap: wrapLines };
