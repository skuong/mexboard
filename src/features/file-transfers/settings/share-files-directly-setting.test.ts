import { expect, it } from 'vitest';
import { shareFilesDirectlySetting } from './share-files-directly-setting';

it('still finds the choice saved when the setting only covered receiving', () => {
	expect(shareFilesDirectlySetting.fileKey).toBe('receiveFilesDirectly');
});
