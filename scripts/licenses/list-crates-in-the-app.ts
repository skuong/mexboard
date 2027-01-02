import { execFileSync } from 'node:child_process';
import { dirname } from 'node:path';
import { MEXBOARD_CRATES } from './list-direct-crates.ts';

const RELEASED_PLATFORMS = [
	'x86_64-unknown-linux-gnu',
	'x86_64-pc-windows-msvc',
	'aarch64-apple-darwin',
];

type CargoPackage = {
	name: string;
	version: string;
	license: string;
	manifest_path: string;
	source: string | null;
};

const runCargo = (args: string[]) =>
	execFileSync('cargo', [...args, '--locked'], {
		cwd: 'src-tauri',
		encoding: 'utf-8',
		maxBuffer: 100 * 1024 * 1024,
		stdio: ['ignore', 'pipe', 'inherit'],
	});

const listCompiledCrates = (platform: string) =>
	runCargo([
		'tree',
		'--workspace',
		'--edges=normal,no-proc-macro',
		`--target=${platform}`,
		'--prefix=none',
		'--format={p}',
	])
		.split('\n')
		.map((line) => line.split(' ').slice(0, 2).join(' '));

export function listCratesInTheApp() {
	const compiledCrates = new Set(RELEASED_PLATFORMS.flatMap(listCompiledCrates));
	const { packages } = JSON.parse(runCargo(['metadata', '--format-version=1'])) as {
		packages: CargoPackage[];
	};
	return packages
		.filter(({ name, version }) => compiledCrates.has(`${name} v${version}`))
		.filter(({ name, source }) => source !== null && !MEXBOARD_CRATES.includes(name))
		.map(({ name, license, manifest_path }) => ({
			name,
			license,
			folder: dirname(manifest_path),
		}));
}
