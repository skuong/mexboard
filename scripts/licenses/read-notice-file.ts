import { readFileSync } from 'node:fs';
import { joinWrappedLines } from './join-wrapped-lines.ts';

export const readNoticeFile = (fileName: string) =>
	joinWrappedLines(readFileSync(new URL(`./notice-files/${fileName}`, import.meta.url), 'utf-8'));
