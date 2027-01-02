import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { CoveredNames } from '@/features/licenses/components/covered-names';
import { titleOf } from '@/features/licenses/lib/license-notices';
import type { LicenseNotice } from '@/features/licenses/license-notice';

type LicenseNoticeSheetProps = { notice: LicenseNotice | null; onClose: () => void };

export function LicenseNoticeSheet({ notice, onClose }: LicenseNoticeSheetProps) {
	return (
		<Sheet open={notice !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
			{notice && (
				<SheetContent
					side="bottom"
					overlayClassName="bg-black/50 supports-backdrop-filter:backdrop-blur-none"
					className="max-h-[85%] gap-3 rounded-t-2xl bg-background px-4 pt-4 pb-5 shadow-2xl ring-1 ring-border"
				>
					<header className="pr-10">
						<SheetTitle className="break-words">{titleOf(notice)}</SheetTitle>
						<SheetDescription>{`${notice.license} license`}</SheetDescription>
					</header>
					{notice.names.length > 1 && <CoveredNames names={notice.names} />}
					<pre className="min-h-32 overflow-y-auto rounded-3xl border bg-card p-3 font-sans text-xs leading-relaxed whitespace-pre-wrap select-text">
						{notice.text}
					</pre>
				</SheetContent>
			)}
		</Sheet>
	);
}
