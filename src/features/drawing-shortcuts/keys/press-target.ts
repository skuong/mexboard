const TEXT_FIELDS =
	'input:not([type=radio], [type=checkbox], [type=range], [type=button]), textarea, select';

/** Text boxes, the notes editor and text being written on the canvas keep every key. */
export const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || target.closest(TEXT_FIELDS) !== null);

/** The button or link a press landed on, or null. */
export const buttonAt = (target: EventTarget | null) =>
	target instanceof Element ? target.closest<HTMLElement>('button, a') : null;

const OPEN_LAYERS = [
	// Excalidraw calls its color and font buttons dialogs, though they are always on screen.
	'[role=dialog]:not(.color-picker-container, .FontPicker__container)',
	'[role=alertdialog]',
	'[role=menu]',
	'.excalidraw .Modal',
	'.excalidraw .dropdown-menu',
	'.color-picker-content',
].join(', ');

/** A dialog, a menu or the color picker has the keys to itself. */
export const isSomethingOpen = () => document.querySelector(OPEN_LAYERS) !== null;

/** The grid of all slides, which the key that opened it closes too. */
export const isSlideGridOpen = () =>
	document.querySelector('[role=dialog][aria-label="All slides"]') !== null;
