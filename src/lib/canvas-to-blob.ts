export function canvasToBlob(
	canvas: HTMLCanvasElement,
	mimeType = 'image/png',
	quality?: number,
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob(
			(blob) => (blob ? resolve(blob) : reject(new Error('The canvas gave no image'))),
			mimeType,
			quality,
		);
	});
}
