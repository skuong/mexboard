import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { openNewDrawing, press, slideRail, slidesPanelToggle } from '@/test/browser/draw-window';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';

const easingField = () => page.getByRole('combobox', { name: 'Easing' });
const easingFieldWithSpringy = () => easingField().filter({ hasText: 'Springy' });
const firstSlide = () => usePresentationEditorStore.getState().slides[0];

async function openPanelOnNewSlide() {
	await openNewDrawing({ width: 1600, height: 960 });
	await press(slidesPanelToggle());
	await press(slideRail().getByRole('button', { name: 'New slide' }));
	await expect.poll(firstSlide).toBeDefined();
}

function selectShapeOnFirstSlide() {
	const { api } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	const { frameId, rect } = firstSlide();
	const [shape] = convertToExcalidrawElements([
		{ type: 'rectangle', x: rect.x + 100, y: rect.y + 100, width: 200, height: 120 },
	]);
	api.updateScene({
		elements: [{ ...shape, frameId }, ...api.getSceneElements()],
		appState: { selectedElementIds: { [shape.id]: true } },
	});
}

describe('the Easing fields', () => {
	it("change how a slide's arrival speeds up and slows down", async () => {
		await openPanelOnNewSlide();
		await expect.element(easingField()).toHaveValue('automatic');

		await userEvent.selectOptions(easingField(), 'Slows down');

		await expect.poll(() => firstSlide().settings.transitionEasing).toBe('easeOut');
	});

	it('change a shape, and offer Springy only when its effect moves or grows', async () => {
		await openPanelOnNewSlide();
		selectShapeOnFirstSlide();
		await press(page.getByRole('button', { name: 'Add animation' }));
		await expect.element(page.getByRole('button', { name: 'Rise', exact: true })).toBeVisible();
		await expect.element(easingFieldWithSpringy()).not.toBeInTheDocument();

		await press(page.getByRole('button', { name: 'Rise', exact: true }));
		await userEvent.selectOptions(easingFieldWithSpringy(), 'Springy');

		await expect.poll(() => firstSlide().clicks[1]?.steps[0]?.step.easing).toBe('spring');
	});
});
