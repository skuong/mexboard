import { PenTool } from 'lucide-react';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsButtonRow } from '@/features/preferences/components/settings-row';
import { useSettingsViewStore } from '@/features/preferences/stores/settings-view-store';
import { PRESETS } from '../keys/drawing-keys';
import { useDrawingKeys } from '../settings/use-drawing-keys';

/** The row in Settings > Shortcuts that opens the keys for drawing and presenting. */
export function DrawingKeysSettingsGroup() {
	const { keys } = useDrawingKeys();
	const openShortcutsPage = useSettingsViewStore((state) => state.openShortcutsPage);

	return (
		<SettingsGroup title="In the Draw window">
			<SettingsButtonRow
				icon={PenTool}
				label="Drawing and presenting"
				value={PRESETS[keys.preset].name}
				showChevron
				onClick={() => openShortcutsPage('drawing')}
			/>
		</SettingsGroup>
	);
}
