export type SlideFont = 'hand' | 'sans' | 'display' | 'code';

type FontDetails = { excalidrawId: number; css: string; lineHeight: number };

export const SLIDE_FONTS: Record<SlideFont, FontDetails> = {
	hand: { excalidrawId: 5, css: 'Excalifont, Xiaolai, sans-serif', lineHeight: 1.25 },
	sans: { excalidrawId: 6, css: 'Nunito, sans-serif', lineHeight: 1.25 },
	display: { excalidrawId: 7, css: '"Lilita One", sans-serif', lineHeight: 1.1 },
	code: { excalidrawId: 8, css: '"Comic Shanns", monospace', lineHeight: 1.25 },
};
