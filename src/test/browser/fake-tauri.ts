import { emit } from '@tauri-apps/api/event';
import { mockIPC, mockWindows } from '@tauri-apps/api/mocks';
import type { InstalledFont } from '@/bindings';

type IpcArgs = Record<string, unknown>;

const INSTALLED_FONTS: InstalledFont[] = [
	{ family: 'Arimo', drawsKhmer: false, drawsLatin: true },
	{ family: 'Kantumruy Pro', drawsKhmer: true, drawsLatin: true },
];

export const TEMPLATE_FILE_NAME = 'The life of a star.excalidraw';
const KEEPS_ITS_COLORS = JSON.stringify({ elements: [], mexboard: { keepsColors: true } });

/** What the Tauri OS plugin reads when code asks which platform it runs on. */
export function pretendToRunOnLinux() {
	Object.assign(window, {
		__TAURI_OS_PLUGIN_INTERNALS__: { platform: 'linux', os_type: 'linux', family: 'unix' },
	});
}

/**
 * Stands in for Mexboard's Rust side in a browser test: the Draw window's
 * label, its settings store and its drawings folder, all in memory.
 */
export function installFakeTauri(savedSettings: IpcArgs = {}) {
	const settings = new Map(Object.entries(savedSettings));
	const calls: string[] = [];
	const openedUrls: string[] = [];
	const savedDrawings = new Map<string, string>();
	const previews = new Map<string, unknown>();
	mockWindows('draw');
	pretendToRunOnLinux();
	mockIPC(
		(command, payload) => {
			const args = (payload ?? {}) as IpcArgs;
			calls.push(command);
			switch (command) {
				case 'plugin:store|load':
					return 1;
				case 'plugin:store|get':
					return settings.has(String(args.key))
						? [settings.get(String(args.key)), true]
						: [null, false];
				case 'plugin:store|set':
					settings.set(String(args.key), args.value);
					return null;
				case 'list_installed_fonts':
					return INSTALLED_FONTS;
				case 'drawing_exists':
					return savedDrawings.has(String(args.fileName));
				case 'read_drawing':
					return savedDrawings.get(String(args.fileName)) ?? null;
				case 'save_drawing':
					savedDrawings.set(String(args.fileName), String(args.content));
					previews.set(String(args.fileName), args.thumbnail);
					return null;
				case 'save_drawing_content':
					savedDrawings.set(String(args.fileName), String(args.content));
					return null;
				case 'list_drawings':
					return Array.from(savedDrawings.keys(), (fileName) => ({
						fileName,
						modifiedAt: '2026-12-20T10:00:00Z',
					}));
				case 'rename_drawing': {
					const newFileName = `${args.newName}.excalidraw`;
					if (savedDrawings.has(newFileName))
						throw `A drawing named "${newFileName}" already exists`;
					savedDrawings.set(newFileName, savedDrawings.get(String(args.fileName)) ?? '');
					savedDrawings.delete(String(args.fileName));
					void emit('drawings::changed');
					return newFileName;
				}
				case 'create_drawing_from_template':
					savedDrawings.set(TEMPLATE_FILE_NAME, KEEPS_ITS_COLORS);
					return TEMPLATE_FILE_NAME;
				case 'delete_drawing':
					savedDrawings.delete(String(args.fileName));
					void emit('drawings::changed');
					return null;
				case 'plugin:opener|open_url':
					openedUrls.push(String(args.url));
					return null;
				case 'plugin:window|available_monitors':
					return [];
				default:
					return command.startsWith('list') ? [] : null;
			}
		},
		{ shouldMockEvents: true },
	);
	return { savedDrawings, previews, calls, openedUrls };
}
