import { COMMAND_IDS, type CommandId, getCommand } from '../commands';
import { isSameKey, type KeyBinding } from './binding';

export const PRESETS = {
	standard: { name: 'Standard', about: "Excalidraw's own keys, as they always were." },
	leftHand: { name: 'Left hand', about: 'Everything under your left hand, by key position.' },
} as const;
export type Preset = keyof typeof PRESETS;
export const PRESET_IDS = Object.keys(PRESETS) as Preset[];

/** Only what the person changed; null means they took the command's key off. */
export type KeyChanges = Partial<Record<CommandId, KeyBinding | null>>;

/** Which keys draw and present. Each preset remembers its own changes. */
export type DrawingKeys = { preset: Preset; changes: Record<Preset, KeyChanges> };

export const presetKey = (preset: Preset, id: CommandId): KeyBinding | null =>
	getCommand(id)[preset];

export function currentKey({ preset, changes }: DrawingKeys, id: CommandId): KeyBinding | null {
	const changed = changes[preset][id];
	return changed === undefined ? presetKey(preset, id) : changed;
}

export const isKeyChanged = ({ preset, changes }: DrawingKeys, id: CommandId) =>
	changes[preset][id] !== undefined;

/** The other command in the same place that has this key now. */
export function commandUsing(
	keys: DrawingKeys,
	binding: KeyBinding,
	forCommand: CommandId,
): CommandId | null {
	const { place } = getCommand(forCommand);
	const usesKey = (id: CommandId) => {
		const key = currentKey(keys, id);
		return key !== null && isSameKey(key, binding);
	};
	return (
		COMMAND_IDS.find((id) => id !== forCommand && getCommand(id).place === place && usesKey(id)) ??
		null
	);
}

const isPresetKey = (preset: Preset, id: CommandId, binding: KeyBinding | null) => {
	const original = presetKey(preset, id);
	if (binding === null || original === null) return binding === original;
	return isSameKey(binding, original);
};

/** Changes keys of the preset in use. A command given its own key again counts as unchanged. */
export function withChanges(keys: DrawingKeys, changes: KeyChanges): KeyChanges {
	const merged = Object.entries({ ...keys.changes[keys.preset], ...changes }) as [
		CommandId,
		KeyBinding | null,
	][];
	return Object.fromEntries(
		merged.filter(([id, binding]) => !isPresetKey(keys.preset, id, binding)),
	);
}
