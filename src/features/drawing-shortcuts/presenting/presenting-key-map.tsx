import { KeyMapDock } from '../key-map/key-map-dock';
import { useDrawingKeys } from '../settings/use-drawing-keys';
import { runPresentingCommand } from './run-presenting-command';

export function PresentingKeyMap() {
	const { toggleKeyMap } = useDrawingKeys();
	return (
		<KeyMapDock
			place="presenting"
			onRun={(id) => (id === 'showPresenterKeys' ? toggleKeyMap() : runPresentingCommand(id))}
		/>
	);
}
