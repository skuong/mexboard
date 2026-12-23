/** WebKitGTK can return these from getData even when it leaves them out of the type list. */
const TEXT_TYPES = ['text/plain', 'text/html', 'text/uri-list'];

const replayedPastes = new WeakSet<Event>();

/** Copies the text parts of a paste, which can't be read once the event is over. */
export function readPastedText(
	contents: Pick<DataTransfer, 'types' | 'getData'> | null,
): Record<string, string> {
	if (!contents) return {};
	const types = new Set([...TEXT_TYPES, ...contents.types.filter((type) => type !== 'Files')]);
	const text: Record<string, string> = {};
	for (const type of types) {
		const value = contents.getData(type);
		if (value) text[type] = value;
	}
	return text;
}

/** A paste event carrying the original text and, when found, the clipboard's image. */
export function createReplayedPaste(text: Record<string, string>, image: File | null) {
	const contents = new DataTransfer();
	for (const [type, value] of Object.entries(text)) contents.setData(type, value);
	if (image) contents.items.add(image);
	const event = new ClipboardEvent('paste', { clipboardData: contents, bubbles: true });
	replayedPastes.add(event);
	return event;
}

export const isReplayedPaste = (event: Event) => replayedPastes.has(event);
