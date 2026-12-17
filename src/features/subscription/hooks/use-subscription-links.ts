import { openUrl } from '@tauri-apps/plugin-opener';
import { useState } from 'react';
import { authClient } from '@/features/auth/lib/better-auth-client';

type PolarLinkResult = { data?: { url?: string } | null; error?: { message?: string } | null };

const LINK_FAILED = "Couldn't open the page. Try again.";

function toUrl({ data, error }: PolarLinkResult): string {
	if (error || !data?.url) throw new Error(error?.message ?? LINK_FAILED);
	return data.url;
}

/** Opens Polar's checkout or customer portal in the browser, and keeps why it failed. */
export function useSubscriptionLinks() {
	const [isOpening, setIsOpening] = useState(false);
	const [problem, setProblem] = useState<string | null>(null);

	const openWhenReady = async (getUrl: () => Promise<string>) => {
		setIsOpening(true);
		setProblem(null);
		try {
			await openUrl(await getUrl());
		} catch (error) {
			setProblem(error instanceof Error ? error.message : LINK_FAILED);
		} finally {
			setIsOpening(false);
		}
	};

	const openCheckout = (slug: string) =>
		void openWhenReady(async () =>
			toUrl(
				await authClient.checkout({
					slug,
					successUrl: '/success?checkout_id={CHECKOUT_ID}',
					redirect: false,
				}),
			),
		);

	const openPortal = () =>
		void openWhenReady(async () => toUrl(await authClient.customer.portal({ redirect: false })));

	return { isOpening, problem, openCheckout, openPortal };
}
