import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import type { DrawingCommandId } from '../commands';
import { handledKeys } from '../keys/handled-keys';
import { useHeldKeys } from '../keys/use-held-keys';
import { useShortcutKeys } from '../keys/use-shortcut-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { startBorrowing } from './borrowed-tool';
import { runDrawingCommand } from './run-drawing-command';
import { TOOLS, type ToolCommandId } from './tools';
import { useBorrowedTool } from './use-borrowed-tool';

const REPEATS_WHILE_HELD: DrawingCommandId[] = ['undo', 'redo', 'zoomIn', 'zoomOut'];

/** What still makes sense on a deck someone shared, which can only be looked at. */
const WORKS_READ_ONLY = new Set<DrawingCommandId>([
	'zoomIn',
	'zoomOut',
	'fitDrawing',
	'fitSlide',
	'actualSize',
	'showKeys',
	'previousSlide',
	'nextSlide',
	'allSlides',
	'present',
	'presentHere',
	'rehearse',
]);

const isTool = (id: DrawingCommandId): id is ToolCommandId => id in TOOLS;

/** Every key of the Draw window that Mexboard handles before Excalidraw. */
export function useDrawingShortcuts() {
	const { keys, toggleKeyMap } = useDrawingKeys();
	const isReadOnly = useSharedDeckViewStore((state) => state.openedDeck !== null);
	const borrowsTools = keys.preset === 'leftHand' && keys.borrowsHeldTools;
	useHeldKeys();
	useBorrowedTool();

	useShortcutKeys<DrawingCommandId>({
		handled: handledKeys(keys, 'drawing'),
		repeats: REPEATS_WHILE_HELD,
		togglesSlideGrid: 'allSlides',
		run: (id, event) => {
			if (isReadOnly && !WORKS_READ_ONLY.has(id)) return;
			if (id === 'showKeys') return toggleKeyMap();
			const { api } = usePresentationEditorStore.getState();
			if (api && borrowsTools && isTool(id))
				startBorrowing(id, event.code, api.getAppState().activeTool);
			runDrawingCommand(id);
		},
	});
}
