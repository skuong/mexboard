import type { CommandId } from '../commands';
import { keycapsOf } from '../keys/binding';
import { currentKey } from '../keys/drawing-keys';
import { useDrawingKeys } from './use-drawing-keys';

export function useKeyLabels() {
	const { keys } = useDrawingKeys();

	const keyLabel = (id: CommandId) => {
		const binding = currentKey(keys, id);
		return binding && keycapsOf(binding).join('+');
	};
	const withKey = (title: string, id: CommandId) => {
		const label = keyLabel(id);
		return label ? `${title} (${label})` : title;
	};
	return { keyLabel, withKey };
}
