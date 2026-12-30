import type { DeckSlide } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
import { transitionCurve } from './easing-curve';
import { playMorph } from './morph-transition';
import type { StageCamera } from './stage-camera';

export type SlideTransitionRun = {
	/** Resolves when the new slide is fully in view, or when the move was replaced. */
	finished: Promise<void>;
	/** Stops the move where it is; the camera's next move takes over from there. */
	cancel: () => void;
};

type TransitionOptions = {
	world: HTMLElement;
	camera: StageCamera;
	from: DeckSlide;
	to: DeckSlide;
	morphPairs: readonly MorphPair[];
};

export function playSlideTransition({
	world,
	camera,
	from,
	to,
	morphPairs,
}: TransitionOptions): SlideTransitionRun {
	const { transition, transitionMs } = to.settings;
	const motion = { durationMs: transitionMs, curve: transitionCurve(to.settings) };
	const cameraMove = (finished: Promise<void>) => ({ finished, cancel: () => {} });
	switch (transition) {
		case 'fly':
			return cameraMove(camera.flyTo(to.rect, motion));
		case 'zoom':
			return cameraMove(camera.zoomTo(to.rect, motion));
		case 'fade':
			return cameraMove(camera.fadeTo(to.rect, motion));
		case 'morph':
			camera.jumpTo(to.rect);
			return playMorph(world, from, to, morphPairs, motion);
		case 'cut':
			camera.jumpTo(to.rect);
			return cameraMove(Promise.resolve());
	}
}
