import { describe, expect, it } from 'vitest';
import {
	describeOtherNames,
	fontNotices,
	packageNotices,
	rustLibraryNotices,
	titleOf,
} from '../lib/license-notices';

describe('license notices', () => {
	it.each([
		{ group: 'packages', notices: packageNotices },
		{ group: 'Rust libraries', notices: rustLibraryNotices },
		{ group: 'fonts', notices: fontNotices },
	])('give every row of the $group a title of its own', ({ notices }) => {
		const titles = notices.map(titleOf);
		expect(new Set(titles).size).toBe(titles.length);
	});

	it("include Lucide's notice", () => {
		const lucide = packageNotices.find(({ names }) => names.includes('lucide-react'));
		expect(lucide?.text).toContain('Lucide Icons and Contributors');
	});

	it('say what else a shared notice covers', () => {
		const noticeFor = (...names: string[]) => ({ names, license: 'MIT', text: '' });
		expect(describeOtherNames(noticeFor('jose'))).toBeNull();
		expect(describeOtherNames(noticeFor('react', 'scheduler'))).toBe('and scheduler');
		expect(describeOtherNames(noticeFor('tauri', 'serde', 'url'))).toBe('and 2 more');
	});
});
