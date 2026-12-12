import { openUrl } from '@tauri-apps/plugin-opener';
import lucideLicenseText from '@/features/icons/licenses/lucide-license.txt?raw';
import { THESVG_WEBSITE_URL } from '@/features/icons/thesvg/thesvg-icon-url';

const LUCIDE_WEBSITE_URL = 'https://lucide.dev';

/**
 * Credits for the icons Mexboard uses, both in its own screens and in the
 * Icons tab. Lucide's license asks for its notice to ship with every copy.
 */
export function IconCredits() {
	return (
		<div className="flex flex-col gap-4 text-[13px]">
			<section className="space-y-1.5">
				<h3 className="font-medium">Lucide</h3>
				<p className="text-xs text-muted-foreground">
					Mexboard's interface icons and the Lucide icons in the Icons tab come from{' '}
					<ExternalLink url={LUCIDE_WEBSITE_URL}>Lucide</ExternalLink>, under the ISC license. Icons
					that came from the Feather project are under the MIT license.
				</p>
				<pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-lg bg-muted/60 p-2 text-[10px] leading-relaxed text-muted-foreground">
					{lucideLicenseText.trim()}
				</pre>
			</section>

			<section className="space-y-1.5">
				<h3 className="font-medium">theSVG</h3>
				<p className="text-xs text-muted-foreground">
					Brand logos in the Icons tab are downloaded from{' '}
					<ExternalLink url={THESVG_WEBSITE_URL}>theSVG</ExternalLink> when you open them; none ship
					with Mexboard. Each logo keeps the license theSVG lists for it, shown when you right-click
					the logo. Logos and brand names are trademarks of their owners, and using one doesn't mean
					the brand endorses you. Follow each brand's own guidelines.
				</p>
			</section>
		</div>
	);
}

function ExternalLink({ url, children }: { url: string; children: React.ReactNode }) {
	return (
		<button
			type="button"
			onClick={() => openUrl(url)}
			className="cursor-pointer text-foreground underline underline-offset-2"
		>
			{children}
		</button>
	);
}
