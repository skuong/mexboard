/** The time since the presentation started, which can be paused and reset. */
export type PresentationTimer = {
	/** When the timer started, moved forward by the time spent paused. */
	startedAt: number;
	/** When it was paused, or null while it runs. */
	pausedAt: number | null;
};

export function startTimer(now: number): PresentationTimer {
	return { startedAt: now, pausedAt: null };
}

export function elapsedMs(timer: PresentationTimer, now: number): number {
	return Math.max(0, (timer.pausedAt ?? now) - timer.startedAt);
}

export function togglePause(timer: PresentationTimer, now: number): PresentationTimer {
	return timer.pausedAt === null
		? { ...timer, pausedAt: now }
		: { startedAt: timer.startedAt + now - timer.pausedAt, pausedAt: null };
}

/** Back to zero, staying paused if it was paused. */
export function resetTimer(timer: PresentationTimer, now: number): PresentationTimer {
	return { startedAt: now, pausedAt: timer.pausedAt === null ? null : now };
}

/** Minutes and seconds, such as "4:12". */
export function formatElapsed(elapsed: number): string {
	const totalSeconds = Math.floor(elapsed / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return `${minutes}:${seconds}`;
}
