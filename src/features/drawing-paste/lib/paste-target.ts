const WRITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isWritable(element: Element) {
	return WRITABLE_TAGS.has(element.tagName) || (element as HTMLElement).isContentEditable === true;
}

export function isCanvasPaste(focused: Element | null) {
	if (!focused?.closest('.excalidraw')) return false;
	return !isWritable(focused);
}

export function mayHideAnImage(contents: Pick<DataTransfer, 'files'> | null) {
	return contents !== null && contents.files.length === 0;
}
