export type PresentationTimer = {
	/** When the timer started, moved forward by the time spent paused. */
	startedAt: number;
	pausedAt: number | null;
};

export function startTimer(now: number): PresentationTimer {
	return { startedAt: now, pausedAt: null };
}

export function elapsedMs(timer: PresentationTimer, now: number): number {
	return Math.max(0, (timer.pausedAt ?? now) - timer.startedAt);
}

export function isSameTimer(a: PresentationTimer, b: PresentationTimer): boolean {
	return a.startedAt === b.startedAt && a.pausedAt === b.pausedAt;
}

export function togglePause(timer: PresentationTimer, now: number): PresentationTimer {
	return timer.pausedAt === null
		? { ...timer, pausedAt: now }
		: { startedAt: timer.startedAt + now - timer.pausedAt, pausedAt: null };
}

export function resetTimer(timer: PresentationTimer, now: number): PresentationTimer {
	return { startedAt: now, pausedAt: timer.pausedAt === null ? null : now };
}

export function formatElapsed(elapsed: number): string {
	const totalSeconds = Math.floor(elapsed / 1000);
	const minutes = Math.floor(totalSeconds / 60);
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return `${minutes}:${seconds}`;
}
