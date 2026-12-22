import { describe, expect, it } from 'vitest';
import { looksLikeMermaid } from './mermaid-text';

describe('looksLikeMermaid', () => {
	it('recognizes common diagram openings', () => {
		expect(looksLikeMermaid('flowchart LR\n  A --> B')).toBe(true);
		expect(looksLikeMermaid('  sequenceDiagram\n  Alice->>Bob: Hi')).toBe(true);
		expect(looksLikeMermaid('stateDiagram-v2\n  [*] --> Idle')).toBe(true);
	});

	it('leaves ordinary text alone', () => {
		expect(looksLikeMermaid('Q1 launch checklist')).toBe(false);
		expect(looksLikeMermaid('graphic design notes')).toBe(false);
	});
});
