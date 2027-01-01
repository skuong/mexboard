import { useRef } from 'react';
import type { FontMenuProps } from '@/lib/excalidraw-text-hooks';
import { CurrentFontName } from './current-font-name';
import { OpenFontMenu } from './open-font-menu';

export function FontMenu({ isOpened, ...picking }: FontMenuProps) {
	const nameRef = useRef<HTMLDivElement>(null);
	return (
		<>
			<CurrentFontName ref={nameRef} fontId={picking.selectedFontFamily} />
			{isOpened && <OpenFontMenu anchor={nameRef} {...picking} />}
		</>
	);
}
