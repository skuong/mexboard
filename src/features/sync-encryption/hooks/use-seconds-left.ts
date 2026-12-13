import { useEffect, useState } from 'react';

/** Seconds until `expiresAt` (milliseconds since the epoch), updated every second. */
export function useSecondsLeft(expiresAt: number | null): number {
	const [now, setNow] = useState(Date.now());
	useEffect(() => {
		const timer = setInterval(() => setNow(Date.now()), 1000);
		return () => clearInterval(timer);
	}, []);
	return expiresAt ? Math.max(0, Math.round((expiresAt - now) / 1000)) : 0;
}

/** Formats seconds as `9:42`. */
export function formatMinutesAndSeconds(totalSeconds: number): string {
	const seconds = String(totalSeconds % 60).padStart(2, '0');
	return `${Math.floor(totalSeconds / 60)}:${seconds}`;
}
