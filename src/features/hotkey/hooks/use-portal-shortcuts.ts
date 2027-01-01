import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';
import { runCommand } from '@/lib/run-command';

export function usePortalShortcuts() {
	const queryClient = useQueryClient();
	const refreshStatus = () =>
		queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] });

	const bind = useMutation({
		mutationFn: () => runCommand(commands.bindPortalShortcuts()),
		onSuccess: refreshStatus,
	});
	const configure = useMutation({
		mutationFn: () => runCommand(commands.configurePortalShortcuts()),
		onSuccess: refreshStatus,
	});

	return { bind, configure };
}
