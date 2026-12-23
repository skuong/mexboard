import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TopBarLabel } from '@/features/presentation/editor/components/top-bar-label';
import { usePresentationEditorStore } from '../../stores/presentation-editor-store';
import { editorExportScene } from '../lib/editor-export-scene';
import { useExportDialogStore } from '../stores/export-dialog-store';
import { ExportDialog } from './export-dialog';

/** Opens the Export dialog with the drawing as it is now. */
export function ExportButton({ disabled }: { disabled: boolean }) {
	const openDialog = useExportDialogStore((state) => state.openDialog);

	return (
		<>
			<Button
				size="sm"
				variant="outline"
				disabled={disabled}
				title={disabled ? 'Add a frame to export' : 'Export the slides'}
				onClick={() => openDialog(editorExportScene(usePresentationEditorStore.getState()))}
			>
				<Download data-icon="inline-start" />
				<TopBarLabel>Export</TopBarLabel>
			</Button>
			<ExportDialog />
		</>
	);
}
