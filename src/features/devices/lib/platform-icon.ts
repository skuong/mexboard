import { Laptop, type LucideIcon, Monitor, Smartphone } from 'lucide-react';
import type { DevicePlatform } from '@/features/devices/lib/fetch-user-devices';

export const PLATFORM_ICON: Record<DevicePlatform, LucideIcon> = {
	ios: Smartphone,
	android: Smartphone,
	macos: Laptop,
	windows: Monitor,
	linux: Monitor,
};
