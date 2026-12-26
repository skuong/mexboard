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
