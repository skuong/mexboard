import { emit } from '@tauri-apps/api/event';
import { load } from '@tauri-apps/plugin-store';

/** A value kept in Mexboard's settings file, where the Rust side and `mxb` can read it too. */
export type StoredSetting<Value> = {
	/** The field in the settings file. */
	fileKey: string;
	defaultValue: Value;
	/** The value the file holds, or undefined when it holds something this version doesn't know. */
	parse: (saved: unknown) => Value | undefined;
};

/** Sent to every window after a stored setting changes, with its `fileKey`, so each window reads it again. */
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

/** Tells every window, this one included, that the setting changed. */
export function announceStoredSettingChange(fileKey: string): Promise<void> {
	return emit(STORED_SETTING_CHANGED_EVENT, fileKey);
}
