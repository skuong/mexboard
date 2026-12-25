import { describe, expect, it } from 'vitest';
import { DRAWING_UI_OPTIONS } from './drawing-ui-options';

/** Excalidraw's own rule: a sidebar docks only while the canvas is wider than the breakpoint. */
const panelDocksAt = (canvasWidth: number) =>
	canvasWidth > DRAWING_UI_OPTIONS.dockedSidebarBreakpoint;

describe('DRAWING_UI_OPTIONS', () => {
	it('docks the slides panel in a narrow window, so New slide is not a press outside it', () => {
		expect(panelDocksAt(700)).toBe(true);
	});

	it('docks the slides panel in a wide window', () => {
		expect(panelDocksAt(1600)).toBe(true);
	});
});
