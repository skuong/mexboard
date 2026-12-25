import { Keyboard } from 'lucide-react';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { useKeyLabels } from '../settings/use-key-labels';

/** Shows or hides the key map, from the canvas footer. */
export function KeysButton() {
	const { keys, toggleKeyMap } = useDrawingKeys();
	const { withKey } = useKeyLabels();
	return (
		<button
			type="button"
			aria-pressed={keys.showsKeyMap}
			title={withKey(keys.showsKeyMap ? 'Hide the keys' : 'Show the keys', 'showKeys')}
			onClick={toggleKeyMap}
			className="ml-2 flex h-9 items-center gap-2 rounded-lg bg-(--island-bg-color) px-3 text-sm text-(--color-on-surface) shadow-(--shadow-island) hover:bg-(--color-surface-high) aria-pressed:bg-(--color-surface-primary-container)"
		>
			<Keyboard className="size-4" />
			Keys
		</button>
	);
}
