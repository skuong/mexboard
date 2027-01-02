import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import packageJson from '../../package.json' with { type: 'json' };
import { findPackageFolders } from './find-package-folders.ts';
import { groupByNotice } from './group-by-notice.ts';
import { joinNoticesOfVersions } from './join-notices-of-versions.ts';
import { readNoticeFromFolder } from './read-notice-from-folder.ts';
import { sortByImportance } from './sort-by-importance.ts';

const NOTICE_FILES_OF_PACKAGES_WITHOUT_ONE = {
	'@dnd-kit/': 'dnd-kit.txt',
	'@excalidraw/': 'excalidraw.txt',
	'@radix-ui/': 'radix-ui.txt',
	'react-remove-scroll-bar': 'react-remove-scroll-bar.txt',
};

const LICENSES_MISSING_FROM_PACKAGE_JSON: Record<string, string> = {
	'@crabnebula/tauri-plugin-drag': 'Apache-2.0 OR MIT',
};

const findNoticeFileElsewhere = (packageName: string) =>
	Object.entries(NOTICE_FILES_OF_PACKAGES_WITHOUT_ONE).find(([start]) =>
		packageName.startsWith(start),
	)?.[1];

function readPackageNotice(name: string, folder: string) {
	const manifest = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf-8')) as {
		license?: string;
	};
	return readNoticeFromFolder({
		name,
		license: manifest.license ?? LICENSES_MISSING_FROM_PACKAGE_JSON[name],
		folder,
		noticeFileElsewhere: findNoticeFileElsewhere(name),
	});
}

export function createPackageNotices(packageNames: string[]) {
	const sortedNames = sortByImportance(packageNames, Object.keys(packageJson.dependencies));
	return groupByNotice(
		joinNoticesOfVersions(
			sortedNames.flatMap((name) =>
				findPackageFolders(name).map((folder) => readPackageNotice(name, folder)),
			),
		),
	);
}
