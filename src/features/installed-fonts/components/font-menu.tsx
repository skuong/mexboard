import { useRef } from 'react';
import type { FontMenuProps } from '@/lib/excalidraw-text-hooks';
import { CurrentFontName } from './current-font-name';
import { OpenFontMenu } from './open-font-menu';

/** Excalidraw's text panel shows this beside its font buttons, open or closed. */
export function FontMenu({ isOpened, ...picking }: FontMenuProps) {
	const nameRef = useRef<HTMLDivElement>(null);
	return (
		<>
			<CurrentFontName ref={nameRef} fontId={picking.selectedFontFamily} />
			{isOpened && <OpenFontMenu anchor={nameRef} {...picking} />}
		</>
	);
}
