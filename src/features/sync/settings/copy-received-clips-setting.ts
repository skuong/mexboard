import type { StoredSetting } from '@/features/preferences/lib/stored-setting';

/** Matches `sync.copyReceivedClips` in the Rust settings registry, which reads it on every received clip. */
export const copyReceivedClipsSetting: StoredSetting<boolean> = {
	fileKey: 'copyReceivedClips',
	defaultValue: true,
	parse: (saved) => (typeof saved === 'boolean' ? saved : undefined),
};
