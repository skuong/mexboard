export function recolorCanvas(
	canvas: HTMLCanvasElement,
	recolorPixels: (pixels: Uint8ClampedArray) => void,
) {
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Could not recolor a picture for the dark theme');
	const content = context.getImageData(0, 0, canvas.width, canvas.height);
	recolorPixels(content.data);
	context.putImageData(content, 0, 0);
}
