import { describe, expect, it } from 'vitest';
import { BUILD_STEP_KEY } from '../../model/build-step';
import { MORPH_KEY } from '../../model/morph-key';
import { readSlideSettings } from '../../model/slide-settings';
import { element, frame, step } from '../../model/testing/scene-fixtures';
import { copySlideElements } from './copy-slide-elements';

function counter() {
	let next = 0;
	return () => `new-${++next}`;
}

describe('copySlideElements', () => {
	const scene = [
		frame('slide', { x: 0, y: 0, name: 'Plan', groupIds: [] }),
		element('box', {
			frameId: 'slide',
			x: 100,
			groupIds: ['g1'],
			boundElements: [{ id: 'label', type: 'text' }],
			customData: { [BUILD_STEP_KEY]: step('s1') },
		}),
		element('label', { frameId: 'slide', type: 'text', containerId: 'box', groupIds: ['g1'] }),
		element('elsewhere', { groupIds: [] }),
	];
	const copies = copySlideElements(
		scene,
		'slide',
		{ x: 2000, y: 0, width: 1600, height: 900 },
		counter(),
	);

	it('copies the frame and its shapes to the new place, with new ids', () => {
		expect(copies.map((copy) => [copy.id, copy.x, copy.frameId])).toEqual([
			['new-1', 2000, null],
			['new-2', 2100, 'new-1'],
			['new-3', 2000, 'new-1'],
		]);
	});

	it('keeps labels and groups together among the copies', () => {
		const [, box, label] = copies;
		expect(box.boundElements).toEqual([{ id: 'new-3', type: 'text' }]);
		expect(label.type === 'text' && label.containerId).toBe('new-2');
		expect(box.groupIds).toEqual(label.groupIds);
		expect(box.groupIds).not.toEqual(['g1']);
	});

	it('makes the copy arrive by Morph, its shapes paired and not animated', () => {
		const [slide, box] = copies;
		expect(readSlideSettings(slide).transition).toBe('morph');
		expect('name' in slide && slide.name).toBe('Plan (copy)');
		expect(box.customData).toEqual({ [MORPH_KEY]: 'box' });
	});
});
