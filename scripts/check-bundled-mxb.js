#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const expectedVersion = process.argv[2];

if (!expectedVersion) {
	console.error('Usage: check-bundled-mxb.js <version>');
	process.exit(1);
}

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const installersDir = join(rootDir, 'src-tauri', 'target', 'release', 'bundle');

const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: 'utf-8' });

// The dmg isn't here because it holds the same app as the .app.tar.gz.
const unpackersByFileEnding = {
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

const isMxb = (path) => ['mxb', 'mxb.exe'].includes(basename(path));

function readBundledVersion({ installer, unpack }) {
	const folder = mkdtempSync(join(tmpdir(), 'mxb-check-'));
	try {
		unpack(installer, folder);
		const mxb = filesUnder(folder).find(isMxb);
		if (!mxb) throw new Error('it has no mxb');
		return run(mxb, ['--version']).trim().replace('mxb ', '');
	} finally {
		rmSync(folder, { recursive: true, force: true });
	}
}

function findInstallers() {
	return filesUnder(installersDir).flatMap((installer) => {
		const ending = Object.keys(unpackersByFileEnding).find((ending) => installer.endsWith(ending));
		return ending ? [{ installer, unpack: unpackersByFileEnding[ending] }] : [];
	});
}

function checkInstaller({ installer, unpack }) {
	const bundledVersion = readBundledVersion({ installer, unpack });
	if (bundledVersion !== expectedVersion) {
		throw new Error(`its mxb is ${bundledVersion}, not ${expectedVersion}`);
	}
	console.log(`${basename(installer)}: mxb ${bundledVersion}`);
}

const installers = findInstallers();

if (installers.length === 0) {
	console.error(`No installers found in ${installersDir}`);
	process.exit(1);
}

for (const candidate of installers) {
	try {
		checkInstaller(candidate);
	} catch (error) {
		console.error(`${basename(candidate.installer)}: ${error.message}`);
		process.exitCode = 1;
	}
}
