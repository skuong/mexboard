import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { commands, type GlobalShortcutAction } from '@/bindings';
import { Button } from '@/components/ui/button';
import { ShortcutStep } from '@/features/first-run/components/shortcut-step';
import { StepDots } from '@/features/first-run/components/step-dots';
import { useFirstRun } from '@/features/first-run/hooks/use-first-run';
import { useTrackShortcutPresses } from '@/features/first-run/hooks/use-track-shortcut-presses';
import { useRefreshShortcutStatusOnPress } from '@/features/hotkey/hooks/use-global-shortcut-status';

const STEPS: { action: GlobalShortcutAction; next: string }[] = [
	{ action: 'toggleWindowVisibility', next: 'Next: Paste in order' },
	{ action: 'pasteHistoryInOrder', next: 'Done' },
];

/** The setup Mexboard shows the first time it opens, so its shortcuts work from day one. */
export function FirstRunOverlay() {
	const { isShowing, finish } = useFirstRun();
	if (!isShowing) return null;
	return <FirstRunSteps onFinish={finish} />;
}

function FirstRunSteps({ onFinish }: { onFinish: () => void }) {
	const [stepIndex, setStepIndex] = useState(0);
	useTrackShortcutPresses();
	useRefreshShortcutStatusOnPress();
	useShowOnShortcutPress();
	const step = STEPS[stepIndex];
	const isLastStep = stepIndex === STEPS.length - 1;

	const goToNextStep = () => (isLastStep ? onFinish() : setStepIndex(stepIndex + 1));

	return (
		<div
			role="dialog"
			aria-label="Set up Mexboard"
			className="absolute inset-0 z-50 flex flex-col gap-5 overflow-y-auto bg-background px-5 pt-6 pb-4"
		>
			<StepDots current={stepIndex} total={STEPS.length} />
			<div className="flex-1">
				<ShortcutStep key={step.action} action={step.action} />
			</div>
			<div className="flex items-center justify-between">
				<Button variant="ghost" onClick={onFinish}>
					Skip for now
				</Button>
				<Button variant="secondary" onClick={goToNextStep}>
					{step.next}
					{!isLastStep && <ArrowRight className="size-3.5" />}
				</Button>
			</div>
		</div>
	);
}

/** While the setup is open, the show-or-hide shortcut shows Mexboard and never hides it. */
function useShowOnShortcutPress() {
	useEffect(() => {
		void commands.setShortcutPressCheck(true);
		return () => {
			void commands.setShortcutPressCheck(false);
		};
	}, []);
}
