export function clipTimestampToDate(timestamp: string): Date | null {
	const date = /^\d+$/.test(timestamp) ? new Date(Number(timestamp)) : new Date(timestamp);
	return Number.isNaN(date.getTime()) ? null : date;
}
