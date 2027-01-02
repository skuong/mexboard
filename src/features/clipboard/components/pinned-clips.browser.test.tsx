import { beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';
import type { FakeClip } from '@/test/browser/fake-clipboard-history';

const clip = (id: number, content: string, isPinned = false): FakeClip => ({
	id,
	content,
	is_favorite: isPinned,
});

const WHOLE_HISTORY = ['newest note', 'older note', 'home address', 'oldest note'];

const CLIP_CARD = '[data-slot="context-menu-trigger"]';

const cardOf = (text: string) =>
	page.elementLocator(page.getByText(text).element().closest(CLIP_CARD) as HTMLElement);
const textsIn = (cardSelector: string) =>
	Array.from(document.querySelectorAll(`${cardSelector} pre`), (element) => element.textContent);
const pinnedTexts = () => textsIn(`${CLIP_CARD}:has([aria-label="Unpin"])`);
const selectedTexts = () => textsIn(`${CLIP_CARD}[data-selected]`);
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
		await expect.poll(listedTexts).toEqual(WHOLE_HISTORY);
	});

	it('marks a pinned clip without moving it up the list', async () => {
		const pinnedCard = cardOf('home address');
		await expect.element(pinnedCard.getByRole('button', { name: 'Unpin' })).toBeVisible();
		expect(listedTexts()).toEqual(WHOLE_HISTORY);
	});

	it('pins a clip with its pin button, without pasting or moving it', async () => {
		await page.getByText('oldest note').hover();
		await userEvent.click(cardOf('oldest note').getByRole('button', { name: 'Pin', exact: true }));

		await expect.poll(pinnedTexts).toEqual(['home address', 'oldest note']);
		expect(listedTexts()).toEqual(WHOLE_HISTORY);
		expect(history.pastedIds).toEqual([]);
	});

	it('pins and unpins the selected clip with P, and keeps it selected in its place', async () => {
		await userEvent.keyboard('jjp');
		await expect.poll(pinnedTexts).toEqual(['older note', 'home address']);
		expect(listedTexts()).toEqual(WHOLE_HISTORY);
		expect(selectedTexts()).toEqual(['older note']);

		await userEvent.keyboard('p');
		await expect.poll(pinnedTexts).toEqual(['home address']);
		expect(selectedTexts()).toEqual(['older note']);
	});

	it('pins from the right-click menu', async () => {
		await userEvent.click(page.getByText('older note'), { button: 'right' });
		await userEvent.click(page.getByRole('menuitem', { name: 'Pin' }));

		await expect.poll(pinnedTexts).toEqual(['older note', 'home address']);
	});

	it('switches between pinned clips and the whole history with the pin icon', async () => {
		await userEvent.click(pinnedOnlyToggle());
		await expect.poll(listedTexts).toEqual(['home address']);

		await userEvent.click(pinnedOnlyToggle());
		await expect.poll(listedTexts).toEqual(WHOLE_HISTORY);
	});

	it('switches between pinned clips and the whole history with Shift+P', async () => {
		await userEvent.keyboard('{Shift>}P{/Shift}');
		await expect.poll(listedTexts).toEqual(['home address']);

		await userEvent.keyboard('{Shift>}P{/Shift}');
		await expect.poll(listedTexts).toEqual(WHOLE_HISTORY);
	});

	it('pastes by number in the order of the list', async () => {
		await userEvent.keyboard('{Control>}3{/Control}');
		await expect.poll(() => history.pastedIds).toEqual([2]);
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

		await expect.poll(listedTexts).toEqual(WHOLE_HISTORY);
	});
});
