import { getPreviewMode, setPreviewMode } from "@/editor.js";
import { useHistoryUI } from "@/hooks/useHistoryUI.js";
import type { Presentation } from "@/types/presentation.js";
import styles from "./App.module.css";
import { PreviewOverlay } from "./PreviewOverlay.js";
import { SlideList } from "./SlideList.js";
import { Toolbar } from "./Toolbar.js";
import { Workspace } from "./Workspace.js";

type AppProps = {
	presentation: Presentation;
};

function App({ presentation }: AppProps) {
	const history = useHistoryUI();

	if (getPreviewMode()) {
		return (
			<PreviewOverlay
				presentation={presentation}
				onClose={() => setPreviewMode(false)}
			/>
		);
	}

	return (
		<div className={styles.app}>
			<Toolbar presentation={presentation} {...history} />
			<main className={styles.main}>
				<SlideList presentation={presentation} />
				<Workspace
					key={presentation.activeSlideId}
					presentation={presentation}
				/>
			</main>
		</div>
	);
}

export { App };
