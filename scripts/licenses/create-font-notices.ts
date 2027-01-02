import { groupByNotice } from './group-by-notice.ts';
import { readNoticeFile } from './read-notice-file.ts';

const OPEN_FONT_LICENSE = 'OFL-1.1';

export const DRAWING_FONTS = [
	{ name: 'Assistant', license: OPEN_FONT_LICENSE, noticeFile: 'assistant.txt' },
	{ name: 'Cascadia Code', license: OPEN_FONT_LICENSE, noticeFile: 'cascadia.txt' },
	{ name: 'Comic Shanns', license: 'MIT', noticeFile: 'comic-shanns.txt' },
	{ name: 'Excalifont', license: OPEN_FONT_LICENSE, noticeFile: 'excalifont.txt' },
	{ name: 'Liberation Sans', license: OPEN_FONT_LICENSE, noticeFile: 'liberation.txt' },
	{ name: 'Lilita One', license: OPEN_FONT_LICENSE, noticeFile: 'lilita-one.txt' },
	{ name: 'Nunito', license: OPEN_FONT_LICENSE, noticeFile: 'nunito.txt' },
	{ name: 'Virgil', license: OPEN_FONT_LICENSE, noticeFile: 'virgil.txt' },
];

export const createFontNotices = () =>
	groupByNotice(
		DRAWING_FONTS.map(({ name, license, noticeFile }) => ({
			name,
			license,
			text: readNoticeFile(noticeFile),
		})),
	);
