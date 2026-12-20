import { openUrl } from '@tauri-apps/plugin-opener';
import { Checkbox } from '@/components/ui/checkbox';
import { LIBRARY_RULES_URL } from '../../lib/library-site';
import { usePublishDialogStore } from '../../stores/publish-dialog-store';

/** The author's own statement that the slides follow the rules; publishing waits for it. */
export function LibraryRulesCheckbox() {
	const accepted = usePublishDialogStore((state) => state.form.acceptedLibraryRules);
	const updateForm = usePublishDialogStore((state) => state.updateForm);

	return (
		<div className="flex items-start gap-3 text-sm">
			<Checkbox
				id="publish-library-rules"
				checked={accepted}
				onCheckedChange={(checked) => updateForm({ acceptedLibraryRules: checked })}
				className="mt-0.5"
			/>
			<span>
				<label htmlFor="publish-library-rules">My slides follow the </label>
				<button
					type="button"
					className="underline underline-offset-2 hover:text-primary"
					onClick={() => void openUrl(LIBRARY_RULES_URL)}
				>
					library rules
				</button>
				<label htmlFor="publish-library-rules">, and I have the right to publish them.</label>
			</span>
		</div>
	);
}
