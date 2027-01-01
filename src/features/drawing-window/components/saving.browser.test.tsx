import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { drawOnNamedDrawing, saveStatus } from '../testing/named-drawing';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('saving a named drawing', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('leaves changes unsaved until Ctrl+S, and says so', async () => {
		const { savedStrokes } = await drawOnNamedDrawing({ savesAutomatically: false });
		await expect.element(page.getByText('Unsaved changes')).toBeVisible();

		await wait(2000);
		expect(savedStrokes()).toBe(0);

		await userEvent.keyboard('{Control>}s{/Control}');
		await expect.poll(savedStrokes).toBe(2);
		await expect.poll(saveStatus).toBe('saved');
	});

	it('redraws the preview once the window is left, not while drawing', async () => {
		const { savedStrokes, preview } = await drawOnNamedDrawing({ savesAutomatically: false });
		await userEvent.keyboard('{Control>}s{/Control}');
		await expect.poll(savedStrokes).toBe(2);
		expect(preview()).toBeNull();

		window.dispatchEvent(new Event('blur'));
		await expect.poll(preview).toBeTypeOf('string');
	});

	it('keeps unsaved changes unsaved when the window is left', async () => {
		const { savedStrokes } = await drawOnNamedDrawing({ savesAutomatically: false });
		window.dispatchEvent(new Event('blur'));
		await wait(500);
		expect(savedStrokes()).toBe(0);
		expect(saveStatus()).toBe('edited');
	});

	it('saves on its own when that is turned on', async () => {
		const { savedStrokes } = await drawOnNamedDrawing({ savesAutomatically: true });
		await expect.poll(savedStrokes, { timeout: 4000 }).toBe(2);
		await expect.poll(saveStatus).toBe('saved');
	});
});
