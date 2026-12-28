import { mockIPC, mockWindows } from '@tauri-apps/api/mocks';
import type { ClipSeparator } from '@/bindings';
import { pretendToRunOnLinux } from './fake-tauri';

export type FakeClip = { id: number; content: string; is_favorite: boolean };

type PasteTogetherArgs = { ids: number[]; separator: ClipSeparator };
export type PageArgs = { query: string; pinnedOnly: boolean; limit: number; offset: number };

/**
 * Stands in for the Rust side of the clipboard list. `clips` are the saved
 * ones, newest first, and tests read the rest to see what was pasted. A page
 * of clips is answered once `beforeRead` resolves, and can't be read when it
 * rejects with a message, as a Rust command does.
 */
export function installFakeClipboardHistory(
	clips: FakeClip[],
	beforeRead: (request: PageArgs) => Promise<void> = () => Promise.resolve(),
) {
	const pastedIds: number[] = [];
	const pastedTogether: PasteTogetherArgs[] = [];
	const linedUpIds: number[] = [];
	const pinned = () => clips.filter((clip) => clip.is_favorite);
	const [newestId] = clips.map((clip) => clip.id);
	const pinnedFirst = () => [
		...clips.filter((clip) => clip.id === newestId),
		...pinned().filter((clip) => clip.id !== newestId),
		...clips.filter((clip) => clip.id !== newestId && !clip.is_favorite),
	];
	const readPage = async (listed: FakeClip[], request: PageArgs) => {
		await beforeRead(request);
		const { limit, offset } = request;
		return {
			items: listed.slice(offset, offset + limit).map((clip) => ({ ...clip })),
			total: listed.length,
		};
	};

	mockWindows('main');
	pretendToRunOnLinux();
	mockIPC(
		(command, payload) => {
			const args = payload as PageArgs & PasteTogetherArgs & { id: number };
			switch (command) {
				case 'get_all_clipboard_items':
					return readPage(pinnedFirst(), args);
				case 'get_pinned_clipboard_items':
					return readPage(pinned(), args);
				case 'search_clipboard_items': {
					const searched = args.pinnedOnly ? pinned() : clips;
					return readPage(
						searched.filter((clip) => clip.content.includes(args.query)),
						args,
					);
				}
				case 'toggle_clipboard_item_favorite': {
					const clip = clips.find(({ id }) => id === args.id);
					if (!clip) throw `No clip ${args.id}`;
					clip.is_favorite = !clip.is_favorite;
					return clip.is_favorite;
				}
				case 'paste_clipboard_to_other_app':
					pastedIds.push(args.id);
					return null;
				case 'paste_clips_to_other_app':
					pastedTogether.push({ ids: args.ids, separator: args.separator });
					return null;
				case 'line_up_clips_to_paste':
					linedUpIds.push(...args.ids);
					return null;
				case 'plugin:store|load':
					return 1;
				case 'plugin:store|get':
					return [null, false];
				default:
					return null;
			}
		},
		{ shouldMockEvents: true },
	);

	return { pastedIds, pastedTogether, linedUpIds };
}
