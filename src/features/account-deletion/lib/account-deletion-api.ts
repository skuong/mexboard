import type { SyncServer } from '@/bindings';
import { callApi } from '@/lib/call-api';

export function emailDeletionCode(server: SyncServer) {
	return callApi<null>(server, '/api/account-deletion/code', { method: 'POST' });
}

export function deleteAccountOnServer(server: SyncServer, code: string) {
	return callApi<null>(server, '/api/account-deletion/confirm', { method: 'POST', json: { code } });
}
