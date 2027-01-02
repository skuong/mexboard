import type { ConnectionStatus } from '@/bindings';

export function isSyncOn(status: ConnectionStatus): boolean {
	return status !== 'off' && status !== 'sign-in-ended';
}
