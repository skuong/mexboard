import { describe, expect, it } from 'vitest';
import { joinWrappedLines } from '../join-wrapped-lines.ts';

describe('joinWrappedLines', () => {
	it('joins the lines of a paragraph that was wrapped at a fixed width', () => {
		const wrapped =
			'Permission is hereby granted, free of charge, to any person obtaining a copy\nof this software.';
		expect(joinWrappedLines(wrapped)).toBe(
			'Permission is hereby granted, free of charge, to any person obtaining a copy of this software.',
		);
	});

	it('keeps titles, paragraphs and every copyright line apart', () => {
		const notice =
			'The MIT License (MIT)\n\nCopyright (c) 2022 Paul Miller (https://paulmillr.com)\nCopyright (c) 2016 Thomas Pornin';
		expect(joinWrappedLines(notice)).toBe(notice);
	});

	it('starts every list item on its own line', () => {
		const list =
			'* Redistributions of source code must retain the above copyright notice\n* Redistributions in binary form must reproduce it';
		expect(joinWrappedLines(list)).toBe(list);
	});
});
