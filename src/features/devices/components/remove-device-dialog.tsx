import { useState } from 'react';
import { NewKeyField } from '@/features/devices/components/new-key-field';
import { useRemoveDevice } from '@/features/devices/hooks/use-remove-device';
import type { UserDevice } from '@/features/devices/lib/fetch-user-devices';
import { mayHoldCurrentKey } from '@/features/devices/lib/may-hold-current-key';
import { ConfirmDialog } from '@/features/sync-encryption/components/confirm-dialog';
import { useSyncEncryptionStore } from '@/features/sync-encryption/stores/sync-encryption-store';

type RemoveDeviceDialogProps = { device: UserDevice; onClose: () => void };

/** Says what removing the device does and can't do, before doing it. */
export function RemoveDeviceDialog({ device, onClose }: RemoveDeviceDialogProps) {
	const encryptionState = useSyncEncryptionStore((state) => state.status.state);
	const { mutateAsync: removeDevice } = useRemoveDevice();
	const [wantsNewKey, setWantsNewKey] = useState(true);
	const canNeedNewKey = mayHoldCurrentKey(device, encryptionState);

	return (
		<ConfirmDialog
			isOpen
			onClose={onClose}
			title={`Remove ${device.name}?`}
			description="It's signed out and gets no more clips, files or notifications. Clips and files already on it stay there, and Mexboard can't delete them."
			confirmLabel="Remove"
			onConfirm={() => removeDevice({ device, makesNewKey: canNeedNewKey && wantsNewKey })}
		>
			{canNeedNewKey && <NewKeyField makesNewKey={wantsNewKey} onChange={setWantsNewKey} />}
		</ConfirmDialog>
	);
}
