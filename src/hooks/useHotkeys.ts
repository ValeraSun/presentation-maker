import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { getPresentation } from "@/store/selectors.js";
import { setActiveSlide, setPreviewMode } from "@/store/slices/editorSlice.js";
import { redo, undo } from "@/store/slices/historySlice.js";
import { presentationActions } from "@/store/slices/presentationSlice.js";

function useHotkeys() {
	const dispatch = useAppDispatch();
	const { slides } = useAppSelector(getPresentation);
	const { activeSlideId, selectedObjectIds, isPreviewMode } = useAppSelector(
		(state) => state.editor,
	);

	useEffect(() => {
		function handleKeyDown(event: KeyboardEvent): void {
			if (event.defaultPrevented || event.altKey) return;
			if (event.key === "Escape" && isPreviewMode) {
				dispatch(setPreviewMode(false));
				return;
			}
			if (event.ctrlKey || event.metaKey) {
				const key = event.code || "Key" + event.key.toUpperCase();
				if (key === "KeyZ" || key === "KeyY") {
					event.preventDefault();
					dispatch(key === "KeyY" || event.shiftKey ? redo() : undo());
				}
				return;
			}
			if (
				event.target instanceof HTMLElement &&
				(event.target.isContentEditable ||
					event.target.closest("input, textarea, select"))
			) {
				return;
			}

			if (event.key === "Delete" || event.key === "Backspace") {
				if (!isPreviewMode && activeSlideId && selectedObjectIds.length) {
					event.preventDefault();
					dispatch(
						presentationActions.removeObjects({
							slideId: activeSlideId,
							objectIds: selectedObjectIds,
						}),
					);
				}
				return;
			}

			const previous = event.key === "ArrowUp" || event.key === "ArrowLeft";
			const next = event.key === "ArrowDown" || event.key === "ArrowRight";
			if (event.shiftKey || (!previous && !next)) return;

			event.preventDefault();
			const index = slides.findIndex((slide) => slide.id === activeSlideId);
			const target = slides[index + (previous ? -1 : 1)];
			if (target) dispatch(setActiveSlide(target.id));
		}

		document.addEventListener("keydown", handleKeyDown);
		return () => document.removeEventListener("keydown", handleKeyDown);
	}, [dispatch, slides, activeSlideId, selectedObjectIds, isPreviewMode]);
}

export { useHotkeys };
