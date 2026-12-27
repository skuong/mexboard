import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { DeckSlide } from '../../model/deck';
import {
	type DeckPosition,
	isSamePosition,
	lastClickIndex,
	nextPosition,
} from '../../model/deck-position';
import { stepLabel } from '../../model/element-label';
import { elapsedMs, isSameTimer } from '../../model/presentation-timer';
import type { SharedPresentationState } from '../../present/lib/presentation-events';
import type { PresentationStateMessage } from '../model/remote-messages';

type ShownOnPhone = Pick<SharedPresentationState, 'position' | 'timer'>;

type RemoteStateInput = {
	sessionId: string;
	title: string;
	slides: readonly DeckSlide[];
	elements: readonly ExcalidrawElement[];
	shared: ShownOnPhone;
	slideImage: string | null;
	now: number;
};

export function buildRemoteState(input: RemoteStateInput): PresentationStateMessage {
	const { slides, shared } = input;
	const slide = slides[shared.position.slideIndex];
	return {
		kind: 'presentation-state',
		sessionId: input.sessionId,
		title: input.title,
		slideIndex: shared.position.slideIndex,
		slideCount: slides.length,
		clickIndex: shared.position.clickIndex,
		clickCount: slide ? lastClickIndex(slide) : 0,
		nextLabel: nextLabel(slides, input.elements, shared.position),
		notes: slide?.settings.notes ?? '',
		timer: {
			elapsedMs: elapsedMs(shared.timer, input.now),
			paused: shared.timer.pausedAt !== null,
		},
		slideImage: input.slideImage,
	};
}

export function looksSameOnPhone(a: ShownOnPhone, b: ShownOnPhone): boolean {
	return isSamePosition(a.position, b.position) && isSameTimer(a.timer, b.timer);
}

/** The next click's first step, such as "Laptop rises", or the next slide's name. */
function nextLabel(
	slides: readonly DeckSlide[],
	elements: readonly ExcalidrawElement[],
	position: DeckPosition,
): string | null {
	const next = nextPosition(slides, position);
	if (isSamePosition(next, position)) return null;
	const slide = slides[next.slideIndex];
	if (!slide) return null;
	if (next.slideIndex !== position.slideIndex) return slide.name;

	const firstStep = slide.clicks[next.clickIndex]?.steps[0];
	if (!firstStep) return `Click ${next.clickIndex}`;
	const ids = new Set(firstStep.elementIds);
	return stepLabel(elements.filter((element) => ids.has(element.id)));
}
