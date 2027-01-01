import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import type { BinaryFileData } from '@excalidraw/excalidraw/types';
import { expect, it } from 'vitest';
import { middleColor, plainImageFile, recoloredImageColor } from '../testing/plain-image';
import { filesForDarkTheme } from './files-for-dark-theme';

const imageElement = (fileId: string) => ({ type: 'image', fileId }) as ExcalidrawElement;

async function colorOf({ dataURL }: BinaryFileData) {
	const image = new Image();
	image.src = dataURL;
	await image.decode();
	const canvas = document.createElement('canvas');
	canvas.width = image.naturalWidth;
	canvas.height = image.naturalHeight;
	canvas.getContext('2d')?.drawImage(image, 0, 0);
	return middleColor(canvas);
}

it('recolors the images the elements use and leaves the original files as they were', async () => {
	const used = plainImageFile('used');
	const original = { ...used };
	const files = { used, unused: plainImageFile('unused') };

	const shown = await filesForDarkTheme([imageElement('used')], files);

	expect(Object.keys(shown)).toEqual(['used']);
	expect(await colorOf(shown.used)).toEqual(recoloredImageColor());
	expect(files.used).toEqual(original);
});

it('recolors an image only once', async () => {
	const files = { photo: plainImageFile('photo') };
	const first = await filesForDarkTheme([imageElement('photo')], files);
	const second = await filesForDarkTheme([imageElement('photo')], files);
	expect(second.photo).toBe(first.photo);
});

it('leaves SVGs to follow the theme, and images it cannot read as they are', async () => {
	const logo = { ...plainImageFile('logo'), mimeType: 'image/svg+xml' } as BinaryFileData;
	const broken = { ...plainImageFile('broken'), dataURL: 'data:image/png;base64,AAAA' };
	const files = { logo, broken: broken as BinaryFileData };
	const shown = await filesForDarkTheme([imageElement('logo'), imageElement('broken')], files);
	expect(shown).toEqual(files);
});
