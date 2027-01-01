const canvasPrototype = CanvasRenderingContext2D.prototype;
const canvasFilter = Object.getOwnPropertyDescriptor(canvasPrototype, 'filter');

export function removeCanvasFilters() {
	Reflect.deleteProperty(canvasPrototype, 'filter');
}

export function restoreCanvasFilters() {
	if (canvasFilter) Object.defineProperty(canvasPrototype, 'filter', canvasFilter);
}
