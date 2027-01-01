import { Excalidraw, Footer } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import './drawing-window.css';
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types';
import { useTheme } from 'next-themes';
import { useCallback, useState } from 'react';
import { useOpenDrawingSession } from '@/features/agent-drawing/hooks/use-open-drawing-session';
import { keepImageColorsOnCanvas } from '@/features/drawing-image-colors/lib/keep-image-colors-on-canvas';
import { useDrawingLibrary } from '@/features/drawing-library/hooks/use-drawing-library';
import { LIBRARY_RETURN_URL } from '@/features/drawing-library/lib/library-links';
import { useImagePasteFromSystemClipboard } from '@/features/drawing-paste/hooks/use-image-paste-from-system-clipboard';
import { ChangeKeysDialog } from '@/features/drawing-shortcuts/change-keys/change-keys-dialog';
import { DrawingKeyMap } from '@/features/drawing-shortcuts/drawing/drawing-key-map';
import { KeysButton } from '@/features/drawing-shortcuts/drawing/keys-button';
import { ToolbarKeys } from '@/features/drawing-shortcuts/drawing/toolbar-keys';
import { useDrawingShortcuts } from '@/features/drawing-shortcuts/drawing/use-drawing-shortcuts';
import { MissingFontsChip } from '@/features/installed-fonts/components/missing-fonts-chip';
import { setUpTextHooks } from '@/features/installed-fonts/lib/set-up-text-hooks';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { PresentationSidebar } from '@/features/presentation/editor/components/presentation-sidebar';
import { PresentationTopRight } from '@/features/presentation/editor/components/presentation-top-right';
import { usePresentationEditor } from '@/features/presentation/editor/hooks/use-presentation-editor';
import { drawingTitle } from '@/features/presentation/editor/lib/drawing-title';
import { passFrameTitleWheelToCanvas } from '@/features/presentation/editor/lib/pass-wheel-to-canvas';
import {
	SlideOverlaysOnCanvas,
	SlideRailBesideCanvas,
} from '@/features/presentation/editor/slide-deck/slide-deck-chrome';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { TemplateGalleryDialog } from '@/features/templates/components/template-gallery-dialog';
import { useAutosave } from '../hooks/use-autosave';
import { useDrawingDocument } from '../hooks/use-drawing-document';
import { useDrawingWindowActions } from '../hooks/use-drawing-window-actions';
import { useEditedStatus } from '../hooks/use-edited-status';
import { useFileEvents } from '../hooks/use-file-events';
import { useInitialDrawing } from '../hooks/use-initial-drawing';
import { useLeaveGuard } from '../hooks/use-leave-guard';
import { usePreviewOnBlur } from '../hooks/use-preview-on-blur';
import { useSaveShortcut } from '../hooks/use-save-shortcut';
import { DRAWING_UI_OPTIONS } from '../lib/drawing-ui-options';
import { saveDrawingsAutomaticallySetting } from '../settings/save-drawings-automatically-setting';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { DrawingStatusChip } from './drawing-status-chip';
import { MexboardMainMenu } from './mexboard-main-menu';
import { NameDrawingDialog } from './name-drawing-dialog';
import { SaveBeforeLeavingDialog } from './save-before-leaving-dialog';
import { StartCardLayer } from './start-card-layer';

keepImageColorsOnCanvas();
setUpTextHooks();

const renderPresentationTopRight = () => <PresentationTopRight />;
const closeStartCard = () => useDrawingWindowStore.getState().setStartCardOpen(false);

export function DrawingWindow() {
	const { forcedTheme, resolvedTheme } = useTheme();
	const theme = forcedTheme ?? resolvedTheme;
	const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null);
	const [naming, setNaming] = useState(false);
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const viewingSharedDeck = useSharedDeckViewStore((state) => state.openedDeck !== null);
	useDrawingLibrary(api);
	usePresentationEditor(api);
	useImagePasteFromSystemClipboard();

	const drawing = useDrawingDocument(api);
	const { error, setError, isDirty, saveAs, saveWithoutPreview } = drawing;
	const { value: savesAutomatically = saveDrawingsAutomaticallySetting.defaultValue } =
		useStoredSetting(saveDrawingsAutomaticallySetting);
	const leaveGuard = useLeaveGuard({ drawing, savesAutomatically });
	const askForName = useCallback(() => setNaming(true), []);
	const save = useCallback(() => {
		if (viewingSharedDeck) return;
		if (usePresentationEditorStore.getState().drawingFileName) void saveWithoutPreview();
		else askForName();
	}, [askForName, saveWithoutPreview, viewingSharedDeck]);
	const showDeletedNotice = useCallback(
		() => setError('This drawing was deleted. Name it to keep a copy.'),
		[setError],
	);

	useInitialDrawing(api, drawing);
	useOpenDrawingSession({ hasUnsavedChanges: isDirty, saveAs });
	useEditedStatus(api, drawing);
	useAutosave({ api, drawing, enabled: savesAutomatically });
	usePreviewOnBlur(drawing);
	useFileEvents(showDeletedNotice);
	useDrawingWindowActions({ drawing, leaveGuard, save, askForName });
	useSaveShortcut(save);
	useDrawingShortcuts();

	const saveBeforeLeaving = () => {
		if (usePresentationEditorStore.getState().drawingFileName)
			return void leaveGuard.saveAndLeave();
		leaveGuard.hideSavePrompt();
		askForName();
	};

	return (
		<div className="flex h-screen w-screen flex-col overflow-hidden">
			<ToolbarKeys />
			<div className="flex min-h-0 flex-1">
				<SlideRailBesideCanvas />
				<div className="relative min-w-0 flex-1" onWheel={passFrameTitleWheelToCanvas}>
					<Excalidraw
						theme={theme === 'dark' ? 'dark' : 'light'}
						excalidrawAPI={setApi}
						viewModeEnabled={viewingSharedDeck}
						libraryReturnUrl={LIBRARY_RETURN_URL}
						renderTopRightUI={renderPresentationTopRight}
						UIOptions={DRAWING_UI_OPTIONS}
						onPointerDown={closeStartCard}
					>
						<MexboardMainMenu />
						<Footer>
							<DrawingStatusChip />
							<KeysButton />
							<MissingFontsChip />
						</Footer>
						<PresentationSidebar />
					</Excalidraw>
					<SlideOverlaysOnCanvas />
				</div>
			</div>
			<DrawingKeyMap />
			<ChangeKeysDialog />
			<StartCardLayer />
			<TemplateGalleryDialog />
			<SaveBeforeLeavingDialog
				open={leaveGuard.savePromptOpen}
				drawingName={fileName && drawingTitle(fileName)}
				error={error}
				onDiscard={() => void leaveGuard.leave()}
				onStay={leaveGuard.stay}
				onSave={saveBeforeLeaving}
			/>
			{naming && <NameDrawingDialog leaveGuard={leaveGuard} onClose={() => setNaming(false)} />}
			{error && !leaveGuard.savePromptOpen && !naming && (
				<div className="fixed bottom-16 left-4 z-50 rounded bg-destructive px-3 py-2 text-sm text-destructive-foreground">
					{error}
				</div>
			)}
		</div>
	);
}
