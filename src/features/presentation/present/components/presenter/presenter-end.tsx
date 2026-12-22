import { ArrowLeft, RotateCcw, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { panelTransition } from '@/lib/motion-tokens';
import { elapsedMs, formatElapsed } from '../../../model/presentation-timer';
import type { RehearsalTimings } from '../../../model/rehearsal-timings';
import type { PreparedShow } from '../../../player/lib/prepare-show';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { presentationActions } from '../../lib/presentation-actions';
import { usePresenterTargetStore } from '../../stores/presenter-target-store';
import { RehearsalSummary } from './rehearsal-summary';

type PresenterEndProps = {
	show: PreparedShow;
	/** The time on each slide, after a rehearsal; null after a real presentation. */
	rehearsalTimings: RehearsalTimings | null;
};

/** After the last click: the room sees a quiet end screen, and the presenter sees how it went. */
export function PresenterEnd({ show, rehearsalTimings }: PresenterEndProps) {
	const timer = usePresentationSessionStore((state) => state.shared.timer);
	const targetMinutes = usePresenterTargetStore((state) => state.targetMinutes);
	const elapsed = elapsedMs(timer, Date.now());
	const againstTarget = targetMinutes
		? elapsed <= targetMinutes * 60_000
			? `, within your ${targetMinutes} minutes`
			: `, over your ${targetMinutes} minutes`
		: '';

	return (
		<motion.div
			className="flex size-full flex-col items-center justify-center gap-3 rounded-2xl border bg-card p-8 text-center"
			initial={{ opacity: 0, y: 10 }}
			animate={{ opacity: 1, y: 0 }}
			transition={panelTransition}
		>
			<p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
				{rehearsalTimings ? 'End of the rehearsal' : 'End of the presentation'}
			</p>
			<h2 className="text-2xl font-semibold">
				Finished in {formatElapsed(elapsed)}
				{againstTarget}
			</h2>
			<p className="text-sm text-muted-foreground">
				{rehearsalTimings
					? 'This was a rehearsal, so nobody else saw it.'
					: 'The room sees the end screen.'}{' '}
				Press ← to go back to the last slide.
			</p>
			{rehearsalTimings && <RehearsalSummary show={show} timings={rehearsalTimings} />}
			<div className="mt-3 flex flex-wrap justify-center gap-2">
				<Button variant="outline" onClick={presentationActions.previous}>
					<ArrowLeft data-icon="inline-start" />
					Back to the last slide
				</Button>
				<Button variant="outline" onClick={presentationActions.restart}>
					<RotateCcw data-icon="inline-start" />
					Start again
				</Button>
				<Button onClick={() => void presentationActions.end()}>
					<X data-icon="inline-start" />
					Close the presentation
				</Button>
			</div>
		</motion.div>
	);
}
