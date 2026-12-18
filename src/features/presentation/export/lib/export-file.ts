/** A finished export, ready to save. */
export type ExportFile = {
	/** The name to save it under, with its extension. */
	name: string;
	bytes: Uint8Array;
};

export async function blobBytes(blob: Blob): Promise<Uint8Array> {
	return new Uint8Array(await blob.arrayBuffer());
}

/** A Blob for bytes, such as a page picture to put in another file. */
export function bytesBlob(bytes: Uint8Array, type: string): Blob {
	return new Blob([bytes as Uint8Array<ArrayBuffer>], { type });
}
