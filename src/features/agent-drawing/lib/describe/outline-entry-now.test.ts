import { describe, expect, it } from 'vitest';
import type { OutlinePart } from '../outline/outline-part';
import { outlineEntryNow } from './outline-entry-now';

const entry = { key: 'goals', title: 'Sync ships first' };
const frame: OutlinePart = { slideKey: 'goals', role: 'slide', outlineEntry: entry };
const untouched = { notes: '', transition: 'fade' as const, hidden: false };

describe('outlineEntryNow', () => {
	it('gives the entry back as it was applied, so that applying it again changes nothing', () => {
		expect(outlineEntryNow(frame, untouched)).toEqual(entry);
	});

	it('brings in the notes and settings the person changed since', () => {
		const settings = { notes: 'Ask Dara', transition: 'morph' as const, hidden: true };
		expect(outlineEntryNow(frame, settings)).toEqual({ ...entry, ...settings });
	});

	it('has nothing for a slide made before entries were kept', () => {
		expect(outlineEntryNow({ slideKey: 'goals', role: 'slide' }, untouched)).toBeNull();
	});
});
