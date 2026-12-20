import { describe, expect, it } from 'vitest';
import { notesPlainText } from './notes-plain-text';

const text = (value: string, marks?: string[]) => ({
	type: 'text',
	text: value,
	...(marks ? { marks: marks.map((type) => ({ type })) } : {}),
});
const paragraph = (...content: object[]) => ({ type: 'paragraph', content });
const item = (...content: object[]) => ({ type: 'listItem', content });

describe('notesPlainText', () => {
	it('gives each paragraph and heading its own line and drops formatting', () => {
		const doc = {
			type: 'doc',
			content: [
				{ type: 'heading', attrs: { level: 3 }, content: [text('Opening')] },
				paragraph(text('Say '), text('hello', ['bold'])),
				{ type: 'paragraph' },
				paragraph(text('Then'), { type: 'hardBreak' }, text('pause')),
			],
		};
		expect(notesPlainText(doc)).toBe('Opening\nSay hello\n\nThen\npause');
	});

	it('keeps bullets and numbers, indenting nested lists', () => {
		const doc = {
			type: 'doc',
			content: [
				{
					type: 'bulletList',
					content: [
						item(paragraph(text('Price')), {
							type: 'orderedList',
							attrs: { start: 3 },
							content: [item(paragraph(text('Monthly'))), item(paragraph(text('Yearly')))],
						}),
						item(paragraph(text('Questions'))),
					],
				},
			],
		};
		expect(notesPlainText(doc)).toBe('• Price\n  3. Monthly\n  4. Yearly\n• Questions');
	});

	it('drops empty lines at the end, like the one kept after a list', () => {
		const doc = {
			type: 'doc',
			content: [
				{ type: 'bulletList', content: [item(paragraph(text('Last point')))] },
				{ type: 'paragraph' },
			],
		};
		expect(notesPlainText(doc)).toBe('• Last point');
	});

	it('is empty for an empty document', () => {
		expect(notesPlainText({ type: 'doc', content: [{ type: 'paragraph' }] })).toBe('');
	});
});
