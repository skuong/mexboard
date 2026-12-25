import { describe, expect, it } from 'vitest';
import {
	currentSlideName,
	drawStrokes,
	NARROW_WINDOW,
	openNewDrawing,
	press,
	slideCount,
	slideRail,
	slidesPanelToggle,
	WIDE_WINDOW,
} from '@/test/browser/draw-window';

describe.each([
	['a narrow window', NARROW_WINDOW],
	['a wide window', WIDE_WINDOW],
])('the slide rail in %s', (_, windowSize) => {
	it('adds the first slide to an unsaved drawing that already has strokes', async () => {
		const { screen } = await openNewDrawing(windowSize);
		drawStrokes();
		await press(slidesPanelToggle());
		await expect.element(slideRail().getByText('Slides 0')).toBeVisible();

		await press(slideRail().getByRole('button', { name: 'New slide' }));

		await expect.poll(slideCount).toBe(1);
		await expect.element(slideRail().getByText('Slide 1', { exact: true })).toBeVisible();
		await expect.poll(currentSlideName).toBe('Slide 1');
		await expect.element(screen.getByText('Build order on Slide 1')).toBeVisible();
	});

	it('switches to a slide picked on the rail while the panel is open', async () => {
		await openNewDrawing(windowSize);
		await press(slidesPanelToggle());
		const newSlide = slideRail().getByRole('button', { name: 'New slide' });
		for (const count of [1, 2, 3]) {
			await press(newSlide);
			await expect.poll(slideCount).toBe(count);
		}
		await expect.poll(currentSlideName).toBe('Slide 3');

		await press(slideRail().getByRole('button', { name: '1', exact: true }));

		await expect.poll(currentSlideName).toBe('Slide 1');
		// The slide stays picked once the camera has finished gliding to it.
		await new Promise((resolve) => setTimeout(resolve, 1000));
		expect(currentSlideName()).toBe('Slide 1');
	});
});
