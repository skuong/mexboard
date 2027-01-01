import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect, useEffectEvent } from 'react';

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
