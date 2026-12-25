import { usePresentingShortcuts } from '@/features/drawing-shortcuts/presenting/use-presenting-shortcuts';
import { usePhoneRemote } from '../../remote/hooks/use-phone-remote';
import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { usePresentationKeys } from '../hooks/use-presentation-keys';
import { usePresentationScene } from '../hooks/use-presentation-scene';
import { useSessionSync } from '../hooks/use-session-sync';
import type { PresentationRole } from '../lib/presentation-windows';
import { AudienceView } from './audience-view';
import { PresentationStatus } from './presentation-status';
import { PresenterView } from './presenter-view';

/** A presentation window: the room's full-screen view, or the presenter's. */
export function PresentationScreen({ role }: { role: PresentationRole }) {
	usePresentationScene();
	useSessionSync();
	usePresentationKeys();
	usePresentingShortcuts(role);
	usePhoneRemote(role === 'audience');
	const show = usePresentationSessionStore((state) => state.show);

	if (!show) return <PresentationStatus />;
	return role === 'presenter' ? <PresenterView show={show} /> : <AudienceView show={show} />;
}
