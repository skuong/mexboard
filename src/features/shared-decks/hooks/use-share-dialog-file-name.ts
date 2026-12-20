import { useShareDialogStore } from '../stores/share-dialog-store';

/** The drawing the open Share dialog is for. Only call inside the open dialog. */
export function useShareDialogFileName(): string {
	const fileName = useShareDialogStore((state) => state.fileName);
	if (fileName === null) throw new Error('The Share dialog is closed');
	return fileName;
}
