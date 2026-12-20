#!/usr/bin/env node

/**
 * Builds the `mxb` command line and puts it where Tauri bundles sidecars,
 * as `src-tauri/binaries/mxb-<target triple>`, so every installer ships it.
 * Runs before release builds, from `src-tauri/tauri.bundle-mxb.conf.json`.
 */

import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const tauriDir = join(rootDir, 'src-tauri');

/** Tauri names the target it builds for; outside Tauri, use this machine's. */
function targetTriple() {
	if (process.env.TAURI_ENV_TARGET_TRIPLE) return process.env.TAURI_ENV_TARGET_TRIPLE;
	const rustcInfo = execFileSync('rustc', ['-vV'], { encoding: 'utf8' });
	const host = rustcInfo.match(/^host: (\S+)$/m)?.[1];
	if (!host) throw new Error('Could not read the target triple from `rustc -vV`.');
	return host;
}

const triple = targetTriple();
const extension = triple.includes('windows') ? '.exe' : '';

execFileSync('cargo', ['build', '--release', '--package', 'mexboard-cli', '--target', triple], {
	cwd: tauriDir,
	stdio: 'inherit',
});

const built = join(tauriDir, 'target', triple, 'release', `mxb${extension}`);
const sidecar = join(tauriDir, 'binaries', `mxb-${triple}${extension}`);
mkdirSync(dirname(sidecar), { recursive: true });
copyFileSync(built, sidecar);
console.log(`mxb is ready to bundle: ${sidecar}`);
