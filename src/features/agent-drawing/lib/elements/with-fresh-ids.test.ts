import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import { describe, expect, it } from 'vitest';
import { withFreshIds } from './with-fresh-ids';

const box = {
	id: 'box',
	type: 'rectangle',
	groupIds: ['group'],
	boundElements: [{ id: 'label', type: 'text' }],
	link: 'https://example.com',
};
const label = { id: 'label', type: 'text', text: 'box', groupIds: ['group'], containerId: 'box' };
const frame = { id: 'frame', type: 'frame', groupIds: [] };

describe('withFreshIds', () => {
	it('copies elements that still point at each other', () => {
		const [newBox, newLabel] = withFreshIds([box, label] as unknown as ExcalidrawElement[]);
		expect(newBox?.id).not.toBe('box');
		expect(newLabel).toMatchObject({ containerId: newBox?.id, groupIds: newBox?.groupIds });
		expect(newBox?.boundElements).toEqual([{ id: newLabel?.id, type: 'text' }]);
	});

	it('leaves out frames and links', () => {
		const copies = withFreshIds([box, frame] as unknown as ExcalidrawElement[]);
		expect(copies).toHaveLength(1);
		expect(copies[0]?.link).toBeNull();
	});
});
