import { Bot } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { allowAgentsSetting } from '@/features/agents/settings/allow-agents-setting';
import { useMxbAccess } from '@/features/command-line/hooks/use-mxb-access';
import { SettingsRow } from '@/features/preferences/components/settings-row';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const LABEL = 'Let agents use Mexboard';

function describeAgentAccess(areAgentsAllowed: boolean, isMxbAllowed: boolean) {
	if (!isMxbAllowed) return 'Has no effect until you allow the mxb command, above';
	return areAgentsAllowed ? 'Agents can read and change clips and settings' : 'Off';
}

export function AllowAgentsRow() {
	const { isMxbAllowed } = useMxbAccess();
	const { value: areAgentsAllowed = allowAgentsSetting.defaultValue, setValue: allowAgents } =
		useStoredSetting(allowAgentsSetting);

	return (
		<SettingsRow
			icon={Bot}
			label={LABEL}
			description={describeAgentAccess(areAgentsAllowed, isMxbAllowed)}
		>
			<Switch
				checked={areAgentsAllowed}
				disabled={!isMxbAllowed}
				onCheckedChange={allowAgents}
				aria-label={LABEL}
				className="cursor-pointer"
			/>
		</SettingsRow>
	);
}
