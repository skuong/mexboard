import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

/** Something else owns Escape: an open dialog, or a shortcut being recorded. */
function isEscapeTakenElsewhere(): boolean {
	return (
		document.querySelector('[role="dialog"], [role="alertdialog"], [data-recording-hotkey]') !==
		null
	);
}

/** Escape leaves Settings and goes back to the tabs, as the old settings sheet did. */
export function useCloseSettingsOnEscape() {
	const navigate = useNavigate();

	useEffect(() => {
		const closeOnEscape = (event: KeyboardEvent) => {
			if (event.key !== 'Escape' || event.defaultPrevented || isEscapeTakenElsewhere()) return;
			void navigate({ to: '/' });
		};
		window.addEventListener('keydown', closeOnEscape);
		return () => window.removeEventListener('keydown', closeOnEscape);
	}, [navigate]);
}
