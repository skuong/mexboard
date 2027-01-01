import { beforeEach, describe, expect, it, vi } from 'vitest';
import { removeUserDevice } from '@/features/devices/lib/remove-user-device';
import { signOut } from './sign-out';

const steps = vi.hoisted(() => [] as string[]);
vi.mock('@/features/auth/lib/better-auth-client', () => ({
	authClient: {
		signOut: async () => {
			steps.push('end the session');
			throw new Error('offline');
		},
	},
}));
vi.mock('@/features/auth/stores/auth-bearer-token-store', () => ({
	authBearerTokenStore: {
		get: () => 'token',
		clear: async () => void steps.push('forget the sign-in'),
	},
}));
vi.mock('@/features/devices/lib/read-this-device-id', () => ({
	readThisDeviceId: async () => 'this-computer',
}));
vi.mock('@/features/devices/lib/remove-user-device', () => ({ removeUserDevice: vi.fn() }));
vi.mock('@/features/sync/lib/sync-turned-off', () => ({ forgetSyncTurnedOff: vi.fn() }));
vi.mock('@/features/sync/stores/sync-connection-store', () => ({
	useSyncConnectionStore: {
		getState: () => ({ disconnect: async () => void steps.push('stop syncing') }),
	},
}));
vi.mock('@/features/sync-encryption/lib/sync-server', () => ({ getSyncServer: vi.fn() }));

describe('signOut', () => {
	beforeEach(() => {
		steps.length = 0;
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
	});

	it('works offline, and stops syncing before the session ends', async () => {
		vi.mocked(removeUserDevice).mockRejectedValue(new Error('offline'));
		await signOut();
		expect(steps).toEqual(['stop syncing', 'end the session', 'forget the sign-in']);
	});
});
