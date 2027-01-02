import type { ConnectionStatus } from '@/bindings';

const STATUS_DESCRIPTIONS: Record<ConnectionStatus, string> = {
	off: 'Off',
	connecting: 'Connecting…',
	connected: 'On. Clips you copy reach your other devices.',
	reconnecting: 'Reconnecting… New clips wait to be sent.',
	'sign-in-ended': 'Off. Sign out and sign in again to sync.',
};

export function describeConnectionStatus(status: ConnectionStatus): string {
	return STATUS_DESCRIPTIONS[status];
}
