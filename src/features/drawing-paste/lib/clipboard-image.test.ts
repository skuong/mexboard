import { describe, expect, it } from 'vitest';
import { readClipboardImage } from './clipboard-image';

function clipboardItem(blobs: Record<string, string>) {
	return {
		types: Object.keys(blobs),
		getType: async (type: string) => new Blob([blobs[type]], { type }),
	} as unknown as ClipboardItem;
}

const clipboardHolding = (...items: ClipboardItem[]) => ({ read: async () => items });

describe('readClipboardImage', () => {
	it('returns the PNG when the clipboard offers several image types', async () => {
		const clipboard = clipboardHolding(
			clipboardItem({ 'text/html': '<img>', 'image/jpeg': 'jpeg', 'image/png': 'png' }),
		);
		const image = await readClipboardImage(clipboard);
		expect(image?.type).toBe('image/png');
		expect(await image?.text()).toBe('png');
	});

	it('returns null when the clipboard holds only text', async () => {
		const clipboard = clipboardHolding(clipboardItem({ 'text/plain': 'hello' }));
		expect(await readClipboardImage(clipboard)).toBeNull();
	});

	it('returns null when the clipboard cannot be read', async () => {
		const clipboard = {
			read: async () => {
				throw new DOMException('Denied', 'NotAllowedError');
			},
		};
		expect(await readClipboardImage(clipboard)).toBeNull();
	});

	it('moves on to the next item when an image can no longer be fetched', async () => {
		const gone = {
			types: ['image/png'],
			getType: async () => {
				throw new DOMException('Gone', 'NotFoundError');
			},
		} as unknown as ClipboardItem;
		const clipboard = clipboardHolding(gone, clipboardItem({ 'image/webp': 'webp' }));
		expect((await readClipboardImage(clipboard))?.type).toBe('image/webp');
	});
});
