const FONT_FAMILY = 'Excalifont, Xiaolai, sans-serif';

let measuringContext: CanvasRenderingContext2D | null = null;

function textWidth(text: string, fontSize: number): number {
	measuringContext ??= document.createElement('canvas').getContext('2d');
	if (!measuringContext) return text.length * fontSize * 0.55;
	measuringContext.font = `${fontSize}px ${FONT_FAMILY}`;
	return measuringContext.measureText(text).width;
}

export function wrapLines(text: string, fontSize: number, maxWidth: number): string[] {
	const lines: string[] = [];
	for (const paragraph of text.split('\n')) {
		let line = '';
		for (const word of paragraph.split(/\s+/).filter(Boolean)) {
			const candidate = line ? `${line} ${word}` : word;
			if (line && textWidth(candidate, fontSize) > maxWidth) {
				lines.push(line);
				line = word;
			} else {
				line = candidate;
			}
		}
		lines.push(line);
	}
	return lines;
}
