import { useEffect, useState } from 'react';

/** The current time, updated twice a second. */
export function useWallClock(): number {
	const [now, setNow] = useState(Date.now());
	useEffect(() => {
		const ticker = window.setInterval(() => setNow(Date.now()), 500);
		return () => window.clearInterval(ticker);
	}, []);
	return now;
}
