import { describe, expect, it } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import {
	press,
	pressableCanvas,
	slideCount,
	slideRail,
	slidesPanelToggle,
} from '@/test/browser/draw-window';
import {
	activeTool,
	canvasState,
	drawStroke,
	elementCount,
	openWithKeys,
} from '../testing/draw-with-keys';
import { khmerKeyDown, khmerKeyUp, pressKhmer } from '../testing/khmer-keys';

const { keyboard } = userEvent;

describe('the left-hand keys in the Draw window', () => {
	it.each([
		['d', 'freedraw'],
		['e', 'eraser'],
		['a', 'arrow'],
		['r', 'rectangle'],
		['c', 'ellipse'],
		['t', 'text'],
		['w', 'laser'],
		['{Shift>}a{/Shift}', 'line'],
		['{Shift>}r{/Shift}', 'diamond'],
		['{Shift>}s{/Shift}', 'frame'],
	])('%s picks the %s tool, and s goes back to select', async (key, tool) => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard(key);
		await expect.poll(activeTool).toBe(tool);
		await keyboard('s');
		await expect.poll(activeTool).toBe('selection');
	});

	it('undoes, redoes and deletes', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('d');
		await drawStroke();
		await expect.poll(elementCount).toBe(1);
		await keyboard('z');
		await expect.poll(elementCount).toBe(0);
		await keyboard('{Shift>}z{/Shift}');
		await expect.poll(elementCount).toBe(1);
		await keyboard('{Control>}a{/Control}x');
		await expect.poll(elementCount).toBe(0);
	});

	it('keeps the tool, sets the line width and opens the colors', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('dq');
		await expect.poll(() => canvasState().activeTool.locked).toBe(true);
		await keyboard('3');
		await expect.poll(() => canvasState().currentItemStrokeWidth).toBe(4);
		await keyboard('f');
		await expect.poll(() => canvasState().openPopup).toBe('elementStroke');
	});

	it('zooms and changes slides while Space is held, and keeps the tool', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('d{ >}e{/ }');
		await expect.poll(() => canvasState().zoom.value).toBeGreaterThan(1);
		expect(activeTool()).toBe('freedraw');
		await keyboard('{ >}c{/ }');
		await expect.poll(slideCount).toBe(1);
	});

	it('does nothing on a key without a command', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('dv45{ >}b{/ }');
		expect(activeTool()).toBe('freedraw');
	});

	it('lends a tool while its key is held', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('d{e>}');
		await new Promise((resolve) => setTimeout(resolve, 350));
		await drawStroke();
		expect(activeTool()).toBe('eraser');
		await keyboard('{/e}');
		await expect.poll(activeTool).toBe('freedraw');
	});

	it('works on the Khmer keyboard layout', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await pressKhmer({ types: 'ដ', code: 'KeyD' });
		await expect.poll(activeTool).toBe('freedraw');
		const space = { types: '\u200b', code: 'Space' };
		await khmerKeyDown(space);
		await pressKhmer({ types: 'េ', code: 'KeyE' });
		await khmerKeyUp(space);
		await expect.poll(() => canvasState().zoom.value).toBeGreaterThan(1);
		// Keys on the right half are Excalidraw's own.
		await pressKhmer({ types: 'ល', code: 'KeyL' });
		await expect.poll(activeTool).toBe('line');
	});

	it('works after a button was clicked', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await press(slidesPanelToggle());
		await press(slideRail().getByRole('button', { name: 'New slide' }));
		await expect.poll(slideCount).toBe(1);
		await keyboard('d{ >}c{/ }');
		await expect.poll(slideCount).toBe(2);
		expect(activeTool()).toBe('freedraw');
	});
});

describe('typing in the Draw window with the left-hand keys', () => {
	it('writes on the canvas without running commands', async () => {
		await openWithKeys({ preset: 'leftHand' });
		await keyboard('t');
		await userEvent.click(page.elementLocator(pressableCanvas()), {
			position: { x: 700, y: 400 },
		});
		await expect.poll(() => document.querySelector('.excalidraw-wysiwyg')).not.toBeNull();
		await keyboard('sad zebra ex');
		await keyboard('{Escape}');
		const { api } = usePresentationEditorStore.getState();
		await expect.poll(() => api?.getSceneElements()).toMatchObject([{ text: 'sad zebra ex' }]);
	});

	it("writes a slide's notes without running commands", async () => {
		await openWithKeys({ preset: 'leftHand' });
		await press(slidesPanelToggle());
		await press(slideRail().getByRole('button', { name: 'New slide' }));
		await keyboard('d');
		await press(page.getByRole('tab', { name: 'Notes' }));
		const notes = page.elementLocator(document.querySelector('[contenteditable=true]') as Element);
		await userEvent.click(notes);
		await keyboard('sad zebra ex');
		await expect.element(notes).toHaveTextContent('sad zebra ex');
		expect(activeTool()).toBe('freedraw');
		expect(usePresentationEditorStore.getState().slides).toHaveLength(1);
	});
});

describe('the standard keys in the Draw window', () => {
	it.each([
		['p', 'freedraw'],
		['7', 'freedraw'],
		['e', 'eraser'],
		['d', 'diamond'],
		['k', 'laser'],
	])("%s is still Excalidraw's own key for %s", async (key, tool) => {
		await openWithKeys({ preset: 'standard' });
		await keyboard(key);
		await expect.poll(activeTool).toBe(tool);
	});

	it('works on the Khmer keyboard layout too', async () => {
		await openWithKeys({ preset: 'standard' });
		await pressKhmer({ types: 'ផ', code: 'KeyP' });
		await expect.poll(activeTool).toBe('freedraw');
	});

	it('moves a changed key and leaves the old one empty', async () => {
		await openWithKeys({ preset: 'standard', changes: { draw: '[Digit4]' } });
		await keyboard('4');
		await expect.poll(activeTool).toBe('freedraw');
		await keyboard('ep');
		await expect.poll(activeTool).toBe('eraser');
	});
});
