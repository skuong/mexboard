import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ICON_PROVIDERS, type IconProviderId } from '@/features/icons/icon-provider';
import { useIconPreferencesStore } from '@/features/icons/stores/icon-preferences-store';

export function IconProviderPicker() {
	const provider = useIconPreferencesStore((state) => state.provider);
	const setProvider = useIconPreferencesStore((state) => state.setProvider);

	return (
		<ToggleGroup
			variant="outline"
			size="sm"
			value={[provider]}
			onValueChange={(selectedProviders) => {
				const selectedProvider = selectedProviders[selectedProviders.length - 1];
				if (selectedProvider) setProvider(selectedProvider as IconProviderId);
			}}
			className="mx-4 mb-2 w-[calc(100%-2rem)]"
			aria-label="Icon provider"
		>
			{ICON_PROVIDERS.map(({ id, label, description }) => (
				<ToggleGroupItem
					key={id}
					value={id}
					title={description}
					className="flex-1 cursor-pointer text-xs"
				>
					{label}
				</ToggleGroupItem>
			))}
		</ToggleGroup>
	);
}
