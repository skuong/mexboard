import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readSavedTabs, writeSavedTabs } from './saved-tabs';

const settings = vi.hoisted(() => new Map<string, unknown>());
vi.mock('@tauri-apps/plugin-store', () => ({
	load: async () => ({
		get: async (key: string) => settings.get(key),
		set: async (key: string, value: unknown) => settings.set(key, value),
		save: async () => undefined,
	}),
}));

describe('the saved tab bar', () => {
	beforeEach(() => settings.clear());

	it('keeps the shape that older versions of Mexboard still read', async () => {
		await writeSavedTabs(['clipboard', 'gif']);
		expect(settings.get('tabs')).toEqual([
			{ label: 'Clipboard', value: 'clipboard', icon: 'copy' },
			{ label: 'GIFs', value: 'gif', icon: 'gif' },
		]);
		expect(await readSavedTabs()).toEqual(['clipboard', 'gif']);
	});

	it('leaves out a tab this version does not know', async () => {
		settings.set('tabs', [{ value: 'clipboard' }, { value: 'from-the-future' }]);
		expect(await readSavedTabs()).toEqual(['clipboard']);
	});

	it('tells nothing saved yet apart from an empty choice', async () => {
		expect(await readSavedTabs()).toBeNull();
	});
});
