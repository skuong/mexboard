import { existsSync, lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const INSTALLED_VERSIONS = 'node_modules/.pnpm';

const isRealFolder = (path: string) => existsSync(path) && !lstatSync(path).isSymbolicLink();

const newestFirst = (left: string, right: string) =>
	right.localeCompare(left, 'en', { numeric: true });

const versionFolders = readdirSync(INSTALLED_VERSIONS).sort(newestFirst);

export function findPackageFolders(packageName: string) {
	const startOfVersionFolder = `${packageName.replace('/', '+')}@`;
	const folders = versionFolders
		.filter((folder) => folder.startsWith(startOfVersionFolder))
		.map((folder) => join(INSTALLED_VERSIONS, folder, 'node_modules', packageName))
		.filter(isRealFolder);
	if (folders.length === 0) throw new Error(`${packageName} is not installed`);
	return folders;
}
