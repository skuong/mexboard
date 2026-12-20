import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
	PUBLISH_STEPS,
	type PublishStep,
	usePublishDialogStore,
} from '../../stores/publish-dialog-store';

const STEP_NAMES: Record<PublishStep, string> = {
	details: 'Details',
	audience: 'Who sees it',
	check: 'Check',
};

/** The three steps in a row, with the current one marked and earlier ones ticked. */
export function PublishStepRail() {
	const currentIndex = usePublishDialogStore((state) => PUBLISH_STEPS.indexOf(state.step));

	return (
		<ol className="flex items-center gap-2 text-sm">
			{PUBLISH_STEPS.map((step, index) => {
				const isDone = index < currentIndex;
				const isCurrent = index === currentIndex;
				return (
					<li
						key={step}
						aria-current={isCurrent ? 'step' : undefined}
						className={cn(
							'flex items-center gap-2 text-muted-foreground',
							isCurrent && 'font-medium text-foreground',
							index > 0 && 'before:h-px before:w-6 before:bg-border',
						)}
					>
						<span
							className={cn(
								'grid size-5 place-items-center rounded-full border text-xs',
								isCurrent && 'border-primary bg-primary text-primary-foreground',
								isDone && 'border-primary text-primary',
							)}
						>
							{isDone ? <Check className="size-3" /> : index + 1}
						</span>
						{STEP_NAMES[step]}
					</li>
				);
			})}
		</ol>
	);
}
