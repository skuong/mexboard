const canvasPrototype = CanvasRenderingContext2D.prototype;
const canvasFilter = Object.getOwnPropertyDescriptor(canvasPrototype, 'filter');

/** Takes canvas filters away, as WebKit has none. Put them back with `restoreCanvasFilters`. */
export function removeCanvasFilters() {
	Reflect.deleteProperty(canvasPrototype, 'filter');
}

export function restoreCanvasFilters() {
	if (canvasFilter) Object.defineProperty(canvasPrototype, 'filter', canvasFilter);
}
