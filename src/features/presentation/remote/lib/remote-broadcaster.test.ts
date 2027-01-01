import { expect, it, vi } from 'vitest';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { frame } from '../../model/testing/scene-fixtures';
import { sendRelayMessage } from './relay';
import { createRemoteBroadcaster } from './remote-broadcaster';

const drawPicture = vi.hoisted(() => vi.fn<() => Promise<string | null>>());
vi.mock('./relay', () => ({ sendRelayMessage: vi.fn() }));
vi.mock('./remote-slide-images', () => ({ createRemoteSlideImages: () => drawPicture }));

it('never sends a state that a newer one overtook while its picture was drawn', async () => {
	const elements = [frame('one')];
	const look = { theme: 'light' as const, startFrameId: null, title: 'Plan', files: {} };
	const { sendState } = createRemoteBroadcaster(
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
	let finishSlowPicture = (_picture: string) => {};
	const slowPicture = new Promise<string>((resolve) => {
		finishSlowPicture = resolve;
	});
	drawPicture.mockReturnValueOnce(slowPicture).mockResolvedValueOnce('new picture');

	const overtaken = sendState();
	await sendState();
	finishSlowPicture('old picture');
	await overtaken;

	expect(sendRelayMessage).toHaveBeenCalledOnce();
	expect(sendRelayMessage).toHaveBeenCalledWith(
		expect.objectContaining({ slideImage: 'new picture' }),
	);
});
