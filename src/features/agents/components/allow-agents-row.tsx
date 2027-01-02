import { Bot } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { allowAgentsSetting } from '@/features/agents/settings/allow-agents-setting';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const LABEL = 'Let agents use Mexboard';

export function AllowAgentsRow() {
	const { value: areAgentsAllowed = allowAgentsSetting.defaultValue, setValue: allowAgents } =
		useStoredSetting(allowAgentsSetting);

	return (
		<SettingsRow
			icon={Bot}
			label={LABEL}
			description={areAgentsAllowed ? 'Agents can read and change clips and settings' : 'Off'}
		>
			<Switch
				checked={areAgentsAllowed}
				onCheckedChange={allowAgents}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
