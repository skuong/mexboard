export const CLIPBOARD_SEARCH_ATTRIBUTE = 'data-clipboard-search';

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

export function isClipboardListKey(event: KeyboardEvent): boolean {
	if (event.defaultPrevented || event.isComposing || isKeyboardTakenElsewhere()) return false;
	const target = event.target instanceof Element ? event.target : null;
	return !isTextField(target) || isInClipboardSearch(target);
}

export function isButtonFocusedByKeyboard(): boolean {
	const { activeElement } = document;
	return activeElement instanceof HTMLButtonElement && activeElement.matches(':focus-visible');
}
