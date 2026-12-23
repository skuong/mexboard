import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

async function addDesktopShortcut({
	action,
	keys,
}: {
	action: GlobalShortcutAction;
	keys: string;
}) {
	const result = await commands.addDesktopShortcut(action, keys);
	if (result.status === 'error') throw new Error(result.error);
}

/** Adds the shortcut to the desktop's own keyboard settings, as on COSMIC. */
export function useAddDesktopShortcut() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: addDesktopShortcut,
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] }),
	});
}
