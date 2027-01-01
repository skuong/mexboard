import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderPagePng } from '../../export/lib/render-page';
import { buildDeck } from '../../model/deck';
import { START_POSITION } from '../../model/deck-position';
import { frame } from '../../model/testing/scene-fixtures';
import { createRemoteSlideImages } from './remote-slide-images';

vi.mock('../../export/lib/render-page', () => ({ renderPagePng: vi.fn() }));

const elements = [frame('one')];
const slidePictures = () =>
	createRemoteSlideImages(
		{
			title: 'Plan',
			elements,
			files: {},
			theme: 'light',
			viewBackgroundColor: '#ffffff',
			startFrameId: null,
		},
		buildDeck(elements),
	);

describe('slide pictures for the phone remote', () => {
	beforeEach(() => void vi.mocked(renderPagePng).mockReset());

	it('draws each position once, so going back and forth costs nothing', async () => {
		vi.mocked(renderPagePng).mockResolvedValue(new Blob(['small picture']));
		const pictureOf = slidePictures();
		const first = await pictureOf(START_POSITION);
		expect(await pictureOf(START_POSITION)).toBe(first);
		expect(renderPagePng).toHaveBeenCalledOnce();
	});

	it('leaves out a picture too heavy to send with every click', async () => {
		vi.mocked(renderPagePng).mockResolvedValue(new Blob(['x'.repeat(400_000)]));
		expect(await slidePictures()(START_POSITION)).toBeNull();
	});

	it('goes on without a picture when a slide cannot be drawn', async () => {
		vi.mocked(renderPagePng).mockRejectedValue(new Error('no canvas'));
		expect(await slidePictures()(START_POSITION)).toBeNull();
	});
});
