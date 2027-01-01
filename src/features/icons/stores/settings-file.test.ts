import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveIconSetting } from './settings-file';

const disk = vi.hoisted(() => ({ writes: [] as unknown[], openFile: vi.fn() }));
vi.mock('@tauri-apps/plugin-store', () => ({ load: disk.openFile }));

const settingsFile = {
	set: async (_key: string, value: unknown) => void disk.writes.push(value),
	save: async () => undefined,
};

describe('saveIconSetting', () => {
	beforeEach(() => {
		disk.writes.length = 0;
		disk.openFile.mockReset().mockResolvedValue(settingsFile);
	});

	it('writes quick changes in the order they were made', async () => {
		const slowDisk = new Promise((resolve) => setTimeout(() => resolve(settingsFile), 20));
		disk.openFile.mockReturnValueOnce(slowDisk);
		saveIconSetting('choice', 'first');
		saveIconSetting('choice', 'second');
		await vi.waitFor(() => expect(disk.writes).toEqual(['first', 'second']));
	});

	it('goes on writing after a change that could not be saved', async () => {
		disk.openFile.mockRejectedValueOnce(new Error('disk full'));
		saveIconSetting('choice', 'lost');
		saveIconSetting('choice', 'kept');
		await vi.waitFor(() => expect(disk.writes).toEqual(['kept']));
	});
});
