import { describe, expect, it } from 'vitest';
import { buildDeck } from '../../model/deck';
import { frame } from '../../model/testing/scene-fixtures';
import { exportFileName, pagePictureName } from './file-names';

const [slide] = buildDeck([frame('one')]);

describe('export file names', () => {
	it('names the export after the drawing', () => {
		expect(exportFileName('Roadmap', 'pdf')).toBe('Roadmap.pdf');
		expect(exportFileName('  ', 'zip')).toBe('Presentation.zip');
	});

	it('pads slide numbers so pictures sort in order', () => {
		if (!slide) throw new Error('fixture has a slide');
		const page = { slide, position: { slideIndex: 2, clickIndex: 1 } };
		expect(pagePictureName(page, 12, 'slide')).toBe('Slide 03.png');
		expect(pagePictureName(page, 12, 'click')).toBe('Slide 03, click 2.png');
	});
});
