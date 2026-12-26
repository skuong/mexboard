#!/usr/bin/env node

/**
 * Unpacks each installer that `tauri build` made and runs the `mxb` inside,
 * so a release can't ship without it or with one from another version.
 * The Mac's dmg is left out: it holds the same app as the .app.tar.gz.
 *
 * Usage: node scripts/check-bundled-mxb.js <version>
 */

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const version = process.argv[2];

if (!version) {
	console.error('Usage: check-bundled-mxb.js <version>');
	process.exit(1);
}

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const bundlesDir = join(rootDir, 'src-tauri', 'target', 'release', 'bundle');

const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf-8' });

/** How to unpack each kind of installer into a folder. */
const unpackers = {
	'.deb': (installer, folder) => run('dpkg-deb', ['--extract', installer, folder]),
	'.rpm': (installer, folder) =>
		run('sh', ['-c', 'rpm2cpio "$1" | cpio -idm --quiet', 'sh', installer], folder),
	'.AppImage': (installer, folder) => run(installer, ['--appimage-extract', 'usr/bin/mxb'], folder),
	'.app.tar.gz': (installer, folder) => run('tar', ['-xzf', installer, '-C', folder]),
	'-setup.exe': (installer, folder) => run('7z', ['x', installer, `-o${folder}`, '-y']),
	'.msi': (installer, folder) => run('msiexec', ['/a', installer, '/qn', `TARGETDIR=${folder}`]),
};

const filesUnder = (folder) =>
	readdirSync(folder, { recursive: true }).map((path) => join(folder, path));

function versionOfMxbIn(installer, unpack) {
	const folder = mkdtempSync(join(tmpdir(), 'mxb-check-'));
	try {
		unpack(installer, folder);
		const mxb = filesUnder(folder).find((path) => /^mxb(\.exe)?$/.test(basename(path)));
		if (!mxb) throw new Error('it has no mxb');
		return run(mxb, ['--version']).trim().replace('mxb ', '');
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
}

function problemWith(installer, unpack) {
	try {
		const mxbVersion = versionOfMxbIn(installer, unpack);
		return mxbVersion === version ? null : `its mxb is ${mxbVersion}, not ${version}`;
	} catch (error) {
		return error.message;
	}
}

const installers = filesUnder(bundlesDir).flatMap((path) => {
	const ending = Object.keys(unpackers).find((ending) => path.endsWith(ending));
	return ending ? [{ path, unpack: unpackers[ending] }] : [];
});

if (installers.length === 0) {
	console.error(`No installers found in ${bundlesDir}`);
	process.exit(1);
}

for (const { path, unpack } of installers) {
	const problem = problemWith(path, unpack);
	if (problem) {
		console.error(`${basename(path)}: ${problem}`);
		process.exitCode = 1;
	} else {
		console.log(`${basename(path)}: mxb ${version}`);
	}
}
