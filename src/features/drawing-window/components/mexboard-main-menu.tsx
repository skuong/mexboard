import { MainMenu } from '@excalidraw/excalidraw';
import { useFormatForDisplay } from '@tanstack/react-hotkeys';
import { Copy, FilePlus2, Keyboard, LayoutTemplate, PenLine, Save } from 'lucide-react';
import { useState } from 'react';
import { useShortcutViewStore } from '@/features/drawing-shortcuts/settings/shortcut-view-store';
import { KeepColorsMenuItem } from '@/features/kept-colors/components/keep-colors-menu-item';
import { drawingTitle } from '@/features/presentation/editor/lib/drawing-title';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { openTemplateGallery } from '@/features/templates/stores/template-gallery-store';
import { renameDrawing, saveCopy } from '../lib/drawing-files';
import { useDrawingWindowStore } from '../stores/drawing-window-store';
import { DrawingNameDialog } from './drawing-name-dialog';

type OpenDialog = 'rename' | 'copy' | null;

/**
 * Mexboard's menu in place of Excalidraw's: drawings are saved in Mexboard, so
 * Excalidraw's "Open" and "Save to…" (which write elsewhere) and its links are
 * left out, and clearing the canvas comes last.
 */
export function MexboardMainMenu() {
	const api = usePresentationEditorStore((state) => state.api);
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const actions = useDrawingWindowStore((state) => state.actions);
	const openChangeKeys = useShortcutViewStore((state) => state.setChangeKeysOpen);
	const formatForDisplay = useFormatForDisplay();
	const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
	const title = drawingTitle(fileName);

	return (
		<>
			<MainMenu>
				<MainMenu.Item
					icon={<FilePlus2 className="size-4" />}
					onSelect={() => actions?.openDrawing(null)}
				>
					New drawing
				</MainMenu.Item>
				<MainMenu.Item icon={<LayoutTemplate className="size-4" />} onSelect={openTemplateGallery}>
					New from a template…
				</MainMenu.Item>
				<MainMenu.Item
					icon={<Save className="size-4" />}
					shortcut={formatForDisplay('Mod+S')}
					onSelect={() => actions?.save()}
				>
					Save
				</MainMenu.Item>
				<MainMenu.Item
					icon={<PenLine className="size-4" />}
					onSelect={() => setOpenDialog('rename')}
					disabled={!fileName}
				>
					Rename…
				</MainMenu.Item>
				<MainMenu.Item icon={<Copy className="size-4" />} onSelect={() => setOpenDialog('copy')}>
					Save a copy…
				</MainMenu.Item>
				<MainMenu.DefaultItems.SaveAsImage />
				<MainMenu.DefaultItems.SearchMenu />
				<MainMenu.Item icon={<Keyboard className="size-4" />} onSelect={() => openChangeKeys(true)}>
					Change keys…
				</MainMenu.Item>
				<MainMenu.DefaultItems.Help />
				<MainMenu.Separator />
				<KeepColorsMenuItem />
				<MainMenu.DefaultItems.ChangeCanvasBackground />
				<MainMenu.Separator />
				<MainMenu.DefaultItems.ClearCanvas />
			</MainMenu>
			{openDialog === 'rename' && fileName && (
				<DrawingNameDialog
					title="Rename drawing"
					description="The drawing keeps everything in it; only its name changes."
					initialName={title}
					confirmLabel="Rename"
					onConfirm={(name) => renameDrawing(fileName, name)}
					onClose={() => setOpenDialog(null)}
				/>
			)}
			{openDialog === 'copy' && api && (
				<DrawingNameDialog
					title="Save a copy"
					description="The copy is saved to your drawings. You keep editing this one."
					initialName={`${title} copy`}
					confirmLabel="Save copy"
					onConfirm={(name) => saveCopy(api, name)}
					onClose={() => setOpenDialog(null)}
				/>
			)}
		</>
	);
}
