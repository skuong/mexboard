import type { DrawingJob_Serialize, DrawingJobAnswer_Deserialize } from '@/bindings';
import { describeDrawing } from './describe/describe-drawing';
import { findIcons } from './icons/find-icons';
import { addLibrary } from './library/add-library';
import { findLibraries } from './library/find-libraries';
import { listLibraryItems } from './library/list-library-items';
import { renderLibraryItems } from './library/render-library-items';
import { applyOutline } from './outline/apply-outline';
import { presentDrawing } from './present-drawing';
import { renderDrawing } from './render-drawing';
import { openScene } from './scene/open-scene';
import { updateSlide } from './update-slide';

export async function runJob(job: DrawingJob_Serialize): Promise<DrawingJobAnswer_Deserialize> {
	switch (job.kind) {
		case 'describe': {
			const scene = await openScene(job.params.drawing);
			return {
				kind: 'described',
				value: describeDrawing(scene, job.params.includeElements ?? false),
			};
		}
		case 'applyOutline': {
			const scene = await openScene(job.params.drawing, { createIfMissing: true });
			return { kind: 'appliedOutline', value: await applyOutline(scene, job.params) };
		}
		case 'updateSlide': {
			const scene = await openScene(job.params.drawing);
			return { kind: 'updatedSlide', value: await updateSlide(scene, job.params) };
		}
		case 'render': {
			const scene = await openScene(job.params.drawing);
			return { kind: 'rendered', value: await renderDrawing(scene, job.params) };
		}
		case 'present':
			await presentDrawing(job.params);
			return { kind: 'presenting' };
		case 'findIcons':
			return { kind: 'foundIcons', value: await findIcons(job.params) };
		case 'findLibraries':
			return { kind: 'foundLibraries', value: await findLibraries(job.params) };
		case 'addLibrary':
			return { kind: 'addedLibrary', value: await addLibrary(job.params) };
		case 'listLibraryItems':
			return { kind: 'listedLibraryItems', value: await listLibraryItems(job.params) };
		case 'renderLibraryItems':
			return { kind: 'renderedLibraryItems', value: await renderLibraryItems(job.params) };
	}
}
