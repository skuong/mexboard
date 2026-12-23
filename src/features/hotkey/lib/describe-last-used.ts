/**
 * When a shortcut last worked, from the YYYY-MM-DD day Mexboard saves: "today",
 * "yesterday" or the date.
 */
export function describeLastUsed(day: string, today = new Date()): string {
	const [year, month, date] = day.split('-').map(Number);
	const lastUsed = new Date(year, month - 1, date);
	const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
	const daysAgo = Math.round((startOfToday.getTime() - lastUsed.getTime()) / 86_400_000);
	if (daysAgo === 0) return 'today';
	if (daysAgo === 1) return 'yesterday';
	return lastUsed.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}
