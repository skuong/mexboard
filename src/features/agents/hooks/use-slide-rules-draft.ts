import { useDebouncer } from '@tanstack/react-pacer';
import { useState } from 'react';
import { slideRulesSetting } from '@/features/agents/settings/slide-rules-setting';
import { useStoredSetting } from '@/features/preferences/hooks/use-stored-setting';

const SAVE_AFTER_TYPING_STOPS_MS = 500;

export function useSlideRulesDraft() {
	const { value: savedRules, setValue: setSavedRules } = useStoredSetting(slideRulesSetting);
	const [typedRules, setTypedRules] = useState<string | null>(null);
	const rulesSaver = useDebouncer((rules: string) => setSavedRules(rules.trim()), {
		wait: SAVE_AFTER_TYPING_STOPS_MS,
		onUnmount: (saver) => saver.flush(),
	});

	const changeRules = (rules: string) => {
		setTypedRules(rules);
		rulesSaver.maybeExecute(rules);
	};

	const finishTyping = () => {
		rulesSaver.flush();
		setTypedRules(null);
	};

	return { rules: typedRules ?? savedRules ?? '', changeRules, finishTyping };
}
