import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { elapsedMs, formatElapsed } from '../../model/presentation-timer';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { presentationActions } from '../lib/presentation-actions';

/**
 * Time since the presentation started, which can be paused and reset. It is
 * shared with the other windows and the phone remote, so they all agree.
 */
export function PresenterTimer() {
	const timer = usePresentationSessionStore((state) => state.shared.timer);
	const [now, setNow] = useState(Date.now());
	const paused = timer.pausedAt !== null;

	useEffect(() => {
		const ticker = window.setInterval(() => setNow(Date.now()), 500);
		return () => window.clearInterval(ticker);
	}, []);

	return (
		<div className="flex items-center gap-1">
			<span className="min-w-16 text-lg font-semibold tabular-nums">
				{formatElapsed(elapsedMs(timer, now))}
			</span>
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
	);
}
