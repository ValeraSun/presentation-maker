import { useHotkeys } from "@/hooks/useHotkeys.js";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import {
	getActiveSlideId,
	getPresentation,
	getPreviewMode,
} from "@/store/selectors.js";
import { setPreviewMode } from "@/store/slices/editorSlice.js";
import styles from "./App.module.css";
import { PreviewOverlay } from "./PreviewOverlay.js";
import { SlideList } from "./SlideList.js";
import { Toolbar } from "./Toolbar.js";
import { Workspace } from "./Workspace.js";

function App() {
	const dispatch = useAppDispatch();
	const presentation = useAppSelector(getPresentation);
	const activeSlideId = useAppSelector(getActiveSlideId);
	const preview = useAppSelector(getPreviewMode);
	useHotkeys();

	if (preview) {
		return (
			<PreviewOverlay
				presentation={presentation}
				onClose={() => dispatch(setPreviewMode(false))}
			/>
		);
	}

	return (
		<div className={styles.app}>
			<Toolbar presentation={presentation} />
			<main className={styles.main}>
				<SlideList presentation={presentation} />
				<Workspace key={activeSlideId} />
			</main>
		</div>
	);
}

export { App };
