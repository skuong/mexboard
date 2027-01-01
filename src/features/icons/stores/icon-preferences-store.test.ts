import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useIconPreferencesStore } from './icon-preferences-store';
import { readIconSetting } from './settings-file';

vi.mock('./settings-file', () => ({ readIconSetting: vi.fn(), saveIconSetting: vi.fn() }));

const store = () => useIconPreferencesStore.getState();

describe('the saved choices of the Icons tab', () => {
	beforeEach(() => {
		vi.mocked(readIconSetting).mockReset();
		useIconPreferencesStore.setState(useIconPreferencesStore.getInitialState(), true);
	});

	it('fall back one by one where the file holds something else', async () => {
		vi.mocked(readIconSetting).mockResolvedValue({
			provider: 'thesvg',
			lucideStyle: { size: 'large', strokeWidth: 1 },
			showRestrictedLogos: 'yes',
		});
		await store().loadSavedPreferences();
		expect(store()).toMatchObject({
			provider: 'thesvg',
			lucideStyle: { size: 24, strokeWidth: 1 },
			showRestrictedLogos: false,
		});
	});

	it('start at the defaults when the file cannot be read', async () => {
		vi.mocked(readIconSetting).mockRejectedValue(new Error('no file'));
		await store().loadSavedPreferences();
		expect(store()).toMatchObject({ provider: 'lucide', hasLoadedSavedPreferences: true });
	});

	it('are read once, so a later visit keeps what was picked since', async () => {
		vi.mocked(readIconSetting).mockResolvedValue({ provider: 'lucide' });
		await store().loadSavedPreferences();
		store().setProvider('thesvg');
		await store().loadSavedPreferences();
		expect(store().provider).toBe('thesvg');
	});
});
