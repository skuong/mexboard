import { useCallback, useEffect, useState } from 'react';
import { commands, type WaitingForApproval } from '@/bindings';
import { useSyncKeyRequestChecks } from '@/features/sync-encryption/hooks/use-sync-key-request-checks';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { getDeviceName } from '@/features/sync-encryption/lib/get-device-name';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

export type SyncKeyRequest = {
	request: WaitingForApproval | null;
	/** Set when the request was denied or failed, so the user can ask again. */
	problem: string | null;
	askAgain: () => void;
};

/**
 * Asks the user's other devices for the sync key, once. If this device is
 * already waiting on a request that hasn't expired, that one is shown again
 * instead of sending a new one, so reopening the screen doesn't prompt the
 * other devices a second time. A new request is only sent when the user asks.
 */
export function useSyncKeyRequest(): SyncKeyRequest {
	const server = useSyncServer();
	const [request, setRequest] = useState<WaitingForApproval | null>(null);
	const [problem, setProblem] = useState<string | null>(null);

	const ask = useCallback(async () => {
		if (!server) return;
		setProblem(null);
		const result = await commands.askForSyncKey(server, await getDeviceName());
		if (result.status === 'ok') setRequest(result.data);
		else setProblem(toErrorMessage(result.error));
	}, [server]);

	useEffect(() => {
		if (!server) return;
		let cancelled = false;
		void (async () => {
			const waiting = await commands.currentSyncKeyRequest();
			if (cancelled) return;
			if (waiting)
				setRequest({ pairingCode: waiting.pairingCode, expiresAt: waiting.expiresAt ?? 0 });
			else await ask();
		})();
		return () => {
			cancelled = true;
		};
	}, [server, ask]);

	useSyncKeyRequestChecks(
		server,
		request,
		(reason) => {
			setRequest(null);
			setProblem(reason);
		},
		setProblem,
	);

	return { request, problem, askAgain: () => void ask() };
}
