import { hasKhmer } from '@/features/khmer-text/line-breaks';
import type { FontChoice } from './drawing-fonts';
import type { OpenDrawingText } from './open-drawing-text';

const EVERYDAY_KHMER = 'ភាសាខ្មែរ';

type FontSample = {
	text: string;
	/** Shown beside the sample, in the app's own font. */
	label: string | null;
	/** False for a font of symbols, whose own letters nobody could read. */
	inItsOwnFont: boolean;
};

/** The person's own Khmer words where the font draws them, and otherwise the font's name. */
export function sampleOf(font: FontChoice, drawing: OpenDrawingText): FontSample {
	const { family, drawsKhmer, drawsLatin } = font;
	if (font.missing) return { text: family, label: 'Not installed', inItsOwnFont: false };
	if (drawsKhmer && (drawing.usesKhmer || !drawsLatin)) {
		const text = hasKhmer(drawing.selectedLine) ? drawing.selectedLine : EVERYDAY_KHMER;
		return { text, label: family, inItsOwnFont: true };
	}
	return {
		text: family,
		label: drawing.usesKhmer ? 'No Khmer' : null,
		inItsOwnFont: drawsLatin,
	};
}
