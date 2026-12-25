import { KeyMapDock } from '../key-map/key-map-dock';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { runPresentingCommand } from './run-presenting-command';

/** The key map at the bottom of the presenter's window. */
export function PresentingKeyMap() {
	const { toggleKeyMap } = useDrawingKeys();
	return (
		<KeyMapDock
			place="presenting"
			onRun={(id) => (id === 'showPresenterKeys' ? toggleKeyMap() : runPresentingCommand(id))}
		/>
	);
}
