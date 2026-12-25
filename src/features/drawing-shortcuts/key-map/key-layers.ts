import { type CommandId, commandIdsIn } from '../commands';
import type { CommandPlace } from '../commands/command';
import { codeOf, type KeyLayer, layerOf } from '../keys/binding';
import { currentKey, type DrawingKeys } from '../keys/drawing-keys';

export const LAYER_NAMES: Record<KeyLayer, string> = {
	press: 'Press',
	shift: 'Hold Shift',
	space: 'Hold Space',
};

export const LAYERS_IN: Record<CommandPlace, KeyLayer[]> = {
	drawing: ['press', 'shift', 'space'],
	presenting: ['press'],
};

/** Which command each key runs in one layer, by the key's place. */
export function commandsByCode(keys: DrawingKeys, place: CommandPlace, layer: KeyLayer) {
	const commands = new Map<string, CommandId>();
	for (const id of commandIdsIn(place)) {
		const binding = currentKey(keys, id);
		const code = binding && layerOf(binding) === layer ? codeOf(binding) : null;
		if (code) commands.set(code, id);
	}
	return commands;
}
