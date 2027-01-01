import { useCallback, useEffect, useState } from 'react';
import { commands, type WaitingForApproval } from '@/bindings';
import { useSyncKeyRequestChecks } from '@/features/sync-encryption/hooks/use-sync-key-request-checks';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

export type SyncKeyRequest = {
	request: WaitingForApproval | null;
	problem: string | null;
	askAgain: () => void;
};

export function useSyncKeyRequest(): SyncKeyRequest {
	const server = useSyncServer();
	const [request, setRequest] = useState<WaitingForApproval | null>(null);
	const [problem, setProblem] = useState<string | null>(null);

	const ask = useCallback(async () => {
		if (!server) return;
		setProblem(null);
		const result = await commands.askForSyncKey(server);
		if (result.status === 'ok') setRequest(result.data);
		else setProblem(toErrorMessage(result.error));
	}, [server]);

	useEffect(() => {
		if (!server) return;
		let cancelled = false;
		void (async () => {
			const waiting = await commands.currentSyncKeyRequest();
			if (cancelled) return;
			if (waiting) setRequest(waiting);
			else await ask();
		})();
		return () => {
			cancelled = true;
		};
	}, [server, ask]);

	useSyncKeyRequestChecks({
		server,
		request,
		onEnded: (reason) => {
			setRequest(null);
			setProblem(reason);
		},
		onError: setProblem,
	});

	return { request, problem, askAgain: () => void ask() };
}
