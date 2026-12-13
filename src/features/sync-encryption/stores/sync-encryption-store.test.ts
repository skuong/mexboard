import { beforeEach, describe, expect, it } from 'vitest';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

const prompt = (id: string) => ({ id, deviceName: 'Pixel 9', pairingCode: '482913', expiresAt: 0 });

describe('sync encryption store', () => {
	beforeEach(() => useSyncEncryptionStore.setState({ keyRequestPrompts: [] }));

	it('keeps one prompt per request, replacing an older copy', () => {
		const { addKeyRequestPrompt } = useSyncEncryptionStore.getState();
		addKeyRequestPrompt(prompt('a'));
		addKeyRequestPrompt(prompt('b'));
		addKeyRequestPrompt({ ...prompt('a'), deviceName: 'Pixel 9 Pro' });
		expect(useSyncEncryptionStore.getState().keyRequestPrompts.map(({ id }) => id)).toEqual([
			'b',
			'a',
		]);
	});

	it('removes a prompt once its request is closed', () => {
		const { addKeyRequestPrompt, removeKeyRequestPrompt } = useSyncEncryptionStore.getState();
		addKeyRequestPrompt(prompt('a'));
		removeKeyRequestPrompt('a');
		expect(useSyncEncryptionStore.getState().keyRequestPrompts).toEqual([]);
	});
});
