import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openNewDrawing, WIDE_WINDOW } from '@/test/browser/draw-window';
import { fontIdOf } from '../lib/font-id';
import { withFontNames } from '../lib/saved-fonts';

const KANTUMRUY = fontIdOf('Kantumruy Pro');
const EXCALIFONT = 5;

function canvasApi() {
	const { api } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	return api;
}

const drawnTexts = () =>
	canvasApi()
		.getSceneElements()
		.filter((element) => element.type === 'text');
const drawnFont = () => drawnTexts()[0].fontFamily;

async function selectText(text: string) {
	await openNewDrawing(WIDE_WINDOW);
	const elements = convertToExcalidrawElements([{ type: 'text', x: 600, y: 300, text }]);
	canvasApi().updateScene({
		elements,
		appState: { selectedElementIds: { [elements[0].id]: true } },
	});
}

const openFontMenu = () => userEvent.click(page.getByTestId('font-family-show-fonts'));
const fontRow = (name: string) => page.getByRole('option', { name });

describe('the font menu', () => {
	it('draws the text in the installed font someone picks, and saves its name', async () => {
		await selectText('ផែនការ');
		await openFontMenu();
		await userEvent.keyboard('kantum');
		await expect.poll(drawnFont).toBe(KANTUMRUY);
		await userEvent.keyboard('{Enter}');

		await expect.element(page.getByPlaceholder('Search fonts')).not.toBeInTheDocument();
		expect(drawnFont()).toBe(KANTUMRUY);
		const [saved] = withFontNames(drawnTexts() as ExcalidrawElement[]);
		expect(saved.customData?.mexboardFont).toMatchObject({ family: 'Kantumruy Pro' });
	});

	it("puts the text's own font back when someone only looks", async () => {
		await selectText('ផែនការ');
		await openFontMenu();
		await userEvent.keyboard('kantum');
		await expect.poll(drawnFont).toBe(KANTUMRUY);
		await userEvent.keyboard('{Escape}');
		await expect.poll(drawnFont).toBe(EXCALIFONT);
	});

	it('lists Khmer fonts first for Khmer text, and every font for other text', async () => {
		await selectText('ផែនការ');
		await openFontMenu();
		await expect.element(fontRow('Kantumruy Pro')).toBeVisible();
		await expect.element(fontRow('Arimo')).not.toBeInTheDocument();
		await userEvent.click(page.getByRole('button', { name: 'All fonts' }));
		await expect.element(fontRow('Arimo')).toBeInTheDocument();
	});
});

it('breaks Khmer in a box between words', async () => {
	await openNewDrawing(WIDE_WINDOW);
	const [, label] = convertToExcalidrawElements([
		{
			type: 'rectangle',
			x: 0,
			y: 0,
			width: 160,
			height: 200,
			label: { text: 'ខ្ញុំចង់បង្ហាញផែនការ' },
		},
	]);
	const lines = label.type === 'text' ? label.text.split('\n') : [];
	expect(lines.length).toBeGreaterThan(1);
	const lineEnds = ['ខ្ញុំ', 'ចង់', 'បង្ហាញ', 'ផែនការ'];
	for (const line of lines) expect(lineEnds.some((word) => line.endsWith(word))).toBe(true);
});
