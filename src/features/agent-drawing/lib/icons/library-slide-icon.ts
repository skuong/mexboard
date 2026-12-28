import {
	findLibraryEntry,
	type LibraryEntry,
} from '@/features/drawing-library/lib/library-entries';
import { fitInto } from '../elements/fit-into';
import { withFreshIds } from '../elements/with-fresh-ids';
import type { IconProblem, SlideIcon } from './slide-icon';

export function librarySlideIcon(
	name: string,
	entries: readonly LibraryEntry[],
): SlideIcon | IconProblem {
	const entry = findLibraryEntry(entries, name);
	if (!entry) {
		return {
			problem: `The person's library has no item named "${name}".`,
			hint: 'List the items with `mxb library list` or list_library_items.',
		};
	}
	return {
		drawIn: (area) => ({ elements: fitInto(withFreshIds(entry.elements), area), files: {} }),
	};
}
