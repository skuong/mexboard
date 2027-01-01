import { textHooks } from '@excalidraw/excalidraw';
import { splitKhmerLetters, splitKhmerWords } from '@/features/khmer-text/line-breaks';
import { FontMenu } from '../components/font-menu';

export function setUpTextHooks() {
	Object.assign(textHooks, {
		splitWords: splitKhmerWords,
		splitLetters: splitKhmerLetters,
		FontMenu,
	});
}
