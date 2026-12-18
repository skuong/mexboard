import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

/** When the timer started, and when it was paused, if it is paused now. */
type TimerClock = { startedAt: number; pausedAt: number | null };

/** Time since the presentation started, which can be paused and reset. */
export function PresenterTimer() {
	const [clock, setClock] = useState<TimerClock>(() => ({ startedAt: Date.now(), pausedAt: null }));
	const [now, setNow] = useState(Date.now());
	const paused = clock.pausedAt !== null;

	useEffect(() => {
		const timer = window.setInterval(() => setNow(Date.now()), 500);
		return () => window.clearInterval(timer);
	}, []);

	const togglePause = () =>
		setClock(({ startedAt, pausedAt }) =>
			pausedAt === null
				? { startedAt, pausedAt: Date.now() }
				: { startedAt: startedAt + Date.now() - pausedAt, pausedAt: null },
		);
	const reset = () =>
		setClock(({ pausedAt }) => ({
			startedAt: Date.now(),
			pausedAt: pausedAt === null ? null : Date.now(),
		}));

	return (
		<div className="flex items-center gap-1">
			<span className="min-w-16 text-lg font-semibold tabular-nums">
				{formatElapsed((clock.pausedAt ?? now) - clock.startedAt)}
			</span>
			<Button
				variant="ghost"
				size="icon-sm"
				aria-label={paused ? 'Resume timer' : 'Pause timer'}
				onClick={togglePause}
			>
				{paused ? <Play /> : <Pause />}
			</Button>
			<Button variant="ghost" size="icon-sm" aria-label="Reset timer" onClick={reset}>
				<RotateCcw />
			</Button>
		</div>
	);
}

function formatElapsed(elapsedMs: number) {
	const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return `${minutes}:${seconds}`;
}
