import { platform } from '@tauri-apps/plugin-os';

/**
 * An address on Mexboard's `image://` protocol, such as `/full?id=4`. Windows
 * webviews reach custom protocols over http instead.
 */
export function imageProtocolUrl(path: string, params: Record<string, string | number>): string {
	const base = platform() === 'windows' ? 'http://image.localhost' : 'image://localhost';
	const query = new URLSearchParams(
		Object.entries(params).map(([name, value]) => [name, String(value)]),
	);
	return `${base}${path}?${query}`;
}
