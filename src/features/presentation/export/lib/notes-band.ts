/** Text size of the notes, as a share of the page's width. */
const TEXT_SIZE_SHARE = 1 / 64;
const LINE_HEIGHT = 1.4;
const BAND_COLOR = '#ffffff';
const RULE_COLOR = '#e4e4e7';
const TEXT_COLOR = '#3f3f46';

/**
 * Puts the speaker notes in a white band under a page's picture. The notes are
 * drawn with the system's fonts, so text in any language shows as typed.
 */
export async function withNotesBand(picture: Blob, notes: string): Promise<Blob> {
	const image = await createImageBitmap(picture);
	const fontSize = Math.round(image.width * TEXT_SIZE_SHARE);
	const padding = fontSize * 1.5;
	const font = `${fontSize}px system-ui, sans-serif`;
	const lines = wrapText(notes, font, image.width - padding * 2);
	const bandHeight = Math.ceil(padding * 2 + lines.length * fontSize * LINE_HEIGHT);

	const canvas = document.createElement('canvas');
	canvas.width = image.width;
	canvas.height = image.height + bandHeight;
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Mexboard could not draw the speaker notes.');
	context.drawImage(image, 0, 0);
	context.fillStyle = BAND_COLOR;
	context.fillRect(0, image.height, image.width, bandHeight);
	context.fillStyle = RULE_COLOR;
	context.fillRect(0, image.height, image.width, Math.max(1, fontSize / 12));
	context.font = font;
	context.fillStyle = TEXT_COLOR;
	context.textBaseline = 'top';
	lines.forEach((line, index) => {
		context.fillText(line, padding, image.height + padding + index * fontSize * LINE_HEIGHT);
	});
	image.close();
	return canvasPng(canvas);
}

function canvasPng(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) =>
			blob ? resolve(blob) : reject(new Error('Mexboard could not draw the speaker notes.')),
		);
	});
}

/** Breaks text into lines that fit a width, keeping the writer's own line breaks. */
function wrapText(text: string, font: string, maxWidth: number): string[] {
	const context = document.createElement('canvas').getContext('2d');
	if (!context) return text.split('\n');
	context.font = font;
	const fits = (line: string) => context.measureText(line).width <= maxWidth;
	return text.split('\n').flatMap((paragraph) => wrapParagraph(paragraph, fits));
}

// Words split where the language breaks them, which also works for languages
// written without spaces. A word wider than the page splits between letters.
const words = new Intl.Segmenter(undefined, { granularity: 'word' });
const letters = new Intl.Segmenter(undefined, { granularity: 'grapheme' });

function wrapParagraph(paragraph: string, fits: (line: string) => boolean): string[] {
	const lines: string[] = [];
	let line = '';
	for (const { segment: word } of words.segment(paragraph)) {
		if (fits(line + word)) {
			line += word;
			continue;
		}
		if (line.trim()) lines.push(line.trimEnd());
		line = '';
		for (const { segment: letter } of letters.segment(word.trimStart())) {
			if (!fits(line + letter) && line) {
				lines.push(line);
				line = '';
			}
			line += letter;
		}
	}
	lines.push(line.trimEnd());
	return lines;
}
