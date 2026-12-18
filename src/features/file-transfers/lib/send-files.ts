import { commands } from '@/bindings';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

/**
 * Starts sending files from a menu. When the send can't start, the send
 * dialog opens with the files and devices picked and the reason shown.
 */
export async function sendFilesFromMenu(paths: string[], deviceIds: string[]) {
	const result = await commands.sendFilesToDevices(paths, deviceIds);
	if (result.status === 'error') {
		useSendFilesDialogStore.getState().open(paths, { deviceIds, error: result.error });
	}
}
