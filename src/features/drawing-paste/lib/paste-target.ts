const WRITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

function isWritable(element: Element) {
	return WRITABLE_TAGS.has(element.tagName) || (element as HTMLElement).isContentEditable === true;
}

/** True when a paste lands on the drawing canvas, not in a text box or outside the drawing. */
export function isCanvasPaste(focused: Element | null) {
	if (!focused?.closest('.excalidraw')) return false;
	return !isWritable(focused);
}

/**
 * WebKitGTK, the web view Tauri uses on Linux, leaves images out of a paste
 * event's data, so any paste without a file may be hiding one.
 */
export function mayHideAnImage(contents: Pick<DataTransfer, 'files'> | null) {
	return contents !== null && contents.files.length === 0;
}
