import { expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';

const emptyMessage = () => page.getByText('No Clipboard Yet');
const placeholders = () => document.querySelectorAll('[data-slot="skeleton"]');

it('shows placeholders, not an empty history, until the clips load', async () => {
	let finishLoading = () => {};
	const historyLoads = new Promise<void>((resolve) => {
		finishLoading = resolve;
	});
	const waitForHistory = vi.fn(() => historyLoads);
	await openClipboardTab([{ id: 1, content: 'only note', is_favorite: false }], waitForHistory);

	await vi.waitFor(() => expect(waitForHistory).toHaveBeenCalled());
	expect(placeholders().length).toBeGreaterThan(0);
	expect(emptyMessage().query()).toBeNull();

	finishLoading();
	await expect.poll(listedTexts).toEqual(['only note']);
	expect(placeholders()).toHaveLength(0);
});

it('says the history is empty once it loads without clips', async () => {
	await openClipboardTab([]);
	await expect.element(emptyMessage()).toBeVisible();
	expect(placeholders()).toHaveLength(0);
});

it('says why the history could not be read, and reads it again on request', async () => {
	const readHistory = vi.fn(() => Promise.resolve());
	readHistory.mockRejectedValueOnce('database disk image is malformed');
	await openClipboardTab([{ id: 1, content: 'only note', is_favorite: false }], readHistory);

	await expect.element(page.getByText("Couldn't Read Your History")).toBeVisible();
	await expect.element(page.getByText('database disk image is malformed')).toBeVisible();
	expect(emptyMessage().query()).toBeNull();

	await page.getByRole('button', { name: 'Try again' }).click();
	await expect.poll(listedTexts).toEqual(['only note']);
});
