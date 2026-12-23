/**
 * A clip's `created_at` or `updated_at` as a date. They are kept as text
 * holding milliseconds since 1970; very old rows may still hold RFC 3339.
 * `null` when the text is neither.
 */
export function clipTimestampToDate(timestamp: string): Date | null {
	const date = /^\d+$/.test(timestamp) ? new Date(Number(timestamp)) : new Date(timestamp);
	return Number.isNaN(date.getTime()) ? null : date;
}
