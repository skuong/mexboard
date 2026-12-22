const EXTENSION = /\.excalidraw$/i;
const NOT_ALLOWED_IN_NAMES = /[\\/:*?"<>|]/;

/**
 * The file name for a name someone typed, with the `.excalidraw` extension, or
 * null when it can't be a file name. An extension already typed keeps its
 * casing, so files made elsewhere round-trip.
 */
export function toDrawingFileName(requestedName: string): string | null {
	const trimmed = requestedName.trim();
	const typedExtension = trimmed.match(EXTENSION)?.[0];
	const extension = typedExtension ?? '.excalidraw';
	const stem = (typedExtension ? trimmed.slice(0, -typedExtension.length) : trimmed).trim();
	if (!stem || stem === '.' || stem === '..' || NOT_ALLOWED_IN_NAMES.test(stem)) return null;
	return `${stem}${extension}`;
}

/** A date and time name for a drawing saved before anyone named it. */
export function timestampDrawingName(date = new Date()): string {
	const pad = (value: number) => String(value).padStart(2, '0');
	const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
	const time = `${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`;
	return `${day}_${time}`;
}

/** "Untitled drawing", or "Untitled drawing 2" and so on when that name is taken. */
export async function firstFreeName(
	baseName: string,
	isTaken: (fileName: string) => Promise<boolean>,
	maxTries = 50,
): Promise<string> {
	for (let number = 1; number <= maxTries; number++) {
		const name = number === 1 ? baseName : `${baseName} ${number}`;
		const fileName = toDrawingFileName(name);
		if (fileName && !(await isTaken(fileName))) return name;
	}
	return timestampDrawingName();
}
