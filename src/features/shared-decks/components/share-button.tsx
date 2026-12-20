import { Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePresentationEditorStore } from '@/features/presentation/stores/presentation-editor-store';
import { useShareDialogStore } from '../stores/share-dialog-store';
import { ShareDialog } from './share-dialog';

/** Opens the Share dialog for the saved drawing. */
export function ShareButton() {
	const fileName = usePresentationEditorStore((state) => state.drawingFileName);
	const openDialog = useShareDialogStore((state) => state.openDialog);

	return (
		<>
			<Button
				size="sm"
				variant="outline"
				disabled={fileName === null}
				title={fileName ? 'Share with other Mexboard accounts' : 'Save the drawing to share it'}
				onClick={() => fileName && openDialog(fileName)}
			>
				<Users data-icon="inline-start" />
				Share
			</Button>
			<ShareDialog />
		</>
	);
}
