import { emit } from '@tauri-apps/api/event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';
import type { PageArgs } from '@/test/browser/fake-clipboard-history';

const REASON = 'database disk image is malformed';
const historyError = () => page.getByText("Couldn't Read Your History");
const olderClipsError = () => page.getByText("Couldn't read older clips.");
const tryAgain = () => page.getByRole('button', { name: 'Try again' });

let isBroken: (request: PageArgs) => boolean;
const read = vi.fn(async (request: PageArgs) => {
	if (isBroken(request)) throw REASON;
});

beforeEach(() => {
	read.mockClear();
	isBroken = () => false;
});

describe('a history that cannot be read', () => {
	const clips = [{ id: 1, content: 'only note', is_favorite: true }];

	it('says why, and reads it again on request', async () => {
		isBroken = () => true;
		await openClipboardTab(clips, read);
		await expect.element(historyError()).toBeVisible();
		await expect.element(page.getByText(REASON)).toBeVisible();
		expect(page.getByText('No Clipboard Yet').query()).toBeNull();

		isBroken = () => false;
		await tryAgain().click();
		await expect.poll(listedTexts).toEqual(['only note']);
	});

	it('says so when a search fails', async () => {
		await openClipboardTab(clips, read);
		await expect.poll(listedTexts).toEqual(['only note']);

		isBroken = () => true;
		await page.getByRole('searchbox', { name: 'Search clipboard history' }).fill('note');
		await expect.element(historyError()).toBeVisible();
		expect(page.getByText('No Matches').query()).toBeNull();
	});

	it('says so when the pinned clips fail', async () => {
		await openClipboardTab(clips, read);
		await expect.poll(listedTexts).toEqual(['only note']);

		isBroken = () => true;
		await page.getByRole('button', { name: 'Show only pinned clips' }).click();
		await expect.element(historyError()).toBeVisible();
		expect(page.getByText('No Pinned Clips').query()).toBeNull();
	});

	it('keeps the listed clips when a refresh fails', async () => {
		await openClipboardTab(clips, read);
		await expect.poll(listedTexts).toEqual(['only note']);

		isBroken = () => true;
		read.mockClear();
		await emit('clipboard::history-changed');
		await vi.waitFor(() => expect(read).toHaveBeenCalled());
		await expect.element(page.getByText('only note')).toBeVisible();
		expect(historyError().query()).toBeNull();
	});
});

describe('older clips that cannot be read', () => {
	const clips = Array.from({ length: 40 }, (_, index) => ({
		id: 40 - index,
		content: `note ${40 - index}`,
		is_favorite: false,
	}));
	const scrollToEnd = () => document.querySelector('ul')?.lastElementChild?.scrollIntoView();

	it('stops at the error, and goes on listing on request', async () => {
		isBroken = ({ offset }) => offset > 0;
		await openClipboardTab(clips, read);
		await expect.poll(listedTexts).toContain('note 26');
		scrollToEnd();
		await expect.element(olderClipsError()).toBeVisible();
		await expect.element(page.getByText(REASON)).toBeVisible();

		read.mockClear();
		await new Promise((resolve) => setTimeout(resolve, 300));
		expect(read).not.toHaveBeenCalled();

		isBroken = () => false;
		await tryAgain().click();
		await expect.poll(listedTexts).toContain('note 25');
		expect(olderClipsError().query()).toBeNull();
	});
});
