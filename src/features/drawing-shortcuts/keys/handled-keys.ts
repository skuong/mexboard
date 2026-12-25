import { type CommandId, commandIdsIn } from '../commands';
import type { CommandPlace } from '../commands/command';
import { isFunctionKey, isSameKey, type KeyBinding, layerOf } from './binding';
import { currentKey, type DrawingKeys, isKeyChanged, presetKey } from './drawing-keys';
import { LEFT_HALF_ROWS } from './left-half-keys';

/** A key Mexboard handles itself. Without a command it does nothing, so Excalidraw never sees it. */
export type HandledKey = { binding: KeyBinding; command: CommandId | null };

const PRESENT_KEYS = ['F5', 'Shift+F5', 'Alt+F5'];

const LEFT_HALF_KEYS = LEFT_HALF_ROWS.flat().flatMap(({ code }) => {
	const layers = [`[${code}]`, `Space+[${code}]`];
	// Shift with a digit zooms in Excalidraw, which no command here replaces.
	return code.startsWith('Key') ? [...layers, `Shift+[${code}]`] : layers;
});

/** Whether Excalidraw runs this command's standard key without help. */
const isExcalidrawsOwnKey = (id: CommandId) => {
	const standard = presetKey('standard', id);
	return standard !== null && !isFunctionKey(standard);
};

/** Letters a person moved a command away from, which Excalidraw would still answer to. */
function abandonedKeys(keys: DrawingKeys): KeyBinding[] {
	return commandIdsIn('drawing').flatMap((id) => {
		const standard = presetKey('standard', id);
		const isAbandoned = standard !== null && isKeyChanged(keys, id) && layerOf(standard) !== null;
		return isAbandoned ? [standard] : [];
	});
}

/**
 * The keys Mexboard takes before Excalidraw. In the standard preset those are
 * only its own and the changed ones. In the left-hand preset it is the whole
 * left half, so a key without a command never runs one the hand didn't expect.
 */
export function handledKeys(keys: DrawingKeys, place: CommandPlace): HandledKey[] {
	const leavesToExcalidraw = (id: CommandId) =>
		place === 'drawing' &&
		keys.preset === 'standard' &&
		!isKeyChanged(keys, id) &&
		isExcalidrawsOwnKey(id);

	const taken: HandledKey[] = commandIdsIn(place).flatMap((command) => {
		const binding = currentKey(keys, command);
		return binding && !leavesToExcalidraw(command) ? [{ binding, command }] : [];
	});
	if (place === 'presenting') return taken;

	const withoutCommand = [
		...PRESENT_KEYS,
		...(keys.preset === 'leftHand' ? LEFT_HALF_KEYS : abandonedKeys(keys)),
	].filter((key) => !taken.some(({ binding }) => isSameKey(binding, key)));
	return [...taken, ...withoutCommand.map((binding) => ({ binding, command: null }))];
}
