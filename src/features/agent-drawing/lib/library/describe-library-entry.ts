import { getCommonBounds } from '@excalidraw/excalidraw';
import type { LibraryItemView_Deserialize } from '@/bindings';
import type { LibraryEntry } from '@/features/drawing-library/lib/library-entries';
import { formatIconName } from '../icons/icon-name';

const LONGEST_TEXT = 80;

export function describeLibraryEntry(entry: LibraryEntry): LibraryItemView_Deserialize {
	const [minX, minY, maxX, maxY] = getCommonBounds(entry.elements);
	const { text } = entry;
	return {
		icon: formatIconName('library', entry.key),
		name: entry.name,
		text: (text.length > LONGEST_TEXT ? `${text.slice(0, LONGEST_TEXT)}…` : text) || null,
		width: Math.round(maxX - minX),
		height: Math.round(maxY - minY),
	};
}
