import { commandGroup } from './command';

const view = commandGroup('drawing', 'View', {
	zoomIn: { label: 'Zoom in', keyLabel: 'Zoom in', standard: 'Mod+=', leftHand: 'Space+[KeyE]' },
	zoomOut: { label: 'Zoom out', keyLabel: 'Zoom out', standard: 'Mod+-', leftHand: 'Space+[KeyD]' },
	fitDrawing: {
		label: 'See the whole drawing',
		keyLabel: 'See all',
		standard: 'Shift+[Digit1]',
		leftHand: 'Space+[KeyW]',
	},
	fitSlide: {
		label: 'Fit this slide',
		keyLabel: 'Fit slide',
		standard: null,
		leftHand: 'Space+[KeyG]',
	},
	actualSize: {
		label: 'Zoom to 100%',
		keyLabel: '100%',
		standard: 'Mod+0',
		leftHand: 'Space+[KeyR]',
	},
	showKeys: {
		label: 'Show the keys',
		keyLabel: 'Keys',
		standard: null,
		leftHand: '[Backquote]',
	},
});

const slides = commandGroup('drawing', 'Slides', {
	previousSlide: {
		label: 'Previous slide',
		keyLabel: '\u2190 Slide',
		standard: null,
		leftHand: 'Space+[KeyS]',
	},
	nextSlide: {
		label: 'Next slide',
		keyLabel: 'Slide \u2192',
		standard: null,
		leftHand: 'Space+[KeyF]',
	},
	newSlide: { label: 'New slide', keyLabel: 'New slide', standard: null, leftHand: 'Space+[KeyC]' },
	allSlides: {
		label: 'All slides',
		keyLabel: 'All slides',
		standard: null,
		leftHand: 'Space+[KeyA]',
	},
	animatePanel: {
		label: 'Animations and notes panel',
		keyLabel: 'Panel',
		standard: null,
		leftHand: 'Space+[KeyQ]',
	},
	previewSlide: {
		label: 'Preview this slide',
		keyLabel: 'Preview',
		standard: null,
		leftHand: 'Space+[KeyV]',
	},
	present: { label: 'Present from the start', keyLabel: 'Present', standard: 'F5', leftHand: 'F5' },
	presentHere: {
		label: 'Present from this slide',
		keyLabel: 'From here',
		standard: 'Shift+F5',
		leftHand: 'Shift+F5',
	},
	rehearse: { label: 'Rehearse', keyLabel: 'Rehearse', standard: 'Alt+F5', leftHand: 'Alt+F5' },
});

export const MOVING_COMMANDS = { ...view, ...slides };
