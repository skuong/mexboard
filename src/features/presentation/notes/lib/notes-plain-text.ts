import type { JSONContent } from '@tiptap/core';

const LIST_INDENT = '  ';

export function notesPlainText(doc: JSONContent): string {
	return blockLines(doc.content ?? [], '')
		.join('\n')
		.replace(/\n+$/, '');
}

function blockLines(blocks: readonly JSONContent[], indent: string): string[] {
	return blocks.flatMap((block) => {
		if (block.type === 'bulletList') return listLines(block, indent, () => '• ');
		if (block.type === 'orderedList') {
			const start = Number(block.attrs?.start ?? 1);
			return listLines(block, indent, (index) => `${start + index}. `);
		}
		return [`${indent}${inlineText(block.content ?? [])}`];
	});
}

function listLines(list: JSONContent, indent: string, marker: (index: number) => string): string[] {
	return (list.content ?? []).flatMap((item, index) => {
		const [first, ...rest] = blockLines(item.content ?? [], `${indent}${LIST_INDENT}`);
		const firstLine = `${indent}${marker(index)}${(first ?? '').trimStart()}`;
		return [firstLine, ...rest];
	});
}

function inlineText(inline: readonly JSONContent[]): string {
	return inline.map((node) => (node.type === 'hardBreak' ? '\n' : (node.text ?? ''))).join('');
}
