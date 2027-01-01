import { beforeEach, describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePickedClipsStore } from '@/features/clip-picking/stores/picked-clips-store';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';

const pickedIds = () => usePickedClipsStore.getState().pickedIds;
const checkboxes = () => page.getByRole('checkbox', { name: 'Select' });
const pasteButton = () => page.getByRole('button', { name: 'Paste Enter' });
const separatorMenu = () => page.getByRole('button', { name: /Between the clips/ });
const searchBox = () => page.getByRole('searchbox', { name: 'Search clipboard history' });

describe('picking several clips', () => {
	let history: Awaited<ReturnType<typeof openClipboardTab>>;

	beforeEach(async () => {
		history = await openClipboardTab([
			{ id: 5, content: 'Dara Sok', is_favorite: false },
			{ id: 4, content: 'Phnom Penh', is_favorite: false },
			{ id: 3, content: '012 555 0148', is_favorite: false },
			{ id: 2, content: 'Order 1042', is_favorite: false },
			{ id: 1, content: 'Call at the gate', is_favorite: false },
		]);
		await expect.poll(listedTexts).toHaveLength(5);
	});

	it('shows a checkbox on every clip once one is selected, and pastes in the picked order', async () => {
		await page.getByText('012 555 0148').hover();
		await userEvent.click(page.getByRole('button', { name: 'Select', exact: true }).nth(2));
		await expect.poll(() => checkboxes().elements().length).toBe(5);

		await userEvent.click(page.getByText('Dara Sok'));
		await expect.element(page.getByText('2 selected')).toBeVisible();
		await userEvent.click(pasteButton());

		expect(history.pastedTogether).toEqual([{ ids: [3, 5], separator: 'newLine' }]);
		expect(history.pastedIds).toEqual([]);
	});

	it('picks, pastes and stops with the keyboard alone', async () => {
		await userEvent.keyboard('jxjjx');
		expect(pickedIds()).toEqual([5, 3]);

		await userEvent.keyboard('{Enter}');
		expect(history.pastedTogether).toEqual([{ ids: [5, 3], separator: 'newLine' }]);

		await userEvent.keyboard('{Escape}');
		expect(pickedIds()).toEqual([]);
		await expect.element(checkboxes().first()).not.toBeInTheDocument();
	});

	it('picks clips on the way while Shift is held', async () => {
		await userEvent.keyboard('jj{Shift>}{ArrowDown}J{/Shift}');
		expect(pickedIds()).toEqual([4, 3, 2]);
	});

	it('starts with Ctrl+click and picks everything up to a Shift+click', async () => {
		await userEvent.click(page.getByText('Call at the gate'), { modifiers: ['Control'] });
		await userEvent.click(page.getByText('012 555 0148'), { modifiers: ['Shift'] });
		expect(pickedIds()).toEqual([1, 2, 3]);
	});

	it('keeps the picks through a search, where Shift+Enter picks', async () => {
		await userEvent.keyboard('jx');
		await userEvent.fill(searchBox(), 'Order');
		await expect.poll(listedTexts).toEqual(['Order 1042']);
		await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
		expect(pickedIds()).toEqual([5, 2]);

		await userEvent.keyboard('{Escape}');
		await expect.poll(listedTexts).toHaveLength(5);
		expect(pickedIds()).toEqual([5, 2]);
	});

	it('pastes a single picked clip as usual', async () => {
		await userEvent.keyboard('jjx{Enter}');
		expect(history.pastedIds).toEqual([4]);
		expect(history.pastedTogether).toEqual([]);
	});

	it('joins the clips with the chosen separator', async () => {
		await userEvent.keyboard('jxjx');
		await userEvent.click(separatorMenu());
		await userEvent.click(page.getByRole('menuitemradio', { name: 'Comma' }));
		await expect.element(separatorMenu()).toHaveTextContent('Comma');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();

		await userEvent.click(pasteButton());
		expect(history.pastedTogether).toEqual([{ ids: [5, 4], separator: 'comma' }]);
	});

	it('leaves the picks alone while the menu takes the keys', async () => {
		await userEvent.keyboard('jxjx');
		await userEvent.click(separatorMenu());
		await expect.element(page.getByRole('menu')).toBeVisible();
		await userEvent.keyboard('{Escape}');
		await expect.element(page.getByRole('menu')).not.toBeInTheDocument();
		expect(pickedIds()).toEqual([5, 4]);
	});

	it('lines the picks up to paste one by one', async () => {
		await userEvent.keyboard('jjxkx');
		await userEvent.click(separatorMenu());
		await userEvent.click(page.getByRole('menuitem', { name: /Paste one by one/ }));
		expect(history.linedUpIds).toEqual([4, 5]);
	});
});
