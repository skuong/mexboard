import { convertToExcalidrawElements } from '@excalidraw/excalidraw';
import { expect, it } from 'vitest';
import {
	imageSkeleton,
	middleColor,
	plainImageFile,
	recoloredImageColor,
} from '@/features/drawing-image-colors/testing/plain-image';
import { drawSlideThumbnail } from './draw-slide-thumbnail';

it('draws images ready for the dark theme’s filter', async () => {
	const file = plainImageFile('photo');
	const box = { x: 0, y: 0, width: 160, height: 90 };
	const [image, frame] = convertToExcalidrawElements([
		imageSkeleton(file, box),
		{ type: 'frame', id: 'slide', children: [], ...box },
	]);
	const scene = {
		elements: [{ ...image, frameId: frame.id }, frame],
		files: { photo: file },
		viewBackgroundColor: '#ffffff',
		theme: 'dark' as const,
	};
	const thumbnail = await drawSlideThumbnail(scene, frame.id, 160);
	expect(thumbnail && middleColor(thumbnail)).toEqual(recoloredImageColor());
});
