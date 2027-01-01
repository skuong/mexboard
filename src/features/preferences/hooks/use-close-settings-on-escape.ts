import { useNavigate } from '@tanstack/react-router';
import { useEffect } from 'react';

function isEscapeTakenElsewhere(): boolean {
	return (
		document.querySelector('[role="dialog"], [role="alertdialog"], [data-recording-hotkey]') !==
		null
	);
}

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
