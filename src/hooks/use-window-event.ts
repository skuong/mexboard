import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect, useEffectEvent } from 'react';

/** Calls `onEvent` with each `eventName` event sent to this window or to all windows. */
export function useWindowEvent<Payload>(eventName: string, onEvent: (payload: Payload) => void) {
	const handleEvent = useEffectEvent(onEvent);

	useEffect(() => {
		const listening = getCurrentWindow().listen<Payload>(eventName, ({ payload }) =>
			handleEvent(payload),
		);
		return () => {
			void listening.then((stopListening) => stopListening());
		};
	}, [eventName]);
}
