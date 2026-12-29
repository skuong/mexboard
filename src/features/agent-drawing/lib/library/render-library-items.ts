import { convertToExcalidrawElements, exportToCanvas } from '@excalidraw/excalidraw';
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type {
	RenderedLibraryItems_Deserialize,
	RenderLibraryItemsParams_Serialize,
} from '@/bindings';
import {
	findLibraryEntry,
	type LibraryEntry,
} from '@/features/drawing-library/lib/library-entries';
import { readLibraryEntries } from '@/features/drawing-library/lib/read-library-entries';
import { fitInto } from '../elements/fit-into';
import { withFreshIds } from '../elements/with-fresh-ids';
import { parseIconName } from '../icons/icon-name';
import { DrawingJobFailure } from '../job-failure';
import { describeLibraryEntry } from './describe-library-entry';
import { searchEntries } from './list-library-items';

const ITEMS_PER_PICTURE = 24;
const COLUMNS = 6;
const CELL = 200;
const ITEM_SIZE = 140;
const NUMBER_SIZE = 20;

/** A picture of library items in a grid, each with its number under it. */
export async function renderLibraryItems({
	items = [],
	search,
	offset,
}: RenderLibraryItemsParams_Serialize): Promise<RenderedLibraryItems_Deserialize> {
	const entries = await readLibraryEntries();
	const chosen =
		items.length > 0
			? items.map((item) => pickEntry(entries, item))
			: searchEntries(entries, search);
	const start = offset ?? 0;
	const shown = chosen.slice(start, start + ITEMS_PER_PICTURE);
	if (shown.length === 0) {
		throw new DrawingJobFailure(
			'invalidRequest',
			'No library items to show.',
			'Search with fewer words, or add a library with `mxb library add` or add_library.',
		);
	}
	const canvas = await exportToCanvas({
		elements: shown.flatMap(drawCell),
		files: null,
		appState: { exportBackground: true, viewBackgroundColor: '#ffffff' },
		exportPadding: 20,
	});
	return {
		pngBase64: canvas.toDataURL('image/png').split(',', 2)[1] ?? '',
		width: canvas.width,
		height: canvas.height,
		items: shown.map(describeLibraryEntry),
		total: chosen.length,
	};
}

function pickEntry(entries: readonly LibraryEntry[], item: string): LibraryEntry {
	const entry = findLibraryEntry(entries, parseIconName(item)?.name ?? item);
	if (entry) return entry;
	throw new DrawingJobFailure(
		'iconNotFound',
		`The person's library has no item "${item}".`,
		'List the items with `mxb library list` or list_library_items.',
	);
}

function drawCell({ elements }: LibraryEntry, index: number): ExcalidrawElement[] {
	const x = (index % COLUMNS) * CELL;
	const y = Math.floor(index / COLUMNS) * CELL;
	const area = { x: x + (CELL - ITEM_SIZE) / 2, y, width: ITEM_SIZE, height: ITEM_SIZE };
	const number = convertToExcalidrawElements([
		{
			type: 'text',
			text: String(index + 1),
			x: x + CELL / 2,
			y: y + ITEM_SIZE + 12,
			fontSize: NUMBER_SIZE,
			textAlign: 'center',
		},
	]);
	return [...fitInto(withFreshIds(elements), area), ...number];
}
