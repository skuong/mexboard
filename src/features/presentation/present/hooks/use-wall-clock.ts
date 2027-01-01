import { useEffect, useState } from 'react';

export function useWallClock(): number {
	const [now, setNow] = useState(Date.now());
	useEffect(() => {
		const ticker = window.setInterval(() => setNow(Date.now()), 500);
		return () => window.clearInterval(ticker);
	}, []);
	return now;
}
