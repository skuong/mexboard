import { Presentation } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useSlideRulesDraft } from '@/features/agents/hooks/use-slide-rules-draft';
import { LONGEST_SLIDE_RULES } from '@/features/agents/settings/slide-rules-setting';
import { SettingsRow } from '@/features/preferences/components/settings-row';

const LABEL = 'Your rules for slides';

export function SlideRulesRow() {
	const { rules, changeRules, finishTyping } = useSlideRulesDraft();

	return (
		<div>
			<SettingsRow
				icon={Presentation}
				label={LABEL}
				description="Agents follow these before Mexboard's own design guide"
			/>
			<div className="px-3 pb-3">
				<Textarea
					value={rules}
					onChange={(event) => changeRules(event.target.value)}
					onBlur={finishTyping}
					maxLength={LONGEST_SLIDE_RULES}
					aria-label={LABEL}
					placeholder="Write in Khmer. End every deck with one question for the audience."
					className="max-h-48 text-sm"
				/>
			</div>
		</div>
	);
}
