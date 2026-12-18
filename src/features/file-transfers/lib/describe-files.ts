import type { TransferFile } from '@/bindings';

/** "photo.jpg", or "photo.jpg and 2 more", for a card's title. */
export function describeFiles(files: TransferFile[]): string {
	const [first, ...rest] = files;
	if (!first) return 'No files';
	return rest.length === 0 ? first.name : `${first.name} and ${rest.length} more`;
}

/** "Bob's phone", "Bob's phone and Work laptop", or "Bob's phone and 2 others". */
export function listDeviceNames(names: string[]): string {
	if (names.length <= 2) return names.join(' and ');
	return `${names[0]} and ${names.length - 1} others`;
}
