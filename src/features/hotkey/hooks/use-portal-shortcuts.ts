import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commands } from '@/bindings';
import { QUERY_KEY } from '@/features/clipboard/constant/query-key';

async function unwrap(result: Promise<{ status: 'ok' } | { status: 'error'; error: string }>) {
	const settled = await result;
	if (settled.status === 'error') throw new Error(settled.error);
}

/**
 * Asks the desktop for both shortcuts through its shortcuts portal, and opens the
 * desktop's page for changing them later. The desktop shows its own dialog either way.
 */
export function usePortalShortcuts() {
	const queryClient = useQueryClient();
	const refreshStatus = () =>
		queryClient.invalidateQueries({ queryKey: [QUERY_KEY.GLOBAL_SHORTCUT_STATUS] });

	const bind = useMutation({
		mutationFn: () => unwrap(commands.bindPortalShortcuts()),
		onSuccess: refreshStatus,
	});
	const configure = useMutation({
		mutationFn: () => unwrap(commands.configurePortalShortcuts()),
		onSuccess: refreshStatus,
	});

	return { bind, configure };
}
