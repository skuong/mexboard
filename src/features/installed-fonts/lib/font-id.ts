const FIRST_INSTALLED_FONT_ID = 10_000;
const FNV_OFFSET = 0x811c9dc5;
const FNV_PRIME = 0x01000193;

export function fontIdOf(family: string): number {
	let hash = FNV_OFFSET;
	for (const byte of new TextEncoder().encode(family.toLowerCase())) {
		hash = Math.imul(hash ^ byte, FNV_PRIME) >>> 0;
	}
	return FIRST_INSTALLED_FONT_ID + hash;
}

export const isInstalledFontId = (id: number) => id >= FIRST_INSTALLED_FONT_ID;
