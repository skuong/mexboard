import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';
import { type KeyChanges, type Preset, withChanges } from '../keys/drawing-keys';
import { drawingKeysSetting } from './drawing-keys-setting';

/** The keys for drawing and presenting, and the ways to change them. */
export function useDrawingKeys() {
	const { value: keys = drawingKeysSetting.defaultValue, setValue } =
		useStoredSetting(drawingKeysSetting);
	const { preset, changes } = keys;

	return {
		keys,
		/** The left-hand keys are new to everyone, so picking them shows the key map too. */
		pickPreset: (next: Preset) =>
			setValue({ ...keys, preset: next, showsKeyMap: next === 'leftHand' }),
		/** Changes several keys at once, such as two that trade places. */
		changeKeys: (keyChanges: KeyChanges) =>
			setValue({ ...keys, changes: { ...changes, [preset]: withChanges(keys, keyChanges) } }),
		resetPreset: () => setValue({ ...keys, changes: { ...changes, [preset]: {} } }),
		setBorrowsHeldTools: (borrowsHeldTools: boolean) => setValue({ ...keys, borrowsHeldTools }),
		toggleKeyMap: () => setValue({ ...keys, showsKeyMap: !keys.showsKeyMap }),
	};
}
