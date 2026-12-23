import { describe, expect, it } from 'vitest';
import { isCanvasPaste, mayHideAnImage } from './paste-target';

function focusedElement(tagName: string, { inDrawing = true, isContentEditable = false } = {}) {
	return {
		tagName,
		isContentEditable,
		closest: (selector: string) => (selector === '.excalidraw' && inDrawing ? {} : null),
	} as unknown as Element;
}

describe('isCanvasPaste', () => {
	it('accepts a paste while the drawing itself has focus', () => {
		expect(isCanvasPaste(focusedElement('DIV'))).toBe(true);
	});

	it('leaves pastes into text boxes alone', () => {
		expect(isCanvasPaste(focusedElement('TEXTAREA'))).toBe(false);
		expect(isCanvasPaste(focusedElement('INPUT'))).toBe(false);
		expect(isCanvasPaste(focusedElement('DIV', { isContentEditable: true }))).toBe(false);
	});

	it('leaves pastes outside the drawing alone', () => {
		expect(isCanvasPaste(focusedElement('DIV', { inDrawing: false }))).toBe(false);
		expect(isCanvasPaste(null)).toBe(false);
	});
});

describe('mayHideAnImage', () => {
	it('is true for a paste that arrived without files', () => {
		expect(mayHideAnImage({ files: { length: 0 } } as DataTransfer)).toBe(true);
	});

	it('is false when the paste already carries a file', () => {
		expect(mayHideAnImage({ files: { length: 1 } } as DataTransfer)).toBe(false);
	});

	it('is false for an event with no clipboard data', () => {
		expect(mayHideAnImage(null)).toBe(false);
	});
});
