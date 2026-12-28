import { CaptureUpdateAction } from '@excalidraw/excalidraw';
import { TriangleAlert } from 'lucide-react';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useMissingFonts } from '../hooks/use-missing-fonts';
import type { FontChoice } from '../lib/drawing-fonts';

/** In the canvas footer while the drawing uses fonts this computer doesn't have. */
export function MissingFontsChip() {
	const missingFonts = useMissingFonts();
	if (missingFonts.length === 0) return null;
	const names = missingFonts.map((font) => font.family).join(', ');
	return (
		<button
			type="button"
			className="ml-2 flex h-9 items-center gap-2 rounded-lg bg-(--island-bg-color) px-3 text-xs font-medium text-(--color-on-surface) shadow-(--shadow-island) hover:bg-(--color-surface-high)"
			title={`Not on this computer: ${names}. Select the text to pick another font.`}
			onClick={() => selectTextIn(missingFonts)}
		>
			<TriangleAlert className="size-3.5 text-amber-600 dark:text-amber-400" />
			{missingFonts.length === 1 ? '1 font missing' : `${missingFonts.length} fonts missing`}
		</button>
	);
}

function selectTextIn(fonts: FontChoice[]) {
	const { api } = usePresentationEditorStore.getState();
	if (!api) return;
	const ids = new Set(fonts.map((font) => font.id));
	const texts = api
		.getSceneElements()
		.filter((element) => element.type === 'text' && ids.has(element.fontFamily));
	api.updateScene({
		appState: { selectedElementIds: Object.fromEntries(texts.map(({ id }) => [id, true])) },
		captureUpdate: CaptureUpdateAction.NEVER,
	});
	api.scrollToContent(texts, { fitToViewport: true, viewportZoomFactor: 0.6 });
}
