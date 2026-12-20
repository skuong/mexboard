import type { ExportScene } from '@/features/presentation/export/lib/export-scene';
import { renderPagePng } from '@/features/presentation/export/lib/render-page';
import { buildWebPageDeck } from '@/features/presentation/export/web-page/build-web-page-deck';
import { lastClickIndex } from '@/features/presentation/model/deck-position';

/** Wide enough for a sharp cover in the library grid and on the stage. */
const COVER_LONG_SIDE = 1280;

/**
 * The plain copy people will see on mexboard.com: the web page export's deck
 * as JSON, notes left out unless asked for, and the chosen slide as the cover.
 */
export async function buildPublicCopy(
	scene: ExportScene,
	options: { coverSlideIndex: number; includeNotes: boolean },
) {
	const deck = await buildWebPageDeck(scene);
	const slides = deck.slides.map((slide) => ({
		...slide,
		settings: {
			...slide.settings,
			notes: options.includeNotes ? slide.settings.notes : '',
			richNotes: null,
		},
	}));
	const coverSlideIndex = Math.min(options.coverSlideIndex, scene.slides.length - 1);
	const coverSlide = scene.slides[coverSlideIndex];
	if (!coverSlide) throw new Error('Add a slide before publishing.');
	const cover = await renderPagePng(
		scene,
		{
			slide: coverSlide,
			position: { slideIndex: coverSlideIndex, clickIndex: lastClickIndex(coverSlide) },
		},
		'asShown',
		COVER_LONG_SIDE,
	);
	return { deckJson: JSON.stringify({ ...deck, slides }), cover };
}
