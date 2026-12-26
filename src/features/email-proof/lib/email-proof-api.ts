import type { SyncServer } from '@/bindings';
import { callApi } from '@/lib/call-api';

/** Emails a 6-digit code to the account's own address. */
export function sendEmailCode(server: SyncServer) {
	return callApi<null>(server, '/api/email-proof', { method: 'POST' });
}

export function confirmEmailCode(server: SyncServer, code: string) {
	return callApi<null>(server, '/api/email-proof/confirm', { method: 'POST', json: { code } });
}
