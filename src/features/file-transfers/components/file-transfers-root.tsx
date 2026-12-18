import { DropFilesOverlay } from '@/features/file-transfers/components/drop-files-overlay';
import { SendFilesDialog } from '@/features/file-transfers/components/send-files-dialog';
import { useDropFilesToSend } from '@/features/file-transfers/hooks/use-drop-files-to-send';
import { useFileTransferEvents } from '@/features/file-transfers/hooks/use-file-transfer-events';

/** Mounted once in the main window: keeps transfers current and shows the send dialog. */
export function FileTransfersRoot() {
	useFileTransferEvents();
	const draggedCount = useDropFilesToSend();
	return (
		<>
			<DropFilesOverlay draggedCount={draggedCount} />
			<SendFilesDialog />
		</>
	);
}
