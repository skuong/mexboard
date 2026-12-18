/** A PNG picture's size in pixels, read from its header. */
export function pngSize(png: Uint8Array): { width: number; height: number } {
	// The header chunk follows the 8-byte signature and its own length and type:
	// width at byte 16, height at byte 20, both big-endian.
	const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
	return { width: view.getUint32(16), height: view.getUint32(20) };
}
