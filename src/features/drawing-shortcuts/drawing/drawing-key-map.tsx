import { KeyMapDock } from '../key-map/key-map-dock';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { runDrawingCommand } from './run-drawing-command';

export function DrawingKeyMap() {
	const { toggleKeyMap } = useDrawingKeys();
	return (
		<KeyMapDock
			place="drawing"
			onRun={(id) => (id === 'showKeys' ? toggleKeyMap() : runDrawingCommand(id))}
		/>
	);
}
