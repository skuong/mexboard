const NEAR_THE_LIMIT_SHARE = 0.8;

export function warnAboutUsage(used: number, limit: number | null): string | null {
	if (limit === null) return null;
	if (used >= limit) return 'At the limit.';
	return used >= limit * NEAR_THE_LIMIT_SHARE ? 'Near the limit.' : null;
}
