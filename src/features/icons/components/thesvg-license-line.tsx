import { openUrl } from '@tauri-apps/plugin-opener';
import { ArrowUpRight, Scale } from 'lucide-react';
import type { ThesvgIcon } from '@/bindings';
import { describeThesvgLicense } from '@/features/icons/thesvg/thesvg-license';

/** The logo's license and a link to the brand's own rules, under the copy buttons. */
export function ThesvgLicenseLine({ icon }: { icon: ThesvgIcon }) {
	return (
		<div className="mt-3.5 flex items-center gap-2 border-t pt-3 text-[11.5px] text-muted-foreground">
			<Scale className="size-3.5 shrink-0" aria-hidden="true" />
			<span className="min-w-0 flex-1 truncate" title={describeThesvgLicense(icon.license)}>
				{describeThesvgLicense(icon.license)} · a trademark of its owner
			</span>
			{icon.guidelinesUrl && (
				<button
					type="button"
					onClick={() => icon.guidelinesUrl && openUrl(icon.guidelinesUrl)}
					className="inline-flex shrink-0 cursor-pointer items-center gap-0.5 font-medium text-foreground hover:underline"
				>
					Guidelines
					<ArrowUpRight className="size-3" />
				</button>
			)}
		</div>
	);
}
