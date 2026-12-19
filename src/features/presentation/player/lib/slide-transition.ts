import type { DeckSlide } from '../../model/deck';
import type { MorphPair } from '../../model/morph-pairs';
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

/** Plays the way `to` arrives from the slide shown before it. */
export function playSlideTransition({
	world,
	camera,
	from,
	to,
	morphPairs,
}: TransitionOptions): SlideTransitionRun {
	const { transition, transitionMs } = to.settings;
	const cameraMove = (finished: Promise<void>) => ({ finished, cancel: () => {} });
	switch (transition) {
		case 'fly':
			return cameraMove(camera.flyTo(to.rect, transitionMs));
		case 'zoom':
			return cameraMove(camera.zoomTo(to.rect, transitionMs));
		case 'fade':
			return cameraMove(camera.fadeTo(to.rect, transitionMs));
		case 'morph':
			camera.jumpTo(to.rect);
			return playMorph(world, from, to, morphPairs, transitionMs);
		case 'cut':
			camera.jumpTo(to.rect);
			return cameraMove(Promise.resolve());
	}
}
