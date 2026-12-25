import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { element, frame } from '../../model/testing/scene-fixtures';
import { focusSlide } from './focus-slide';

function fakeApi() {
	const slide = frame('slide', { x: 0, y: 0 });
	return {
		slide,
		getSceneElements: () => [slide, element('box', { frameId: 'slide' })],
		getAppState: () => ({ width: 1280 }),
		updateScene: vi.fn(),
		scrollToContent: vi.fn(),
	};
}

/** Excalidraw's bar above the canvas ending 60 px down and its sidebar docked 304 px wide on the right. */
const PANELS: Record<string, { getBoundingClientRect: () => Partial<DOMRect> }> = {
	'.excalidraw .App-menu_top': { getBoundingClientRect: () => ({ bottom: 60 }) },
	'.excalidraw .sidebar': { getBoundingClientRect: () => ({ left: 976 }) },
};

const asApi = (api: ReturnType<typeof fakeApi>) => api as unknown as ExcalidrawImperativeAPI;

describe('focusSlide', () => {
	beforeEach(() => {
		vi.stubGlobal('requestAnimationFrame', (run: () => void) => run());
		vi.stubGlobal('document', { querySelector: (selector: string) => PANELS[selector] ?? null });
	});
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('clears the selection rather than selecting the frame', () => {
		const api = fakeApi();
		focusSlide(asApi(api), 'slide');
		expect(api.updateScene).toHaveBeenCalledWith({ appState: { selectedElementIds: {} } });
	});

	it('fits the frame inside the canvas the panels leave free, above the footer buttons', () => {
		const api = fakeApi();
		focusSlide(asApi(api), 'slide');
		const [target, options] = api.scrollToContent.mock.calls[0];
		expect(target).toBe(api.slide);
		expect(options).toMatchObject({
			fitToViewport: true,
			animate: true,
			canvasOffsets: { top: 76, right: 320, left: 16, bottom: 72 },
		});
	});

	it('does nothing for a frame that is not on the canvas', () => {
		const api = fakeApi();
		focusSlide(asApi(api), 'gone');
		expect(api.updateScene).not.toHaveBeenCalled();
		expect(api.scrollToContent).not.toHaveBeenCalled();
	});
});
