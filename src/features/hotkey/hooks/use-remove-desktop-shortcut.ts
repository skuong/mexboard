import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { runCommand } from '@/lib/run-command';

/** Takes Mexboard's shortcut back out of the desktop's keyboard settings. */
export function useRemoveDesktopShortcut() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: (action: GlobalShortcutAction) =>
			runCommand(commands.removeDesktopShortcut(action)),
		onSuccess: () =>
			queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] }),
	});
}
