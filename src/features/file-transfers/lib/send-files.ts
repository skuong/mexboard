import { commands } from '@/bindings';
import { useSendFilesDialogStore } from '@/features/file-transfers/stores/send-files-dialog-store';

export async function sendFilesFromMenu(paths: string[], deviceIds: string[]) {
	const result = await commands.sendFilesToDevices(paths, deviceIds);
	if (result.status === 'error') {
		useSendFilesDialogStore.getState().open(paths, { deviceIds, error: result.error });
	}
}
