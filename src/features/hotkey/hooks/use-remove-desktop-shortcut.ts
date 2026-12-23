import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

async function removeDesktopShortcut(action: GlobalShortcutAction) {
	const result = await commands.removeDesktopShortcut(action);
	if (result.status === 'error') throw new Error(result.error);
}

/** Takes Mexboard's shortcut back out of the desktop's keyboard settings. */
export function useRemoveDesktopShortcut() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: removeDesktopShortcut,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] }),
	});
}
