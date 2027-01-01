const TEXT_FIELDS =
	'input:not([type=radio], [type=checkbox], [type=range], [type=button]), textarea, select';

export const isTyping = (target: EventTarget | null) =>
	target instanceof HTMLElement &&
	(target.isContentEditable || target.closest(TEXT_FIELDS) !== null);

export const buttonAt = (target: EventTarget | null) =>
	target instanceof Element ? target.closest<HTMLElement>('button, a') : null;

const EXCALIDRAW_DIALOGS_ALWAYS_ON_SCREEN = '.color-picker-container, .FontPicker__container';

const OPEN_LAYERS = [
	`[role=dialog]:not(${EXCALIDRAW_DIALOGS_ALWAYS_ON_SCREEN})`,
	'[role=alertdialog]',
	'[role=menu]',
	'.excalidraw .Modal',
	'.excalidraw .dropdown-menu',
	'.color-picker-content',
].join(', ');

export const isSomethingOpen = () => document.querySelector(OPEN_LAYERS) !== null;

export const isSlideGridOpen = () =>
	document.querySelector('[role=dialog][aria-label="All slides"]') !== null;
