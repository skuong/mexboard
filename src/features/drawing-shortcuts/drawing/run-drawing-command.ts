import { stopPreview } from '@/features/presentation/editor/preview/preview-control';
import { useSlidePreviewStore } from '@/features/presentation/editor/preview/slide-preview-store';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import type { DrawingCommandId } from '../commands';
import { useShortcutViewStore } from '../settings/shortcut-view-store';
import { pressExcalidrawKey } from './excalidraw-keys';
import { LINE_WIDTHS, setLineWidth } from './line-width';
import { SLIDE_ACTIONS } from './slide-commands';
import { TOOLS } from './tools';

const isKeyOf = <T extends object>(table: T, id: PropertyKey): id is keyof T => id in table;

/** Runs any drawing command but showing the key map, which is a setting. */
export function runDrawingCommand(id: Exclude<DrawingCommandId, 'showKeys'>) {
	const { api } = usePresentationEditorStore.getState();
	if (!api) return;
	useShortcutViewStore.getState().setLastCommand(id);

	const wasPreviewing = useSlidePreviewStore.getState().preview !== null;
	if (wasPreviewing) stopPreview();
	if (wasPreviewing && id === 'previewSlide') return;

	if (isKeyOf(TOOLS, id)) {
		const isPickedAgain = api.getAppState().activeTool.type === TOOLS[id];
		if (id === 'arrow' && isPickedAgain) return pressExcalidrawKey('nextArrowShape');
		return api.setActiveTool({ type: TOOLS[id] });
	}
	if (isKeyOf(LINE_WIDTHS, id)) return setLineWidth(api, LINE_WIDTHS[id]);
	if (isKeyOf(SLIDE_ACTIONS, id)) return SLIDE_ACTIONS[id](api);
	pressExcalidrawKey(id);
}
