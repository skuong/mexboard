import { AgentActivityRows } from '@/features/agents/components/agent-activity-rows';
import { AllowAgentsRow } from '@/features/agents/components/allow-agents-row';
import { SlideRulesRow } from '@/features/agents/components/slide-rules-row';
import { SettingsGroup } from '@/features/preferences/components/settings-group';

export function AgentSettingsGroup() {
	return (
		<SettingsGroup
			title="Agents"
			footer="Agents such as Claude Code connect with mxb mcp. They never see secret clips, and they can't clear your history or change encryption."
		>
			<AllowAgentsRow />
			<SlideRulesRow />
			<AgentActivityRows />
		</SettingsGroup>
	);
}
