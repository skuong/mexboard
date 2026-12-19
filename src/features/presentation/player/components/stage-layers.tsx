import { memo } from 'react';
import type { RenderedLayer } from '../lib/render-layers';

/**
 * Every layer of the deck in scene coordinates. Layers that animate start
 * hidden; the playback hook shows them as the presentation moves.
 */
export const StageLayers = memo(function StageLayers({ layers }: { layers: RenderedLayer[] }) {
	return layers.map((layer) => (
		<div
			key={layer.key}
			data-frame-id={layer.frameId}
			data-step-id={layer.stepId ?? undefined}
			data-morph-id={layer.morphId ?? undefined}
			className={layer.stepId ? 'absolute opacity-0' : 'absolute'}
			style={{
				left: layer.rect.x,
				top: layer.rect.y,
				width: layer.rect.width,
				height: layer.rect.height,
			}}
			// The markup is Excalidraw's own export of the presented drawing.
			// biome-ignore lint/security/noDangerouslySetInnerHtml: trusted export, see above.
			dangerouslySetInnerHTML={{ __html: layer.markup }}
		/>
	));
});
