import { type MouseEvent, useEffect, useRef, useState } from "react";
import { dispatch, updateSlide } from "@/editor.js";
import { removeObject } from "@/functions/objects.js";
import { useObjectDrag } from "@/hooks/useObjectDrag.js";
import type { SlideObject } from "@/types/objects.js";
import type { Presentation } from "@/types/presentation.js";
import { SlidePreview } from "./SlidePreview.js";
import { SlideProperties } from "./SlideProperties.js";
import styles from "./Workspace.module.css";

function Workspace({ presentation }: { presentation: Presentation }) {
	const [selectedIds, setSelectedIds] = useState<string[]>([]);
	const canvasRef = useRef<HTMLDivElement>(null);
	const slide = presentation.slides.find(
		(item) => item.id === presentation.activeSlideId,
	);
	const slideId = slide?.id;
	const { previewChange, startDrag, hasDragged, resetDragged } =
		useObjectDrag(slideId);

	useEffect(() => {
		function deleteSelection(event: KeyboardEvent): void {
			if (
				!slideId ||
				!selectedIds.length ||
				(event.key !== "Delete" && event.key !== "Backspace") ||
				(event.target instanceof HTMLElement &&
					(event.target.isContentEditable ||
						event.target.closest("input, textarea, select")))
			) {
				return;
			}
			event.preventDefault();
			dispatch(updateSlide, slideId, (current) =>
				selectedIds.reduce(removeObject, current),
			);
			setSelectedIds([]);
		}

		document.addEventListener("keydown", deleteSelection);
		return () => document.removeEventListener("keydown", deleteSelection);
	}, [slideId, selectedIds]);

	if (!slide) {
		return <p className={styles.empty}>Добавьте слайд</p>;
	}

	const selectedObjects = slide.objects.filter((object) =>
		selectedIds.includes(object.id),
	);
	const selectedObject =
		selectedObjects.length === 1 ? selectedObjects[0] : undefined;

	function selectObject(
		object: SlideObject,
		event: MouseEvent<HTMLButtonElement>,
	): void {
		if (event.detail !== 0 && hasDragged()) {
			return;
		}
		setSelectedIds((ids) => {
			if (!event.shiftKey) {
				return [object.id];
			}
			return ids.includes(object.id)
				? ids.filter((id) => id !== object.id)
				: [...ids, object.id];
		});
	}

	return (
		<section className={styles.workspace}>
			<div className={styles.slideArea}>
				<SlidePreview
					slide={previewChange ? previewChange(slide) : slide}
					editing={{
						canvasRef,
						selectedIds,
						onSelect: selectObject,
						onClear: () => setSelectedIds([]),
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
