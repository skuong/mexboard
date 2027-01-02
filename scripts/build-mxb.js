#!/usr/bin/env node

import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const tauriDir = join(rootDir, 'src-tauri');

function targetTriple() {
	if (process.env.TAURI_ENV_TARGET_TRIPLE) return process.env.TAURI_ENV_TARGET_TRIPLE;
	const rustcInfo = execFileSync('rustc', ['-vV'], { encoding: 'utf8' });
	const host = rustcInfo.match(/^host: (\S+)$/m)?.[1];
	if (!host) throw new Error('Could not read the target triple from `rustc -vV`.');
	return host;
}

const RUN_WITHOUT_VISUAL_C_RUNTIME = '-C target-feature=+crt-static';

const triple = targetTriple();
const isForWindows = triple.includes('windows');
const extension = isForWindows ? '.exe' : '';

execFileSync('cargo', ['build', '--release', '--package', 'mexboard-cli', '--target', triple], {
	cwd: tauriDir,
	stdio: 'inherit',
	env: isForWindows ? { ...process.env, RUSTFLAGS: RUN_WITHOUT_VISUAL_C_RUNTIME } : process.env,
});

const built = join(tauriDir, 'target', triple, 'release', `mxb${extension}`);
const sidecar = join(tauriDir, 'binaries', `mxb-${triple}${extension}`);
mkdirSync(dirname(sidecar), { recursive: true });
copyFileSync(built, sidecar);
console.log(`mxb is ready to bundle: ${sidecar}`);
