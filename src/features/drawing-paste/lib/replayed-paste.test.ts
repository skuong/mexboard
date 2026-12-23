import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createReplayedPaste, isReplayedPaste, readPastedText } from './replayed-paste';

class FakeDataTransfer {
	readonly text = new Map<string, string>();
	readonly files: File[] = [];
	readonly items = { add: (file: File) => this.files.push(file) };
	setData(type: string, value: string) {
		this.text.set(type, value);
	}
}

class FakeClipboardEvent extends Event {
	readonly clipboardData: FakeDataTransfer;
	constructor(type: string, init: { clipboardData: FakeDataTransfer }) {
		super(type);
		this.clipboardData = init.clipboardData;
	}
}

describe('readPastedText', () => {
	it('reads plain text that the paste left out of its type list', () => {
		const contents = { types: [], getData: (type: string) => (type === 'text/plain' ? 'hi' : '') };
		expect(readPastedText(contents)).toEqual({ 'text/plain': 'hi' });
	});

	it('copies every listed text type and skips files', () => {
		const values: Record<string, string> = { 'text/html': '<b>hi</b>', Files: 'x' };
		const contents = {
			types: ['text/html', 'Files'],
			getData: (type: string) => values[type] ?? '',
		};
		expect(readPastedText(contents)).toEqual({ 'text/html': '<b>hi</b>' });
	});
});

describe('createReplayedPaste', () => {
	beforeEach(() => {
		vi.stubGlobal('DataTransfer', FakeDataTransfer);
		vi.stubGlobal('ClipboardEvent', FakeClipboardEvent);
	});
	afterEach(() => vi.unstubAllGlobals());

	it('carries the original text and the image', () => {
		const image = new File(['png'], 'pasted-image', { type: 'image/png' });
		const event = createReplayedPaste({ 'text/html': '<img>' }, image);
		const contents = (event as unknown as FakeClipboardEvent).clipboardData;
		expect(contents.text.get('text/html')).toBe('<img>');
		expect(contents.files).toEqual([image]);
	});

	it('marks its own events so they are not replayed again', () => {
		expect(isReplayedPaste(createReplayedPaste({}, null))).toBe(true);
		expect(isReplayedPaste(new Event('paste'))).toBe(false);
	});
});
