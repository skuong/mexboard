import { Bot } from 'lucide-react';
import { useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { AgentActivityRows } from '@/features/agents/components/agent-activity-rows';
import { useAgentAccessStore } from '@/features/agents/stores/agent-access-store';
import { SettingsGroup } from '@/features/preferences/components/settings-group';
import { SettingsRow } from '@/features/preferences/components/settings-row';

/** The switch that lets AI agents use Mexboard through `mxb mcp`, and what they did. */
export function AgentSettingsGroup() {
	const isAllowed = useAgentAccessStore((state) => state.isAllowed);
	const setAllowed = useAgentAccessStore((state) => state.setAllowed);
	const loadAgentAccess = useAgentAccessStore((state) => state.load);

	useEffect(() => {
		void loadAgentAccess();
	}, [loadAgentAccess]);

	return (
		<SettingsGroup
			title="Agents"
			footer="Agents such as Claude Code connect with mxb mcp. They never see secret clips, and they can't clear your history or change encryption."
		>
			<SettingsRow
				icon={Bot}
				label="Let agents use Mexboard"
				description={isAllowed ? 'Agents can read and change clips and settings' : 'Off'}
			>
				<Switch
					checked={isAllowed}
					onCheckedChange={setAllowed}
					aria-label="Let agents use Mexboard"
					className="cursor-pointer"
				/>
			</SettingsRow>
			<AgentActivityRows />
		</SettingsGroup>
	);
}
