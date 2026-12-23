import { Eye, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ContentPreview } from '@/features/clip-preview/components/content-preview';
import { PreviewFrame } from '@/features/clip-preview/components/preview-frame';

/** A clip marked secret shows dots until the user chooses to reveal it. */
export function SecretPreview() {
	const [isRevealed, setIsRevealed] = useState(false);
	if (isRevealed) return <ContentPreview />;

	return (
		<PreviewFrame icon={LockKeyhole} title="Secret">
			<div className="flex h-full flex-col items-center justify-center gap-4 text-center">
				<p className="font-mono text-2xl tracking-widest text-muted-foreground">••••••••••••</p>
				<p className="max-w-72 text-sm text-muted-foreground">
					This clip is marked secret, so it stays hidden until you reveal it.
				</p>
				<Button variant="outline" size="sm" onClick={() => setIsRevealed(true)}>
					<Eye /> Reveal
				</Button>
			</div>
		</PreviewFrame>
	);
}
