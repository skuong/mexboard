import { type RefObject, useLayoutEffect, useMemo } from 'react';
import type { DeckSlide } from '../../model/deck';
import type { DeckPosition } from '../../model/deck-position';
import type { MorphPlans } from '../../model/morph-pairs';
import type { StageCamera } from '../lib/stage-camera';
import { createStagePlayback } from '../lib/stage-playback';

type StagePlaybackOptions = {
	world: RefObject<HTMLDivElement | null>;
	camera: StageCamera;
	slides: readonly DeckSlide[];
	morphs: MorphPlans;
	position: DeckPosition;
	/** False shows each position as it ends, with no motion, as in a preview. */
	animated: boolean;
};

/** Moves a React-rendered stage whenever its position changes. */
export function useStagePlayback({
	world,
	camera,
	slides,
	morphs,
	position,
	animated,
}: StagePlaybackOptions) {
	const playback = useMemo(
		() => createStagePlayback(() => world.current, camera, slides, morphs),
		[world, camera, slides, morphs],
	);
	const { slideIndex, clickIndex } = position;

	useLayoutEffect(() => {
		playback.moveTo({ slideIndex, clickIndex }, animated);
	}, [playback, slideIndex, clickIndex, animated]);
}
