/** The ids from `fromId` to `toId`, both included, in the direction the user went. */
export function idsBetween(ids: readonly number[], fromId: number | null, toId: number): number[] {
	const from = fromId === null ? -1 : ids.indexOf(fromId);
	const to = ids.indexOf(toId);
	if (from === -1 || to === -1) return [toId];
	return from <= to ? ids.slice(from, to + 1) : ids.slice(to, from + 1).reverse();
}
