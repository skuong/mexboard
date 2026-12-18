import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TransferFile } from '@/bindings';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { FileKindIcon } from '@/features/file-transfers/components/file-kind-icon';
import { describeFiles } from '@/features/file-transfers/lib/describe-files';

type TransferCardProps = {
	files: TransferFile[];
	/** Who it's from or to, and how it stands, under the file names. */
	summary: ReactNode;
	/** Takes a finished transfer off the list. Left out while it runs or waits on the user. */
	onDismiss?: () => void;
	children?: ReactNode;
};

/** The frame shared by sending and receiving cards above the clipboard list. */
export function TransferCard({ files, summary, onDismiss, children }: TransferCardProps) {
	return (
		<Card className="py-2">
			<CardContent className="flex flex-col gap-2 px-2">
				<div className="flex items-start gap-2">
					<FileKindIcon name={files[0]?.name ?? ''} />
					<div className="flex min-w-0 flex-1 flex-col">
						<span className="truncate text-sm">{describeFiles(files)}</span>
						<span className="text-xs text-muted-foreground">{summary}</span>
					</div>
					{onDismiss && (
						<Button
							variant="ghost"
							size="icon-xs"
							className="cursor-pointer"
							aria-label="Remove from the list"
							onClick={onDismiss}
						>
							<X />
						</Button>
					)}
				</div>
				{children}
			</CardContent>
		</Card>
	);
}
