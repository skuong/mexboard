import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DeckSlide } from '@/features/presentation/model/deck';
import { DrawingJobFailure } from './job-failure';
import { readOutlinePart } from './outline/outline-part';

/** A slide named by its number in deck order, its outline key, or its name. */
export function findSlide(
	deck: readonly DeckSlide[],
	elements: readonly ExcalidrawElement[],
	which: string,
): DeckSlide {
	const wanted = which.trim();
	const slide = /^\d+$/.test(wanted)
		? deck[Number(wanted) - 1]
		: (deck.find((candidate) => outlineKey(candidate, elements) === wanted) ??
			onlyMatch(
				deck.filter((candidate) => sameName(candidate.name, wanted)),
				wanted,
			));
	if (slide) return slide;
	throw new DrawingJobFailure(
		'slideNotFound',
		`No slide is numbered, keyed or named "${wanted}". The drawing has ${deck.length === 1 ? '1 slide' : `${deck.length} slides`}.`,
		'Read the drawing with `mxb drawing show` or get_drawing to see its slides.',
	);
}

function outlineKey(slide: DeckSlide, elements: readonly ExcalidrawElement[]) {
	const frame = elements.find((element) => element.id === slide.frameId);
	return frame ? readOutlinePart(frame)?.slideKey : undefined;
}

function sameName(name: string, wanted: string) {
	return name.localeCompare(wanted, undefined, { sensitivity: 'accent' }) === 0;
}

function onlyMatch(matches: DeckSlide[], wanted: string) {
	if (matches.length <= 1) return matches[0];
	throw new DrawingJobFailure(
		'slideNotFound',
		`${matches.length} slides are named "${wanted}".`,
		'Name the slide by its number instead.',
	);
}
