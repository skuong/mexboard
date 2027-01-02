import type { ConnectionStatus } from '@/bindings';

const DESCRIPTIONS: Record<ConnectionStatus, string> = {
	off: 'Off',
	connecting: 'Connecting…',
	connected: 'On. Clips you copy reach your other devices.',
	reconnecting: 'Reconnecting… New clips wait to be sent.',
	'sign-in-ended': 'Off. Sign out and sign in again to sync.',
};

export const describeConnection = (status: ConnectionStatus) => DESCRIPTIONS[status];

export const isSyncOn = (status: ConnectionStatus) =>
	status !== 'off' && status !== 'sign-in-ended';
