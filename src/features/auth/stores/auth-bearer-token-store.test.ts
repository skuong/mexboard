import { beforeEach, describe, expect, it, vi } from 'vitest';
import { commands } from '@/bindings';
import { useAuthBearerTokenStore } from './auth-bearer-token-store';

vi.mock('@/bindings', () => ({
	commands: { getSessionToken: vi.fn(), saveSessionToken: vi.fn(), deleteSessionToken: vi.fn() },
}));

const keyringIsLocked = { status: 'error', error: 'the keyring is locked' } as const;
const store = () => useAuthBearerTokenStore.getState();

describe('the saved sign-in', () => {
	beforeEach(() => {
		vi.spyOn(console, 'error').mockImplementation(() => undefined);
		useAuthBearerTokenStore.setState({ token: null, hydrated: false });
	});

	it('works until Mexboard quits even when it cannot be saved', async () => {
		vi.mocked(commands.saveSessionToken).mockResolvedValue(keyringIsLocked);
		await store().set('token');
		expect(store().token).toBe('token');
	});

	it('says so when it could not be forgotten, as it would sign this device in again', async () => {
		vi.mocked(commands.deleteSessionToken).mockResolvedValue(keyringIsLocked);
		await expect(store().clear()).rejects.toThrow('the keyring is locked');
		expect(store().token).toBeNull();
	});

	it('starts signed out when the keyring cannot be read', async () => {
		vi.mocked(commands.getSessionToken).mockResolvedValue(keyringIsLocked);
		await store().hydrate();
		expect(store()).toMatchObject({ token: null, hydrated: true });
	});
});
