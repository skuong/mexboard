import { describe, expect, it } from 'vitest';
import { drawingSettingsOf, withDrawingSettings } from './drawing-settings';

const drawing = { type: 'excalidraw', elements: [], appState: {} };
const drawingJson = JSON.stringify(drawing, null, 2);

describe('drawing settings', () => {
	it('come back from the saved file, which stays an Excalidraw drawing', () => {
		const saved = JSON.parse(withDrawingSettings(drawingJson, { keepsColors: true }));
		expect(drawingSettingsOf(saved)).toEqual({ keepsColors: true });
		expect(saved).toMatchObject(drawing);
	});

	it('leave a drawing without them as Excalidraw wrote it', () => {
		expect(withDrawingSettings(drawingJson, { keepsColors: false })).toBe(drawingJson);
		expect(drawingSettingsOf(drawing)).toEqual({ keepsColors: false });
	});

	it('fall back to the default when the file holds something else', () => {
		expect(drawingSettingsOf({ mexboard: { keepsColors: 'yes' } })).toEqual({ keepsColors: false });
		expect(drawingSettingsOf(null)).toEqual({ keepsColors: false });
	});
});
