import { useCallback, useEffect, useState } from 'react';
import { commands, type WaitingForApproval } from '@/bindings';
import { useSyncServer } from '@/features/sync-encryption/hooks/use-sync-server';
import { getDeviceName } from '@/features/sync-encryption/lib/get-device-name';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

const CHECK_EVERY_MS = 3000;

export type SyncKeyRequest = {
	request: WaitingForApproval | null;
	/** Set when the request was denied or failed, so the user can ask again. */
	problem: string | null;
	askAgain: () => void;
};

/**
 * Asks the user's other devices for the sync key and checks every few
 * seconds whether one of them approved. On approval the Rust side saves the
 * key and reports the new status, which closes the waiting screen.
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
		void ask();
	}, [ask]);

	useEffect(() => {
		if (!server || !request) return;
		const timer = setInterval(async () => {
			const result = await commands.checkSyncKeyRequest(server);
			if (result.status === 'error') return setProblem(toErrorMessage(result.error));
			if (result.data === 'waiting' || result.data === 'approved') return;
			setRequest(null);
			setProblem(result.data === 'denied' ? 'The request was denied.' : 'The request expired.');
		}, CHECK_EVERY_MS);
		return () => clearInterval(timer);
	}, [server, request]);

	return { request, problem, askAgain: () => void ask() };
}
