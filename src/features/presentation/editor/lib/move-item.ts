/** Returns a copy of the list with the item at `from` moved one place up or down. */
export function moveItem<T>(items: readonly T[], from: number, direction: -1 | 1): T[] {
	const to = from + direction;
	if (to < 0 || to >= items.length) return [...items];
	const next = [...items];
	[next[from], next[to]] = [next[to], next[from]];
	return next;
}
