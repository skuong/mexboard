/** Image types Excalidraw can place on the canvas, in the order a paste prefers them. */
export const PASTEABLE_IMAGE_TYPES = [
	'image/png',
	'image/jpeg',
	'image/webp',
	'image/gif',
	'image/svg+xml',
	'image/avif',
	'image/bmp',
	'image/x-icon',
	'image/jfif',
] as const;

type SystemClipboard = Pick<Clipboard, 'read'>;

const isPasteableImageType = (type: string) =>
	(PASTEABLE_IMAGE_TYPES as readonly string[]).includes(type);

function preferredImageType(types: readonly string[]) {
	return PASTEABLE_IMAGE_TYPES.find((type) => types.includes(type));
}

/** Reads the image the system clipboard holds, or null when it holds none. */
export async function readClipboardImage(
	clipboard: SystemClipboard = navigator.clipboard,
): Promise<File | null> {
	let items: ClipboardItems;
	try {
		items = await clipboard.read();
	} catch {
		return null;
	}
	for (const item of items) {
		const type = preferredImageType(item.types.filter(isPasteableImageType));
		if (!type) continue;
		try {
			const blob = await item.getType(type);
			return new File([blob], 'pasted-image', { type });
		} catch {
			// The app that copied it may have stopped offering it; try the next item.
		}
	}
	return null;
}
