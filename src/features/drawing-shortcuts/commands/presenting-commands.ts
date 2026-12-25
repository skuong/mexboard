import { commandGroup } from './command';

/**
 * Arrows, Space, a clicker, slide numbers and Esc always work while presenting,
 * whatever the keys here are.
 */
export const PRESENTING_COMMANDS = commandGroup('presenting', 'While presenting', {
	nextStep: { label: 'Next', keyLabel: 'Next', standard: null, leftHand: '[KeyF]' },
	previousStep: { label: 'Previous', keyLabel: 'Previous', standard: null, leftHand: '[KeyS]' },
	presenterPen: { label: 'Pen', keyLabel: 'Pen', standard: 'D', leftHand: '[KeyD]' },
	presenterLaser: { label: 'Laser pointer', keyLabel: 'Laser', standard: 'L', leftHand: '[KeyW]' },
	clearInk: { label: 'Clear the pen marks', keyLabel: 'Clear', standard: 'E', leftHand: '[KeyE]' },
	undoInk: {
		label: 'Undo the last pen mark',
		keyLabel: 'Undo',
		standard: null,
		leftHand: '[KeyZ]',
	},
	closeUp: { label: 'Zoom into the slide', keyLabel: 'Zoom', standard: 'Z', leftHand: '[KeyC]' },
	overview: { label: 'All slides', keyLabel: 'All slides', standard: 'G', leftHand: '[KeyA]' },
	blackScreen: { label: 'Black screen', keyLabel: 'Black', standard: 'B', leftHand: '[KeyB]' },
	pauseTimer: {
		label: 'Pause the timer',
		keyLabel: 'Timer',
		standard: null,
		leftHand: '[KeyT]',
	},
	openPresenter: {
		label: 'Open presenter view',
		keyLabel: 'Presenter',
		standard: 'P',
		leftHand: '[KeyQ]',
	},
	showPresenterKeys: {
		label: 'Show the keys',
		keyLabel: 'Keys',
		standard: null,
		leftHand: '[Backquote]',
	},
});

export type PresentingCommandId = keyof typeof PRESENTING_COMMANDS;
