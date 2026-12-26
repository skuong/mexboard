import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ExportScene } from '@/features/presentation/export/lib/export-scene';
import { renderFinishedSlidePng } from '@/features/presentation/export/lib/render-finished-slide';
import { MAX_FIRST_SLIDE_BYTES, slidesShownInInvite } from './slides-shown-in-invite';

vi.mock('@/features/presentation/export/lib/render-finished-slide', () => ({
	renderFinishedSlidePng: vi.fn(),
}));

const renderSlide = vi.mocked(renderFinishedSlidePng);
const pictureOf = (byteCount: number) => new Blob([new Uint8Array(byteCount)]);
const sceneWith = (slideCount: number) =>
	({ title: 'Ocean currents', slides: Array(slideCount).fill({}) }) as unknown as ExportScene;

describe('slidesShownInInvite', () => {
	beforeEach(() => renderSlide.mockReset());

	it('shows the title, the slide count and the first slide', async () => {
		renderSlide.mockResolvedValue(new Blob(['png']));
		expect(await slidesShownInInvite(sceneWith(12))).toEqual({
			title: 'Ocean currents',
			slideCount: 12,
			firstSlide: btoa('png'),
		});
	});

	it('draws a heavy slide smaller until it fits', async () => {
		renderSlide
			.mockResolvedValueOnce(pictureOf(MAX_FIRST_SLIDE_BYTES + 1))
			.mockResolvedValueOnce(pictureOf(3));
		expect((await slidesShownInInvite(sceneWith(1)))?.firstSlide).toBe('AAAA');
		expect(renderSlide.mock.calls.map(([, , longSide]) => longSide)).toEqual([960, 720]);
	});

	it('leaves the picture out when no size fits', async () => {
		renderSlide.mockResolvedValue(pictureOf(MAX_FIRST_SLIDE_BYTES + 1));
		expect(await slidesShownInInvite(sceneWith(2))).toMatchObject({ firstSlide: null });
	});

	it('shows nothing of a drawing without slides', async () => {
		expect(await slidesShownInInvite(sceneWith(0))).toBeNull();
	});
});
