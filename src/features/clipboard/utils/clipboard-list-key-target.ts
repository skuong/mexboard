/** Marks the clipboard search box, which passes the list's keys through to the list. */
export const CLIPBOARD_SEARCH_ATTRIBUTE = 'data-clipboard-search';

/** Something else owns the keyboard: an open dialog or menu, or a shortcut being recorded. */
export function isKeyboardTakenElsewhere(): boolean {
	return (
		document.querySelector(
			'[role="dialog"], [role="alertdialog"], [role="menu"], [data-recording-hotkey]',
		) !== null
	);
}

function isTextField(element: Element | null): boolean {
	if (!(element instanceof HTMLElement)) return false;
	return element.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName);
}

export function isInClipboardSearch(element: Element | null): boolean {
	return element instanceof HTMLElement && element.hasAttribute(CLIPBOARD_SEARCH_ATTRIBUTE);
}

/**
 * Whether a key press may move through the clipboard list: it comes from the
 * page itself or the clipboard search box, not another field, an input method
 * or a dialog.
 */
export function isClipboardListKey(event: KeyboardEvent): boolean {
	if (event.defaultPrevented || event.isComposing || isKeyboardTakenElsewhere()) return false;
	const target = event.target instanceof Element ? event.target : null;
	return !isTextField(target) || isInClipboardSearch(target);
}

/** Whether the user reached a button with the Tab key, so Enter belongs to that button. */
export function isButtonFocusedByKeyboard(): boolean {
	const { activeElement } = document;
	return activeElement instanceof HTMLButtonElement && activeElement.matches(':focus-visible');
}
