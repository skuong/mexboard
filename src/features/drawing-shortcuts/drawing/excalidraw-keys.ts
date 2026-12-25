type ExcalidrawKey = { key: string; code: string; ctrl?: boolean; shift?: boolean };

/**
 * Excalidraw's own keys for what its API can't do, such as undo. They are the
 * ones in its help, and a test catches one that changes in an update.
 */
export const EXCALIDRAW_KEYS = {
	undo: { key: 'z', code: 'KeyZ', ctrl: true },
	redo: { key: 'Z', code: 'KeyZ', ctrl: true, shift: true },
	delete: { key: 'Delete', code: 'Delete' },
	duplicate: { key: 'd', code: 'KeyD', ctrl: true },
	group: { key: 'g', code: 'KeyG', ctrl: true },
	writeInShape: { key: 'Enter', code: 'Enter' },
	bringForward: { key: ']', code: 'BracketRight', ctrl: true },
	sendBackward: { key: '[', code: 'BracketLeft', ctrl: true },
	keepTool: { key: 'q', code: 'KeyQ' },
	nextArrowShape: { key: 'a', code: 'KeyA' },
	lineColor: { key: 's', code: 'KeyS' },
	fillColor: { key: 'g', code: 'KeyG' },
	pickLineColor: { key: 'S', code: 'KeyS', shift: true },
	pickFillColor: { key: 'i', code: 'KeyI' },
	zoomIn: { key: '=', code: 'Equal', ctrl: true },
	zoomOut: { key: '-', code: 'Minus', ctrl: true },
	actualSize: { key: '0', code: 'Digit0', ctrl: true },
	fitDrawing: { key: '!', code: 'Digit1', shift: true },
} as const satisfies Record<string, ExcalidrawKey>;

const isMac = /Mac/.test(navigator.platform);

let isPressing = false;

/** True while a key meant for Excalidraw is on its way, so Mexboard's own shortcuts let it pass. */
export const isPressMeantForExcalidraw = () => isPressing;

/** Presses one of Excalidraw's own keys on its canvas. */
export function pressExcalidrawKey(name: keyof typeof EXCALIDRAW_KEYS) {
	const { key, code, ctrl = false, shift = false }: ExcalidrawKey = EXCALIDRAW_KEYS[name];
	const press = new KeyboardEvent('keydown', {
		key,
		code,
		shiftKey: shift,
		ctrlKey: ctrl && !isMac,
		metaKey: ctrl && isMac,
		bubbles: true,
		cancelable: true,
	});
	isPressing = true;
	try {
		document.querySelector('.excalidraw')?.dispatchEvent(press);
	} finally {
		isPressing = false;
	}
}
