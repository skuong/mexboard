import { emit } from '@tauri-apps/api/event';
import { load } from '@tauri-apps/plugin-store';

export type StoredSetting<Value> = {
	fileKey: string;
	defaultValue: Value;
	parse: (saved: unknown) => Value | undefined;
};

export const STORED_SETTING_CHANGED_EVENT = 'stored-setting-changed';

export const storedSettingQueryKey = (fileKey: string) => ['stored-setting', fileKey] as const;

const openSettingsFile = () => load(import.meta.env.VITE_SETTINGS_FILE_NAME);

export async function readStoredSetting<Value>(setting: StoredSetting<Value>): Promise<Value> {
	const settingsFile = await openSettingsFile();
	const saved = await settingsFile.get<unknown>(setting.fileKey);
	return setting.parse(saved) ?? setting.defaultValue;
}

export async function writeStoredSetting<Value>(
	setting: StoredSetting<Value>,
	value: Value,
): Promise<void> {
	const settingsFile = await openSettingsFile();
	await settingsFile.set(setting.fileKey, value);
	await settingsFile.save();
	await announceStoredSettingChange(setting.fileKey);
}

export function announceStoredSettingChange(fileKey: string): Promise<void> {
	return emit(STORED_SETTING_CHANGED_EVENT, fileKey);
}
