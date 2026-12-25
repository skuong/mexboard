import { beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';
import type { FakeClip } from '@/test/browser/fake-clipboard-history';

const clip = (id: number, content: string, isPinned = false): FakeClip => ({
	id,
	content,
	is_favorite: isPinned,
});

const pinnedOnlyToggle = () => page.getByRole('button', { name: 'Show only pinned clips' });
const searchBox = () => page.getByRole('searchbox', { name: 'Search clipboard history' });

describe('pinned clips', () => {
	let history: Awaited<ReturnType<typeof openClipboardTab>>;

	beforeEach(async () => {
		history = await openClipboardTab([
			clip(4, 'newest note'),
			clip(3, 'older note'),
			clip(2, 'home address', true),
			clip(1, 'oldest note'),
		]);
		await expect.poll(listedTexts).toHaveLength(6);
	});

	it('lists pinned clips under the newest one', () => {
		expect(listedTexts()).toEqual([
			'newest note',
			'Pinned',
			'home address',
			'Earlier',
			'older note',
			'oldest note',
		]);
	});

	it('pins a clip with its pin button, without pasting it', async () => {
		await page.getByText('oldest note').hover();
		await userEvent.click(page.getByRole('button', { name: 'Pin', exact: true }).last());

		await expect
			.poll(listedTexts)
			.toEqual(['newest note', 'Pinned', 'home address', 'oldest note', 'Earlier', 'older note']);
		expect(history.pastedIds).toEqual([]);
	});

	it('pins and unpins the selected clip with P', async () => {
		await userEvent.keyboard('jjp');
		await expect
			.poll(listedTexts)
			.toEqual(['newest note', 'older note', 'home address', 'oldest note']);

		await userEvent.keyboard('p');
		await expect.poll(listedTexts).toHaveLength(6);
	});

	it('pins from the right-click menu', async () => {
		await userEvent.click(page.getByText('older note'), { button: 'right' });
		await userEvent.click(page.getByRole('menuitem', { name: 'Pin' }));

		await expect
			.poll(() => listedTexts().slice(1, 4))
			.toEqual(['Pinned', 'older note', 'home address']);
	});

	it('shows only pinned clips while the filter is on', async () => {
		await userEvent.click(pinnedOnlyToggle());
		await expect.poll(listedTexts).toEqual(['home address']);

		await userEvent.keyboard('{Shift>}P{/Shift}');
		await expect.poll(listedTexts).toHaveLength(6);
	});

	it('searches and pastes only pinned clips while the filter is on', async () => {
		await userEvent.click(pinnedOnlyToggle());
		await userEvent.fill(searchBox(), 'note');
		await expect.element(page.getByText('No Matches')).toBeVisible();

		await userEvent.keyboard('{Enter}');
		await userEvent.fill(searchBox(), 'home');
		await userEvent.keyboard('{Enter}');
		await expect.poll(() => history.pastedIds).toEqual([2]);
	});

	it('offers the way back when the last pinned clip is unpinned', async () => {
		await userEvent.click(pinnedOnlyToggle());
		await userEvent.click(page.getByRole('button', { name: 'Unpin' }));
		await userEvent.click(page.getByRole('button', { name: 'Show all clips' }));

		await expect
			.poll(listedTexts)
			.toEqual(['newest note', 'older note', 'home address', 'oldest note']);
	});
});
