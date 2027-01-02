import { groupByNotice } from './group-by-notice.ts';
import { joinNoticesOfVersions } from './join-notices-of-versions.ts';
import { listCratesInTheApp } from './list-crates-in-the-app.ts';
import { listDirectCrates } from './list-direct-crates.ts';
import { readNoticeFile } from './read-notice-file.ts';
import { readNoticeFromFolder } from './read-notice-from-folder.ts';
import { sortByImportance } from './sort-by-importance.ts';

const BEST_KNOWN_CRATE = 'tauri';

const NOTICE_FILES_OF_CRATES_WITHOUT_ONE: Record<string, string> = {
	'alloc-stdlib': 'alloc-stdlib.txt',
	block: 'rust-block.txt',
	block2: 'objc2.txt',
	'clipboard-win': 'clipboard-win.txt',
	dlopen2: 'dlopen2.txt',
	'drizzle-core': 'drizzle-rs.txt',
	'drizzle-migrations': 'drizzle-rs.txt',
	'drizzle-sqlite': 'drizzle-rs.txt',
	'drizzle-types': 'drizzle-rs.txt',
	fax: 'fax.txt',
	malloc_buf: 'malloc-buf.txt',
	objc2: 'objc2.txt',
	'objc2-encode': 'objc2.txt',
	'objc2-foundation': 'objc2.txt',
	specta: 'specta.txt',
	'specta-serde': 'specta.txt',
	'specta-typescript': 'specta.txt',
	'specta-util': 'specta.txt',
	'tauri-specta': 'tauri-specta.txt',
	'webview2-com': 'webview2-rs.txt',
	'webview2-com-sys': 'webview2-rs.txt',
};

export const LIBRARIES_INSIDE_CRATES = [
	{ name: 'WebView2 loader', license: 'BSD-3-Clause', text: readNoticeFile('webview2-loader.txt') },
	{ name: 'Zstandard', license: 'BSD-3-Clause', text: readNoticeFile('zstandard.txt') },
];

export function createCrateNotices() {
	const crates = listCratesInTheApp();
	const sortedNames = sortByImportance(
		[...new Set(crates.map(({ name }) => name))],
		listDirectCrates(),
	);
	const notices = [BEST_KNOWN_CRATE, ...sortedNames]
		.flatMap((sortedName) => crates.filter(({ name }) => name === sortedName))
		.map((crate) =>
			readNoticeFromFolder({
				...crate,
				noticeFileElsewhere: NOTICE_FILES_OF_CRATES_WITHOUT_ONE[crate.name],
			}),
		);
	return groupByNotice([...joinNoticesOfVersions(notices), ...LIBRARIES_INSIDE_CRATES]);
}
