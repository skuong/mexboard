import { Pause, Play, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { elapsedMs, formatElapsed } from '../../../model/presentation-timer';
import { usePresentationSessionStore } from '../../../stores/presentation-session-store';
import { useWallClock } from '../../hooks/use-wall-clock';
import { presentationActions } from '../../lib/presentation-actions';
import { usePresenterTargetStore } from '../../stores/presenter-target-store';
import { TargetPicker } from './target-picker';

/** The time of day, how long the talk has run against its target, and how far through the deck it is. */
export function PresenterClock({ slideShare }: { slideShare: number }) {
	const timer = usePresentationSessionStore((state) => state.shared.timer);
	const targetMinutes = usePresenterTargetStore((state) => state.targetMinutes);
	const now = useWallClock();
	const elapsed = elapsedMs(timer, now);
	const timeShare = targetMinutes ? elapsed / (targetMinutes * 60_000) : null;
	const paused = timer.pausedAt !== null;

	return (
		<div className="flex flex-col items-center gap-1">
			<div className="flex items-center gap-3">
				<span className="text-sm text-muted-foreground tabular-nums">
					{new Date(now).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
				</span>
				<span
					className={cn(
						'text-xl font-semibold tabular-nums',
						timeShare !== null && timeShare > 1 && 'text-destructive',
						timeShare !== null && timeShare > 0.9 && timeShare <= 1 && 'text-amber-500',
					)}
				>
					{formatElapsed(elapsed)}
				</span>
				<TargetPicker />
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label={paused ? 'Resume timer' : 'Pause timer'}
					onClick={presentationActions.toggleTimerPause}
				>
					{paused ? <Play /> : <Pause />}
				</Button>
				<Button
					variant="ghost"
					size="icon-sm"
					aria-label="Reset timer"
					onClick={presentationActions.resetTimer}
				>
					<RotateCcw />
				</Button>
			</div>
			{timeShare !== null && (
				<span
					className="relative h-1 w-48 overflow-hidden rounded-full bg-muted"
					title="Time used, and the mark for how far through the slides you are"
				>
					<span
						className="absolute inset-y-0 left-0 rounded-full bg-primary/70"
						style={{ width: `${Math.min(timeShare, 1) * 100}%` }}
					/>
					<span
						className="absolute inset-y-[-2px] w-0.5 bg-foreground"
						style={{ left: `${slideShare * 100}%` }}
					/>
				</span>
			)}
		</div>
	);
}
