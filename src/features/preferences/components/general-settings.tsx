import { AgentSettingsGroup } from '@/features/agents/components/agent-settings-group';
import { DownloadsSettingsGroup } from '@/features/downloads/components/downloads-settings-group';
import { DrawingSettingsGroup } from '@/features/drawing-window/components/drawing-settings-group';
import { AppearanceSettingsGroup } from '@/features/preferences/components/appearance-settings-group';
import { ClipboardSettingsGroup } from '@/features/preferences/components/clipboard-settings-group';
import { TabsSettingsGroup } from '@/features/preferences/components/tabs-settings-group';

export function GeneralSettings() {
	return (
		<>
			<ClipboardSettingsGroup />
			<AppearanceSettingsGroup />
			<TabsSettingsGroup />
			<DrawingSettingsGroup />
			<DownloadsSettingsGroup />
			<AgentSettingsGroup />
		</>
	);
}
