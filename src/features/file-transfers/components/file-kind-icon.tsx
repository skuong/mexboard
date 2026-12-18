import {
	File,
	FileArchive,
	FileAudio,
	FileImage,
	FileText,
	FileVideo,
	type LucideIcon,
} from 'lucide-react';

const ICON_BY_EXTENSION: Record<string, LucideIcon> = {
	jpg: FileImage,
	jpeg: FileImage,
	png: FileImage,
	gif: FileImage,
	webp: FileImage,
	heic: FileImage,
	svg: FileImage,
	mp4: FileVideo,
	mov: FileVideo,
	webm: FileVideo,
	mp3: FileAudio,
	m4a: FileAudio,
	wav: FileAudio,
	zip: FileArchive,
	pdf: FileText,
	txt: FileText,
	md: FileText,
	docx: FileText,
};

/** An icon for a file, picked by its extension. */
export function FileKindIcon({ name }: { name: string }) {
	const extension = name.split('.').pop()?.toLowerCase() ?? '';
	const Icon = ICON_BY_EXTENSION[extension] ?? File;
	return <Icon className="size-4 shrink-0 text-muted-foreground" />;
}
