import { mockIPC, mockWindows } from '@tauri-apps/api/mocks';

type IpcArgs = Record<string, unknown>;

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
export function installFakeTauri() {
	const settings = new Map<string, unknown>();
	const savedDrawings = new Map<string, string>();
	mockWindows('draw');
	pretendToRunOnLinux();
	mockIPC(
		(command, payload) => {
			const args = (payload ?? {}) as IpcArgs;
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
				case 'drawing_exists':
					return savedDrawings.has(String(args.fileName));
				case 'read_drawing':
					return savedDrawings.get(String(args.fileName)) ?? null;
				case 'save_drawing':
					savedDrawings.set(String(args.fileName), String(args.content));
					return null;
				case 'plugin:window|available_monitors':
					return [];
				default:
					return command.startsWith('list') ? [] : null;
			}
		},
		{ shouldMockEvents: true },
	);
}
