import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import {
	isUncovered,
	NARROW_WINDOW,
	openNewDrawing,
	press,
	slideCount,
	slideRail,
	slidesPanel,
	slidesPanelToggle,
	WIDE_WINDOW,
} from '@/test/browser/draw-window';

const notesFor = (slideName: string) =>
	page.getByRole('textbox', { name: `Notes for ${slideName}`, exact: true });
const notesButtonUnderSlide = () => page.getByRole('button', { name: 'Notes', exact: true });
const newSlideButton = () => slideRail().getByRole('button', { name: 'New slide' });

describe.each([
	['a narrow window', NARROW_WINDOW],
	['a wide window', WIDE_WINDOW],
])('the notes in the Presentation panel in %s', (_, windowSize) => {
	it('show together with the animations', async () => {
		await openNewDrawing(windowSize);
		await press(slidesPanelToggle());
		await press(newSlideButton());

		await expect.element(page.getByText('Build order on Slide 1')).toBeVisible();
		await expect.element(notesFor('Slide 1')).toBeVisible();
		expect(isUncovered(notesFor('Slide 1').element())).toBe(true);
	});

	it('take the cursor when Notes is pressed under a slide', async () => {
		await openNewDrawing(windowSize);
		await press(slidesPanelToggle());
		await press(newSlideButton());
		await press(slidesPanelToggle());
		await expect.element(slidesPanel()).not.toBeInTheDocument();

		await press(notesButtonUnderSlide());

		await expect.element(notesFor('Slide 1')).toHaveFocus();
		await userEvent.keyboard('Say hello');
		await expect.element(notesFor('Slide 1')).toHaveTextContent('Say hello');
	});

	it('keep what was typed on each slide while switching between them', async () => {
		await openNewDrawing(windowSize);
		await press(slidesPanelToggle());
		await press(newSlideButton());
		await press(notesFor('Slide 1'));
		await userEvent.keyboard('First');

		await press(newSlideButton());
		await expect.poll(slideCount).toBe(2);
		await press(notesFor('Slide 2'));
		await userEvent.keyboard('Second');
		await press(slideRail().getByRole('button', { name: '1', exact: true }));

		await expect.element(notesFor('Slide 1')).toHaveTextContent('First');
	});
});
