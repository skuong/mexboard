import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import { createStageRest } from './stage-rest';

const slides = buildDeck([frame('one'), animated('a', 'one', step('a', { durationMs: 700 }))]);
const firstClick = { slideIndex: 0, clickIndex: 1 };

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it('rests only after the animations of a new click have played', async () => {
	const rested = vi.fn();
	void createStageRest(slides, START_POSITION)(firstClick).then(rested);
	await vi.advanceTimersByTimeAsync(700);
	expect(rested).not.toHaveBeenCalled();
	await vi.advanceTimersByTimeAsync(100);
	expect(rested).toHaveBeenCalledOnce();
});

it('rests at once while the presentation stays where it is', async () => {
	const stageRests = createStageRest(slides, START_POSITION);
	await stageRests(START_POSITION);
	void stageRests(firstClick);
	await vi.advanceTimersByTimeAsync(800);
	await stageRests(firstClick);
});
