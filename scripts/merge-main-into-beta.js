#!/usr/bin/env node

// Runs after a stable release on main. semantic-release numbers a beta from
// the newest release it can reach from the beta branch, so beta has to
// contain main's release commit; otherwise the next beta after 1.37.0 would
// be numbered 1.37.0-beta.1 instead of 1.38.0-beta.1.

import { execFileSync } from 'node:child_process';

/** Files every release rewrites. Beta keeps its own copy; its next release sets them again. */
const RELEASE_FILES = [
	'CHANGELOG.md',
	'package.json',
	'src-tauri/Cargo.toml',
	'src-tauri/Cargo.lock',
	'src-tauri/tauri.conf.json',
];

const git = (...args) => execFileSync('git', args, { encoding: 'utf-8' }).trim();

const tryGit = (...args) => {
	try {
		git(...args);
		return true;
	} catch {
		return false;
	}
};

git('fetch', 'origin', 'main', 'beta');
git('checkout', '-B', 'beta', 'origin/beta');

if (tryGit('merge-base', '--is-ancestor', 'origin/main', 'beta')) {
	console.log('beta already contains main');
	process.exit(0);
}

if (!tryGit('merge', '--no-ff', '--no-commit', 'origin/main')) {
	const conflicts = git('diff', '--name-only', '--diff-filter=U').split('\n').filter(Boolean);
	const otherConflicts = conflicts.filter((file) => !RELEASE_FILES.includes(file));

	if (otherConflicts.length > 0) {
		git('merge', '--abort');
		console.error(
			`Merge main into beta by hand; these files conflict:\n${otherConflicts.join('\n')}`,
		);
		process.exit(1);
	}

	git('checkout', '--ours', ...conflicts);
	git('add', ...conflicts);
}

git('commit', '--no-edit', '-m', 'chore: merge main into beta');
git('push', 'origin', 'beta');
console.log('Merged main into beta');
