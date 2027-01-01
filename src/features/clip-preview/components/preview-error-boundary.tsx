import { Component, type PropsWithChildren } from 'react';

type PreviewErrorBoundaryState = { error: Error | null };

export class PreviewErrorBoundary extends Component<PropsWithChildren, PreviewErrorBoundaryState> {
	state: PreviewErrorBoundaryState = { error: null };

	static getDerivedStateFromError(error: Error): PreviewErrorBoundaryState {
		return { error };
	}

	componentDidCatch(error: Error) {
		console.error('The clip preview failed', error);
	}

	render() {
		if (!this.state.error) return this.props.children;
		return (
			<p className="p-6 text-sm text-muted-foreground">
				This clip can't be shown here: {this.state.error.message}
			</p>
		);
	}
}
