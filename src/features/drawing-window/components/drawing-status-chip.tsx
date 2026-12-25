import { useState } from 'react';
import { drawingTitle } from '@/features/presentation/editor/lib/drawing-title';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useSharedDeckViewStore } from '@/features/shared-decks/stores/shared-deck-view-store';
import { cn } from '@/lib/utils';
import { renameDrawing } from '../lib/drawing-files';
import { type SaveStatus, useDrawingWindowStore } from '../stores/drawing-window-store';
import { DrawingNameDialog } from './drawing-name-dialog';

const STATUS_LABEL: Record<SaveStatus, string> = {
	unnamed: 'Not saved yet',
	saved: 'Saved',
	edited: 'Unsaved changes',
	saving: 'Saving…',
	failed: "Couldn't save",
};

const STATUS_DOT: Record<SaveStatus, string> = {
	unnamed: 'bg-amber-500',
	saved: 'bg-emerald-500',
	edited: 'bg-amber-500',
	saving: 'bg-indigo-500 animate-pulse',
	failed: 'bg-destructive',
};

/**
 * The drawing's name and where its save stands, in the canvas footer. Pressing
 * it names an unnamed drawing, or renames a named one.
 */
export function DrawingStatusChip() {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const saveStatus = useDrawingWindowStore((state) => state.saveStatus);
	const askForName = useDrawingWindowStore((state) => state.actions?.askForName);
	const viewingSharedDeck = useSharedDeckViewStore((state) => state.openedDeck !== null);
	const [renaming, setRenaming] = useState(false);
	if (viewingSharedDeck) return null;

	const title = drawingTitle(fileName);
	return (
		<>
			<button
				type="button"
				className="flex h-9 items-center gap-2 rounded-lg bg-(--island-bg-color) px-3 text-sm text-(--color-on-surface) shadow-(--shadow-island) hover:bg-(--color-surface-high)"
				title={fileName ? 'Rename this drawing' : 'Name and save this drawing'}
				onClick={() => (fileName ? setRenaming(true) : askForName?.())}
			>
				<span className="max-w-56 truncate font-medium">{title}</span>
				<span className="flex items-center gap-1.5 text-xs text-(--color-on-surface)/65">
					<span className={cn('size-1.5 rounded-full', STATUS_DOT[saveStatus])} />
					{STATUS_LABEL[saveStatus]}
				</span>
			</button>
			{renaming && fileName && (
				<DrawingNameDialog
					title="Rename drawing"
					description="The drawing keeps everything in it; only its name changes."
					initialName={title}
					confirmLabel="Rename"
					onConfirm={(name) => renameDrawing(fileName, name)}
					onClose={() => setRenaming(false)}
				/>
			)}
		</>
	);
}
