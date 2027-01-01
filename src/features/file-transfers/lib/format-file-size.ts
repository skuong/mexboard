const UNITS = ['KB', 'MB', 'GB'];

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
