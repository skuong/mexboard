import { join } from 'node:path';
import { runWindowsSdkTool } from './run-windows-sdk-tool.ts';

export function indexImagesBySize(contentsFolder: string, settingsFile: string): void {
	runWindowsSdkTool('makepri.exe', [
		'createconfig',
		...['/cf', settingsFile],
		...['/dq', 'en-US'],
		'/o',
	]);
	runWindowsSdkTool('makepri.exe', [
		'new',
		...['/pr', contentsFolder],
		...['/cf', settingsFile],
		...['/mn', join(contentsFolder, 'AppxManifest.xml')],
		...['/of', join(contentsFolder, 'resources.pri')],
		'/o',
	]);
}
