import { openUrl } from '@tauri-apps/plugin-opener';
import { useState } from 'react';
import { authClient } from '@/features/auth/lib/better-auth-client';

/** Opens Polar's checkout or customer portal in the browser. */
export function useSubscriptionLinks() {
	const [isOpening, setIsOpening] = useState(false);

	const openWhenReady = async (getUrl: () => Promise<string | undefined>) => {
		setIsOpening(true);
		try {
			const url = await getUrl();
			if (url) await openUrl(url);
		} finally {
			setIsOpening(false);
		}
	};

	const openCheckout = (slug: string) =>
		void openWhenReady(async () => {
			const { data } = await authClient.checkout({
				slug,
				successUrl: '/success?checkout_id={CHECKOUT_ID}',
				redirect: false,
			});
			return data?.url;
		});

	const openPortal = () =>
		void openWhenReady(async () => {
			const { data } = await authClient.customer.portal({ redirect: false });
			return data?.url;
		});

	return { isOpening, openCheckout, openPortal };
}
