import { execFileSync } from 'node:child_process';
import { globSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import packageJson from '../../package.json' with { type: 'json' };

const PACKAGE_NAME_IN_PATH = /.*node_modules\/((?:@[^/]+\/)?[^/]+)\//;

export const DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP = ['@tailwindcss/vite'];

const listDependenciesInTheApp = () =>
	Object.keys(packageJson.dependencies).filter(
		(name) => !DEPENDENCIES_THAT_STAY_OUT_OF_THE_APP.includes(name),
	);

const listBundledFiles = (buildFolder: string) =>
	globSync(join(buildFolder, '**/*.map')).flatMap(
		(file) => (JSON.parse(readFileSync(file, 'utf-8')) as { sources: string[] }).sources,
	);

function listBundledPackages() {
	const buildFolder = mkdtempSync(join(tmpdir(), 'mexboard-licenses-'));
	try {
		execFileSync(
			'pnpm',
			['exec', 'vite', 'build', '--sourcemap', '--emptyOutDir', '--outDir', buildFolder],
			{ stdio: 'inherit' },
		);
		return listBundledFiles(buildFolder).flatMap(
			(file) => PACKAGE_NAME_IN_PATH.exec(file)?.[1] ?? [],
		);
	} finally {
		rmSync(buildFolder, { recursive: true });
	}
}

export const listPackagesInTheApp = () => [
	...new Set([...listBundledPackages(), ...listDependenciesInTheApp()]),
];
