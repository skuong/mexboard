import { expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { listedTexts, openClipboardTab } from '@/test/browser/clipboard-window';

const longText = 'a long note that wraps over several lines in a narrow window '.repeat(4).trim();

const clipTextSize = () => {
	const { width, height } = page.getByText(longText).element().getBoundingClientRect();
	return { width, height };
};

it.each(['{ArrowDown}', 'j'])('keeps the size of a clip when %s selects it', async (moveKey) => {
	await openClipboardTab([{ id: 1, content: longText, is_favorite: false }]);
	await expect.poll(listedTexts).toEqual([longText]);
	const sizeBeforeSelecting = clipTextSize();

	await userEvent.keyboard(moveKey);

	await expect.poll(() => document.querySelector('[data-selected]')).not.toBeNull();
	expect(clipTextSize()).toEqual(sizeBeforeSelecting);
});
