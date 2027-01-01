import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { looksSameOnPhone } from './remote-state';

export function onPhoneViewChange(onChange: () => void) {
	return usePresentationSessionStore.subscribe((state, previous) => {
		if (!looksSameOnPhone(state.shared, previous.shared)) onChange();
	});
}
