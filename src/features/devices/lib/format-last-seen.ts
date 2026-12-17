const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "Seen 5 minutes ago", "Seen 3 days ago" and the like. */
export function formatLastSeen(lastSeenAt: number, now = Date.now()): string {
	const elapsed = Math.max(0, now - lastSeenAt);
	if (elapsed < MINUTE) return 'Seen just now';
	if (elapsed < HOUR) return `Seen ${pluralize(Math.floor(elapsed / MINUTE), 'minute')} ago`;
	if (elapsed < DAY) return `Seen ${pluralize(Math.floor(elapsed / HOUR), 'hour')} ago`;
	return `Seen ${pluralize(Math.floor(elapsed / DAY), 'day')} ago`;
}

function pluralize(count: number, unit: string): string {
	return `${count} ${unit}${count === 1 ? '' : 's'}`;
}
