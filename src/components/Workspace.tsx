import { type MouseEvent, useRef } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks.js";
import { getActiveSlide, getSelectedIds } from "@/store/selectors.js";
import { clearSelection, selectObject } from "@/store/slices/editorSlice.js";
import { useObjectDrag } from "@/hooks/useObjectDrag.js";
import type { SlideObject } from "@/types/objects.js";
import { SlidePreview } from "./SlidePreview.js";
import { SlideProperties } from "./SlideProperties.js";
import styles from "./Workspace.module.css";

function Workspace() {
	const dispatch = useAppDispatch();
	const slide = useAppSelector(getActiveSlide);
	const selectedIds = useAppSelector(getSelectedIds);
	const zoom = useAppSelector((state) => state.editor.zoom);
	const canvasRef = useRef<HTMLDivElement>(null);
	const { previewChange, startDrag, hasDragged, resetDragged } = useObjectDrag(
		slide?.id,
	);

	if (!slide) {
		return <p className={styles.empty}>Добавьте слайд</p>;
	}

	const selectedObjects = slide.objects.filter((object) =>
		selectedIds.includes(object.id),
	);
	const selectedObject =
		selectedObjects.length === 1 ? selectedObjects[0] : undefined;

	function handleSelect(
		object: SlideObject,
		event: MouseEvent<HTMLButtonElement>,
	): void {
		if (event.detail !== 0 && hasDragged()) {
			return;
		}
		dispatch(selectObject({ objectId: object.id, multiple: event.shiftKey }));
	}

	return (
		<section className={styles.workspace}>
			<div className={styles.slideArea}>
				<SlidePreview
					slide={previewChange(slide)}
					editing={{
						canvasRef,
						zoom,
						selectedIds,
						onSelect: handleSelect,
						onClear: () => dispatch(clearSelection()),
						resetDragged,
						onMove: (object, event) => {
							if (
								event.button === 0 &&
								!event.shiftKey &&
								canvasRef.current &&
								selectedIds.includes(object.id)
							) {
								startDrag(event.nativeEvent, canvasRef.current, {
									type: "move",
									objects: selectedObjects,
								});
							}
						},
						onResize: (object, event) => {
							if (event.button === 0 && canvasRef.current) {
								event.preventDefault();
								startDrag(event.nativeEvent, canvasRef.current, {
									type: "resize",
									object,
								});
							}
						},
					}}
				/>
			</div>
			<SlideProperties
				slide={slide}
				hasSelection={selectedObjects.length > 0}
				textObject={
					selectedObject?.type === "text" ? selectedObject : undefined
				}
			/>
		</section>
	);
}

export { Workspace };
