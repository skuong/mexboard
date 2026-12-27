import { usePresentationSessionStore } from '../../stores/presentation-session-store';
import { looksSameOnPhone } from './remote-state';

/** Calls back when something the phone shows changes, which the laser, ink and zoom don't. */
export function onPhoneViewChange(onChange: () => void) {
	return usePresentationSessionStore.subscribe((state, previous) => {
		if (!looksSameOnPhone(state.shared, previous.shared)) onChange();
	});
}
