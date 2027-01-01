import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { buildDeck } from '../../model/deck';
import { type DeckPosition, START_POSITION } from '../../model/deck-position';
import { animated, frame, step } from '../../model/testing/scene-fixtures';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { sendRelayMessage } from './relay';
import { createRemoteBroadcaster } from './remote-broadcaster';

const slideImages = vi.hoisted(() => ({
	draw: vi.fn<(position: DeckPosition) => Promise<string | null>>(),
	isDrawn: vi.fn<(position: DeckPosition) => boolean>(),
}));
vi.mock('./relay', () => ({ sendRelayMessage: vi.fn() }));
vi.mock('./remote-slide-images', () => ({ createRemoteSlideImages: () => slideImages }));

const CLICK_MS = 700;
const firstClick = { slideIndex: 0, clickIndex: 1 };
const elements = [frame('one'), animated('a', 'one', step('a', { durationMs: CLICK_MS }))];

function createBroadcaster() {
	const look = { theme: 'light' as const, startFrameId: null, title: 'Plan', files: {} };
	return createRemoteBroadcaster(
		'session',
		{ ...look, elements, viewBackgroundColor: '#ffffff' },
		{
			slides: buildDeck(elements),
			layers: [],
			morphs: {},
			theme: 'light',
			background: '#ffffff',
			startPosition: START_POSITION,
		},
	);
}

function goTo(position: DeckPosition) {
	const { shared, setShared } = usePresentationSessionStore.getState();
	setShared({ ...shared, position });
}

const sentStates = () => vi.mocked(sendRelayMessage).mock.calls.map(([state]) => state);

describe('telling the phone what is on screen', () => {
	beforeEach(() => {
		vi.useFakeTimers();
		vi.mocked(sendRelayMessage).mockReset();
		goTo(START_POSITION);
		const drawn = new Set<number>();
		slideImages.isDrawn.mockReset().mockImplementation(({ clickIndex }) => drawn.has(clickIndex));
		slideImages.draw.mockReset().mockImplementation(async ({ clickIndex }) => {
			drawn.add(clickIndex);
			return `picture ${clickIndex}`;
		});
	});
	afterEach(() => void vi.useRealTimers());

	it('draws the next picture while the slide is still, so a click sends it at once', async () => {
		const { sendState } = createBroadcaster();
		await sendState();
		expect(slideImages.draw).toHaveBeenLastCalledWith(firstClick);

		goTo(firstClick);
		void sendState();
		await vi.advanceTimersByTimeAsync(0);
		expect(sentStates().at(-1)).toMatchObject({ clickIndex: 1, slideImage: 'picture 1' });
	});

	it('leaves drawing until the animations end, and sends the last picture meanwhile', async () => {
		const { sendState } = createBroadcaster();
		await sendState();
		slideImages.isDrawn.mockReturnValue(false);
		slideImages.draw.mockClear();

		goTo(firstClick);
		void sendState();
		await vi.advanceTimersByTimeAsync(CLICK_MS);
		expect(slideImages.draw).not.toHaveBeenCalled();
		expect(sentStates().at(-1)).toMatchObject({ clickIndex: 1, slideImage: 'picture 0' });

		await vi.advanceTimersByTimeAsync(CLICK_MS);
		expect(sentStates().at(-1)).toMatchObject({ clickIndex: 1, slideImage: 'picture 1' });
	});

	it('never sends a state that a newer one overtook while its picture was drawn', async () => {
		const { sendState } = createBroadcaster();
		let finishSlowPicture = (_picture: string) => {};
		const slowPicture = new Promise<string>((resolve) => {
			finishSlowPicture = resolve;
		});
		slideImages.draw.mockReturnValueOnce(slowPicture).mockResolvedValueOnce('new picture');

		const overtaken = sendState();
		await vi.advanceTimersByTimeAsync(0);
		await sendState();
		finishSlowPicture('old picture');
		await overtaken;

		expect(sentStates()).toEqual([expect.objectContaining({ slideImage: 'new picture' })]);
	});
});
