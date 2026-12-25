import { describe, expect, it } from 'vitest';
import { canvasOffsetsFrom } from './editor-ui-offsets';

describe('canvasOffsetsFrom', () => {
	it('keeps content clear of the bar above the canvas, the docked sidebar and the left menu', () => {
		expect(
			canvasOffsetsFrom({
				canvasWidth: 1280,
				topBarBottom: 60,
				sidebarLeft: 976,
				leftMenuRight: 56,
			}),
		).toEqual({ top: 76, right: 320, bottom: 16, left: 72 });
	});

	it('leaves only a small gap where no panel is open', () => {
		expect(
			canvasOffsetsFrom({
				canvasWidth: 1280,
				topBarBottom: undefined,
				sidebarLeft: undefined,
				leftMenuRight: undefined,
			}),
		).toEqual({ top: 16, right: 16, bottom: 16, left: 16 });
	});
});
