import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { commands, type DownloadFolder } from '@/bindings';
import { runCommand } from '@/lib/run-command';

export const DOWNLOAD_FOLDER_QUERY_KEY = ['download-folder'];

type FolderChange = 'choose-folder' | 'back-to-downloads';

/** Resolves to the new folder, or null when the user closes the picker. */
function changeFolder(change: FolderChange): Promise<DownloadFolder | null> {
	return change === 'choose-folder'
		? runCommand(commands.chooseDownloadFolder())
		: runCommand(commands.resetDownloadFolder());
}

/** Where received files and exports are saved, and the actions that change it. */
export function useDownloadFolder() {
	const queryClient = useQueryClient();
	const folderQuery = useQuery({
		queryKey: DOWNLOAD_FOLDER_QUERY_KEY,
		queryFn: () => runCommand(commands.downloadFolder()),
	});
	const change = useMutation({
		mutationFn: changeFolder,
		onSuccess: (folder) => folder && queryClient.setQueryData(DOWNLOAD_FOLDER_QUERY_KEY, folder),
	});

	return {
		folder: folderQuery.data,
		/** Only the last change's error, so a later success clears it. */
		errorMessage: (change.error ?? folderQuery.error)?.message,
		isChanging: change.isPending,
		chooseFolder: () => change.mutate('choose-folder'),
		goBackToDownloads: () => change.mutate('back-to-downloads'),
	};
}
