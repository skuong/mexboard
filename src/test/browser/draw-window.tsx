import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { QueryClientProvider } from '@tanstack/react-query';
import { expect } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { TooltipProvider } from '@/components/ui/tooltip';
import { DrawingWindow } from '@/features/drawing-window/components/drawing-window';
import { useDrawingWindowStore } from '@/features/drawing-window/stores/drawing-window-store';
import { AppThemeProvider } from '@/features/kept-colors/components/app-theme-provider';
import { useKeptColorsStore } from '@/features/kept-colors/stores/kept-colors-store';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { createQueryClient } from '@/lib/query-client';
import { installFakeTauri } from './fake-tauri';

/** Window sizes the slide bugs showed up at: the narrow one docks nothing by Excalidraw's default. */
export const NARROW_WINDOW = { width: 1200, height: 700 } as const;
export const WIDE_WINDOW = { width: 1600, height: 960 } as const;

/** Long enough for React to redraw between pressing and letting go, as a hand does. */
const PRESS_MS = 150;

/** Opens the Draw window on a new, unnamed drawing and skips its start card. */
export async function openNewDrawing(
	size: { width: number; height: number },
	savedSettings: Record<string, unknown> = {},
) {
	await page.viewport(size.width, size.height);
	usePresentationEditorStore.setState(usePresentationEditorStore.getInitialState(), true);
	useDrawingWindowStore.setState(useDrawingWindowStore.getInitialState(), true);
	useKeptColorsStore.setState(useKeptColorsStore.getInitialState(), true);
	const fakeTauri = installFakeTauri(savedSettings);
	const screen = await render(
		<QueryClientProvider client={createQueryClient()}>
			<AppThemeProvider defaultTheme="dark">
				<TooltipProvider>
					<DrawingWindow />
				</TooltipProvider>
			</AppThemeProvider>
		</QueryClientProvider>,
	);
	await userEvent.click(screen.getByRole('button', { name: 'Skip' }));
	await expect.poll(() => usePresentationEditorStore.getState().api).not.toBeNull();
	return { screen, ...fakeTauri };
}

const line = (x: number, y: number, width: number, height: number) =>
	({
		type: 'line',
		x,
		y,
		points: [
			[0, 0],
			[width, height],
		],
	}) as const;

export function drawStrokes() {
	const { api } = usePresentationEditorStore.getState();
	if (!api) throw new Error('The canvas is not ready');
	const strokes = convertToExcalidrawElements([line(100, 80, 120, 160), line(40, 260, 180, -90)]);
	api.updateScene({ elements: [...api.getSceneElements(), ...strokes] });
	api.setActiveTool({ type: 'freedraw' });
}

/** Presses and lets go of an element the way a person does, with time in between. */
export const press = (element: Parameters<typeof userEvent.click>[0]) =>
	userEvent.click(element, { delay: PRESS_MS });

/** The canvas layer that takes presses, over the one Excalidraw draws the shapes on. */
export function pressableCanvas() {
	const canvas = document.querySelector('.excalidraw canvas.interactive');
	if (!canvas) throw new Error('The canvas is not on the page');
	return canvas;
}

/**
 * Whether the middle of the element is on screen with nothing laid over it. A
 * disabled button lets presses through to its parent, so that counts as well.
 */
export function isUncovered(element: Element) {
	const box = element.getBoundingClientRect();
	const onTop = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
	return onTop !== null && (element.contains(onTop) || onTop.contains(element));
}

export const slideRail = () => page.getByRole('complementary', { name: 'Slides' });
export const slidesPanelToggle = () => page.getByTitle('Slides and animations');
export const slidesPanel = () => page.getByText('Presentation', { exact: true });
export const slideCount = () => usePresentationEditorStore.getState().slides.length;
export const currentSlideName = () => {
	const { slides, currentSlideId } = usePresentationEditorStore.getState();
	return slides.find((slide) => slide.frameId === currentSlideId)?.name;
};
