import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from 'vitest-browser-react';
import '@/main.css';
import { TooltipProvider } from '@/components/ui/tooltip';
import { prepareShow } from '@/features/presentation/player/lib/prepare-show';
import { PresentationScreen } from '@/features/presentation/present/components/presentation-screen';
import type { PresentationSnapshot } from '@/features/presentation/present/lib/presentation-events';
import type { PresentationRole } from '@/features/presentation/present/lib/presentation-windows';
import { usePresenterToolStore } from '@/features/presentation/present/stores/presenter-tool-store';
import { usePresentationSessionStore } from '@/features/presentation/stores/presentation-session-store';
import { installFakeTauri } from '@/test/browser/fake-tauri';
import type { Preset } from '../keys/drawing-keys';
import { drawingKeysSetting } from '../settings/drawing-keys-setting';

const slide = (index: number) =>
	({
		type: 'frame',
		id: `slide-${index}`,
		name: `Slide ${index + 1}`,
		x: index * 1400,
		y: 0,
		width: 1280,
		height: 720,
		children: [],
	}) as const;

const THREE_SLIDES: PresentationSnapshot = {
	title: 'Talk',
	elements: convertToExcalidrawElements([0, 1, 2].map(slide), { regenerateIds: false }),
	files: {},
	theme: 'light',
	viewBackgroundColor: '#ffffff',
	startFrameId: null,
};

/** Opens a presentation window on a deck of three slides, with this preset in use. */
export async function presentWithKeys(role: PresentationRole, preset: Preset) {
	usePresentationSessionStore.setState(usePresentationSessionStore.getInitialState(), true);
	usePresenterToolStore.setState(usePresenterToolStore.getInitialState(), true);
	const { defaultValue, fileKey } = drawingKeysSetting;
	const fakeTauri = installFakeTauri({ [fileKey]: { ...defaultValue, preset } });
	const screen = await render(
		<QueryClientProvider client={new QueryClient()}>
			<TooltipProvider>
				<PresentationScreen role={role} />
			</TooltipProvider>
		</QueryClientProvider>,
	);
	usePresentationSessionStore.getState().setShow(await prepareShow(THREE_SLIDES), THREE_SLIDES);
	return { screen, ...fakeTauri };
}

export const shared = () => usePresentationSessionStore.getState().shared;
export const slideNumber = () => shared().position.slideIndex + 1;
export const presenterTool = () => usePresenterToolStore.getState().tool;
