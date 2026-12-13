import { useEffect, useRef } from 'react';
import { commands, type SyncServer, type WaitingForApproval } from '@/bindings';
import { toErrorMessage } from '@/features/sync-encryption/lib/to-error-message';

const CHECK_EVERY_MS = 3000;

/**
 * Checks every few seconds whether another device answered the request. On
 * approval the Rust side saves the key and reports the new status, which
 * closes the waiting screen. A denial or an expired request ends the checks
 * and is passed to `onEnded`; a failed check is passed to `onError` and the
 * checks go on, since the network may come back.
 */
type SyncKeyRequestChecks = {
	server: SyncServer | null;
	/** The request being waited on; checks stop while this is null. */
	request: WaitingForApproval | null;
	onEnded: (reason: string) => void;
	onError: (message: string) => void;
};

export function useSyncKeyRequestChecks({
	server,
	request,
	onEnded,
	onError,
}: SyncKeyRequestChecks) {
	const handlers = useRef({ onEnded, onError });
	handlers.current = { onEnded, onError };

	useEffect(() => {
		if (!server || !request) return;
		let checking = false;
		const timer = setInterval(async () => {
			if (checking) return;
			checking = true;
			const result = await commands.checkSyncKeyRequest(server);
			checking = false;
			if (result.status === 'error') return handlers.current.onError(toErrorMessage(result.error));
			if (result.data === 'waiting' || result.data === 'approved') return;
			handlers.current.onEnded(
				result.data === 'denied' ? 'The request was denied.' : 'The request expired.',
			);
		}, CHECK_EVERY_MS);
		return () => clearInterval(timer);
	}, [server, request]);
}
