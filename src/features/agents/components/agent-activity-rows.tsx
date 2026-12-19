import { History } from 'lucide-react';
import { useAgentActivity } from '@/features/agents/hooks/use-agent-activity';
import { describeAgentStep } from '@/features/agents/lib/describe-agent-step';
import { SettingsButtonRow, SettingsRow } from '@/features/preferences/components/settings-row';
import { formatRelativeDate } from '@/utils/formatting';

/** Settings shows this many of the newest steps. */
const SHOWN_STEPS = 5;

/** The newest steps agents took since Mexboard started: which agent, what, and when. */
export function AgentActivityRows() {
	const { steps, clear } = useAgentActivity();
	if (steps.length === 0) return null;

	return (
		<>
			{steps.slice(0, SHOWN_STEPS).map((step) => (
				<SettingsRow
					key={`${step.at}-${step.method}`}
					icon={History}
					label={describeAgentStep(step.method)}
					description={`${step.agent}, ${formatRelativeDate(step.at)}`}
				/>
			))}
			<SettingsButtonRow label="Clear agent activity" onClick={() => void clear()} />
		</>
	);
}
