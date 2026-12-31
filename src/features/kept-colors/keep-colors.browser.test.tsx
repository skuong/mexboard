import { emit } from '@tauri-apps/api/event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import {
	drawOnNamedDrawing,
	FILE_NAME,
	saveStatus,
} from '@/features/drawing-window/testing/named-drawing';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { press } from '@/test/browser/draw-window';
import { drawingSettingsOf } from './lib/drawing-settings';

const canvasTheme = () => usePresentationEditorStore.getState().api?.getAppState().theme;
const windowIsDark = () => document.documentElement.classList.contains('dark');

async function turnOnKeepColors() {
	await press(page.getByTestId('main-menu-trigger'));
	await press(page.getByRole('button', { name: 'Keep colors in dark theme' }));
}

describe('keeping colors in dark theme', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('turns the window light for that drawing alone, and saves the choice with it', async () => {
		const { savedDrawings } = await drawOnNamedDrawing({ savesAutomatically: true });
		await expect.poll(saveStatus, { timeout: 4000 }).toBe('saved');
		expect(canvasTheme()).toBe('dark');

		await turnOnKeepColors();
		await expect.poll(canvasTheme).toBe('light');
		expect(windowIsDark()).toBe(false);
		await expect
			.poll(() => drawingSettingsOf(JSON.parse(savedDrawings.get(FILE_NAME) ?? '{}')), {
				timeout: 4000,
			})
			.toEqual({ keepsColors: true });

		await emit('drawing::open', null);
		await expect.poll(canvasTheme).toBe('dark');
		expect(windowIsDark()).toBe(true);

		await emit('drawing::open', FILE_NAME);
		await expect.poll(canvasTheme).toBe('light');
	});

	it('counts as an unsaved change until the drawing is saved', async () => {
		await drawOnNamedDrawing({ savesAutomatically: true });
		await expect.poll(saveStatus, { timeout: 4000 }).toBe('saved');
		await turnOnKeepColors();
		await expect.poll(saveStatus).toBe('edited');
		await expect.poll(saveStatus, { timeout: 4000 }).toBe('saved');
	});
});
