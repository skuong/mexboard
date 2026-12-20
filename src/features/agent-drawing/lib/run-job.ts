import type { DrawingJob_Serialize, DrawingJobAnswer_Deserialize } from '@/bindings';
import { describeDrawing } from './describe/describe-drawing';
import { applyOutline } from './outline/apply-outline';
import { presentDrawing } from './present-drawing';
import { renderDrawing } from './render-drawing';
import { openScene } from './scene/open-scene';
import { updateSlide } from './update-slide';

/** Does one job the app handed this window and returns its answer. */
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
	}
}
