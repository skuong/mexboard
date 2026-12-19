/** Bytes turned to text this many at a time, which stays well under the call stack's limit. */
const CHUNK_SIZE = 0x8000;

/** Encodes bytes as base64, the way files are passed to the app's own commands. */
export function toBase64(bytes: Uint8Array): string {
	let binary = '';
	for (let start = 0; start < bytes.length; start += CHUNK_SIZE) {
		binary += String.fromCharCode(...bytes.subarray(start, start + CHUNK_SIZE));
	}
	return btoa(binary);
}
