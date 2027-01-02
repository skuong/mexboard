export const sortByImportance = (names: string[], namesUsedDirectly: string[]) =>
	names.toSorted(
		(left, right) =>
			Number(namesUsedDirectly.includes(right)) - Number(namesUsedDirectly.includes(left)) ||
			left.length - right.length ||
			left.localeCompare(right, 'en'),
	);
