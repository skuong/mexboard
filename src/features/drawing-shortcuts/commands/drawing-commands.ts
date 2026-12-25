import { commandGroup } from './command';

const tools = commandGroup('drawing', 'Tools', {
	draw: { label: 'Draw', keyLabel: 'Draw', standard: 'P', leftHand: '[KeyD]' },
	select: { label: 'Select', keyLabel: 'Select', standard: 'V', leftHand: '[KeyS]' },
	eraser: { label: 'Eraser', keyLabel: 'Eraser', standard: 'E', leftHand: '[KeyE]' },
	arrow: { label: 'Arrow', keyLabel: 'Arrow', standard: 'A', leftHand: '[KeyA]' },
	line: { label: 'Line', keyLabel: 'Line', standard: 'L', leftHand: 'Shift+[KeyA]' },
	rectangle: {
		label: 'Rectangle',
		keyLabel: 'Box',
		standard: 'R',
		leftHand: '[KeyR]',
	},
	diamond: {
		label: 'Diamond',
		keyLabel: 'Diamond',
		standard: 'D',
		leftHand: 'Shift+[KeyR]',
	},
	ellipse: { label: 'Ellipse', keyLabel: 'Circle', standard: 'O', leftHand: '[KeyC]' },
	text: { label: 'Text', keyLabel: 'Text', standard: 'T', leftHand: '[KeyT]' },
	laser: { label: 'Laser pointer', keyLabel: 'Laser', standard: 'K', leftHand: '[KeyW]' },
	frame: {
		label: 'Draw a slide',
		keyLabel: 'Slide',
		standard: 'F',
		leftHand: 'Shift+[KeyS]',
	},
	keepTool: {
		label: 'Keep the tool after drawing',
		keyLabel: 'Keep',
		standard: 'Q',
		leftHand: '[KeyQ]',
	},
});

const editing = commandGroup('drawing', 'Fix and arrange', {
	undo: { label: 'Undo', keyLabel: 'Undo', standard: 'Mod+Z', leftHand: '[KeyZ]' },
	redo: { label: 'Redo', keyLabel: 'Redo', standard: 'Mod+Shift+Z', leftHand: 'Shift+[KeyZ]' },
	delete: { label: 'Delete', keyLabel: 'Delete', standard: 'Delete', leftHand: '[KeyX]' },
	duplicate: { label: 'Duplicate', keyLabel: 'Copy', standard: 'Mod+D', leftHand: 'Mod+[KeyD]' },
	writeInShape: {
		label: 'Write in the selected shape',
		keyLabel: 'Write in',
		standard: 'Enter',
		leftHand: 'Shift+[KeyT]',
	},
	bringForward: {
		label: 'Bring forward',
		keyLabel: 'Forward',
		standard: 'Mod+]',
		leftHand: '[KeyB]',
	},
	sendBackward: {
		label: 'Send backward',
		keyLabel: 'Back',
		standard: 'Mod+[',
		leftHand: 'Shift+[KeyB]',
	},
	group: { label: 'Group', keyLabel: 'Group', standard: 'Mod+G', leftHand: 'Mod+[KeyG]' },
});

const colors = commandGroup('drawing', 'Color and line', {
	lineColor: { label: 'Line color', keyLabel: 'Line color', standard: 'S', leftHand: '[KeyF]' },
	fillColor: { label: 'Fill color', keyLabel: 'Fill color', standard: 'G', leftHand: '[KeyG]' },
	pickLineColor: {
		label: 'Pick a line color from the canvas',
		keyLabel: 'Pick line',
		standard: 'Shift+S',
		leftHand: 'Shift+[KeyF]',
	},
	pickFillColor: {
		label: 'Pick a fill color from the canvas',
		keyLabel: 'Pick fill',
		standard: 'I',
		leftHand: 'Shift+[KeyG]',
	},
	thinLine: { label: 'Thin line', keyLabel: 'Thin', standard: null, leftHand: '[Digit1]' },
	mediumLine: { label: 'Medium line', keyLabel: 'Medium', standard: null, leftHand: '[Digit2]' },
	thickLine: { label: 'Thick line', keyLabel: 'Thick', standard: null, leftHand: '[Digit3]' },
});

export const DRAWING_COMMANDS = { ...tools, ...editing, ...colors };
