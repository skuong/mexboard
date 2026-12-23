import { useMemo } from 'react';
import type { SceneRect } from '../../model/deck';
import { morphGhosts } from '../../model/morph-ghosts';
import {
	type EditorViewport,
	usePresentationEditorStore,
} from '../../stores/presentation-editor-store';
import { useCurrentSlide } from '../hooks/use-current-slide';
import { useSlidePreviewStore } from '../preview/slide-preview-store';

/**
 * While the Animate tab is open on a slide that arrives by Morph: a dashed
 * outline where each carried shape sat on the slide before, and an arrow to
 * where it goes.
 */
export function MorphGhostLayer() {
	const slide = useCurrentSlide();
	const elements = usePresentationEditorStore((state) => state.elements);
	const slides = usePresentationEditorStore((state) => state.slides);
	const viewport = usePresentationEditorStore((state) => state.viewport);
	const animateTabOpen = usePresentationEditorStore(
		(state) => state.sidebarOpen && state.activeTab === 'animate',
	);
	const previewing = useSlidePreviewStore((state) => state.preview !== null);
	const morphs = slide?.settings.transition === 'morph';
	const ghosts = useMemo(
		() => (slide && morphs ? morphGhosts(elements, slides, slide.frameId) : []),
		[elements, slides, slide, morphs],
	);
	if (!animateTabOpen || previewing || ghosts.length === 0) return null;
	const onScreen = (rect: SceneRect) => toScreen(rect, viewport);

	return (
		<svg className="absolute inset-0 z-[3] size-full text-primary" aria-hidden="true">
			<defs>
				<marker
					id="morph-arrow"
					viewBox="0 0 10 10"
					refX="8"
					refY="5"
					markerWidth="6"
					markerHeight="6"
					orient="auto"
				>
					<path d="M0 0 L10 5 L0 10 z" fill="currentColor" />
				</marker>
			</defs>
			{ghosts.map(({ from, to }, index) => {
				const ghost = onScreen(from);
				const target = onScreen(to);
				return (
					// The pairs never reorder while they show, so their place names them.
					// biome-ignore lint/suspicious/noArrayIndexKey: see above.
					<g key={index}>
						<rect
							{...ghost}
							rx={8}
							fill="none"
							stroke="currentColor"
							strokeWidth={1.5}
							strokeDasharray="6 5"
							opacity={0.7}
						/>
						<line
							x1={ghost.x + ghost.width / 2}
							y1={ghost.y + ghost.height / 2}
							x2={target.x + target.width / 2}
							y2={target.y + target.height / 2}
							stroke="currentColor"
							strokeWidth={1.5}
							markerEnd="url(#morph-arrow)"
							opacity={0.8}
						/>
						{index === 0 && (
							<text x={ghost.x} y={ghost.y - 8} fontSize={12} fill="currentColor">
								On the slide before
							</text>
						)}
					</g>
				);
			})}
		</svg>
	);
}

function toScreen(rect: SceneRect, { scrollX, scrollY, zoom }: EditorViewport) {
	return {
		x: (rect.x + scrollX) * zoom,
		y: (rect.y + scrollY) * zoom,
		width: rect.width * zoom,
		height: rect.height * zoom,
	};
}
