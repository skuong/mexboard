const UNITS = ['KB', 'MB', 'GB'];

/** A size as people read it: 840 KB, 3.2 MB, 182 MB. Uses 1000s, as file managers do. */
export function formatFileSize(bytes: number): string {
	if (bytes < 1000) return `${bytes} B`;
	let size = bytes;
	let unit = -1;
	while (size >= 1000 && unit < UNITS.length - 1) {
		size /= 1000;
		unit++;
	}
	const rounded = size < 10 ? size.toFixed(1) : Math.round(size).toString();
	return `${rounded.replace(/\.0$/, '')} ${UNITS[unit]}`;
}
