import { globSync, readFileSync } from 'node:fs';

const DEPENDENCY_SECTION = /^\[(?:target\..+\.)?dependencies\]\n((?:(?!\[).*\n?)*)/gm;
const CRATE_NAME = /^([\w-]+) = /gm;

export const MEXBOARD_CRATES = ['jittered-fractional-indexing', 'mexboard-protocol'];

const listCratesIn = (manifest: string) =>
	[...manifest.matchAll(DEPENDENCY_SECTION)].flatMap(([, section]) =>
		[...section.matchAll(CRATE_NAME)].map(([, name]) => name),
	);

export function listDirectCrates() {
	const manifests = ['src-tauri/Cargo.toml', ...globSync('src-tauri/crates/*/Cargo.toml')];
	const names = manifests.flatMap((file) => listCratesIn(readFileSync(file, 'utf-8')));
	return [...new Set(names)].filter((name) => !MEXBOARD_CRATES.includes(name));
}
