/** Lets "bug" stand for "bug-off" and "bug-play" too, which leaves room for other ideas. */
export function withoutCousins(names: readonly string[]): string[] {
	const kept: string[] = [];
	for (const name of names) {
		const isCousin = kept.some(
			(other) =>
				name.startsWith(`${other}-`) || name.endsWith(`-${other}`) || other.startsWith(`${name}-`),
		);
		if (!isCousin) kept.push(name);
	}
	return kept;
}
