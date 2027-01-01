import type { SlidesShownInInvite } from '@/bindings';
import { toBase64 } from '@/features/presentation/export/lib/base64';
import { blobBytes } from '@/features/presentation/export/lib/export-file';
import type { ExportScene } from '@/features/presentation/export/lib/export-scene';
import { renderFinishedSlidePng } from '@/features/presentation/export/lib/render-finished-slide';

export const MAX_FIRST_SLIDE_BYTES = 400 * 1024;

const LONG_SIDES = [960, 720, 480];

async function firstSlidePicture(scene: ExportScene): Promise<string | null> {
	for (const longSide of LONG_SIDES) {
		const picture = await renderFinishedSlidePng(scene, 0, longSide);
		if (picture.size <= MAX_FIRST_SLIDE_BYTES) return toBase64(await blobBytes(picture));
	}
	return null;
}

export async function slidesShownInInvite(scene: ExportScene): Promise<SlidesShownInInvite | null> {
	if (scene.slides.length === 0) return null;
	return {
		title: scene.title,
		slideCount: scene.slides.length,
		firstSlide: await firstSlidePicture(scene),
	};
}
