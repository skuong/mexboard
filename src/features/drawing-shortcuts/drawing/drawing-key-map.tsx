import { KeyMapDock } from '../key-map/key-map-dock';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { runDrawingCommand } from './run-drawing-command';

/** The key map under the canvas of the Draw window. */
export function DrawingKeyMap() {
	const { toggleKeyMap } = useDrawingKeys();
	return (
		<KeyMapDock
			place="drawing"
			onRun={(id) => (id === 'showKeys' ? toggleKeyMap() : runDrawingCommand(id))}
		/>
	);
}
