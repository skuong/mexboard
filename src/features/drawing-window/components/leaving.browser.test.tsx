import { emit } from '@tauri-apps/api/event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { press } from '@/test/browser/draw-window';
import { drawOnNamedDrawing } from '../testing/named-drawing';

const CLOSE_WINDOW = 'plugin:window|destroy';
const LEAVE_APP = 'leave_app';
const savePrompt = () => page.getByRole('dialog', { name: 'Save drawing?' });

describe.each([
	['the desktop closes the window', 'tauri://close-requested', null, CLOSE_WINDOW],
	['Mexboard quits', 'app::leaving', 'quit', LEAVE_APP],
	['another drawing opens', 'drawing::open', 'Other.excalidraw', 'read_drawing'],
])('when %s', (_, eventName, payload, commandWhenLeft) => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('asks about unsaved changes and saves them first', async () => {
		const { calls, savedStrokes } = await drawOnNamedDrawing({ savesAutomatically: false });
		await emit(eventName, payload);
		await expect.element(savePrompt()).toBeVisible();
		await expect
			.element(page.getByText("“Notes” has changes that aren't saved yet."))
			.toBeVisible();
		expect(calls).not.toContain(commandWhenLeft);

		// Save has the focus, so Enter is enough for someone on the keyboard.
		await expect.element(savePrompt().getByRole('button', { name: 'Save' })).toHaveFocus();
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => calls).toContain(commandWhenLeft);
		expect(savedStrokes()).toBe(2);
	});

	it('stays, with the changes, when the person cancels', async () => {
		const { calls } = await drawOnNamedDrawing({ savesAutomatically: false });
		await emit(eventName, payload);
		await press(savePrompt().getByRole('button', { name: 'Cancel' }));
		await expect.element(savePrompt()).not.toBeInTheDocument();
		await expect.element(page.getByText('Unsaved changes')).toBeVisible();
		expect(calls).not.toContain(commandWhenLeft);
	});

	it('saves without asking when drawings save automatically', async () => {
		const { calls, savedStrokes } = await drawOnNamedDrawing({ savesAutomatically: true });
		await emit(eventName, payload);
		await expect.poll(() => calls).toContain(commandWhenLeft);
		expect(savedStrokes()).toBe(2);
	});
});
